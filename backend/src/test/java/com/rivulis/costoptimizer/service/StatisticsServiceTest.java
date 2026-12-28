package com.rivulis.costoptimizer.service;

import com.rivulis.costoptimizer.entity.Budget;
import com.rivulis.costoptimizer.entity.Crop;
import com.rivulis.costoptimizer.entity.User;
import com.rivulis.costoptimizer.repository.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;

import java.math.BigDecimal;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("StatisticsService — Tests des statistiques et KPI")
public class StatisticsServiceTest {

    @Mock
    private CostRepository costRepository;
    @Mock
    private CropRepository cropRepository;
    @Mock
    private HarvestRepository harvestRepository;
    @Mock
    private UserRepository userRepository;
    @Mock
    private BudgetRepository budgetRepository;

    @InjectMocks
    private StatisticsService statisticsService;

    private User testUser;

    @BeforeEach
    void setUp() {
        testUser = new User();
        testUser.setId(1L);
        testUser.setEmail("test@rivulis.com");
        testUser.setAnnualBudget(100000.0);

        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken("test@rivulis.com", null, Collections.emptyList()));

        lenient().when(userRepository.findByEmail("test@rivulis.com")).thenReturn(Optional.of(testUser));
    }

    // ======================================================================
    // Tests du résumé principal (getSummary)
    // ======================================================================

    @Nested
    @DisplayName("Résumé du tableau de bord (getSummary)")
    class SummaryTests {

        @Test
        @DisplayName("Doit calculer le résumé complet avec OPEX, CAPEX, Revenu et Bénéfice")
        void shouldCalculateFullSummary() {
            when(costRepository.sumByUserId(1L)).thenReturn(BigDecimal.valueOf(50000));
            when(costRepository.sumOpexByUserId(1L)).thenReturn(BigDecimal.valueOf(35000));
            when(costRepository.sumCapexByUserId(1L)).thenReturn(BigDecimal.valueOf(15000));
            when(harvestRepository.sumRevenueByUserId(1L)).thenReturn(BigDecimal.valueOf(80000));
            when(cropRepository.countByUserIdAndStatus(eq(1L), eq(Crop.CropStatus.GROWING))).thenReturn(3L);
            when(cropRepository.countByUserIdAndStatus(eq(1L), eq(Crop.CropStatus.PLANTED))).thenReturn(2L);
            when(budgetRepository.findByUserAndYear(eq(testUser), anyInt())).thenReturn(Collections.emptyList());
            when(costRepository.sumLaborCostsByUserId(1L)).thenReturn(BigDecimal.valueOf(10000));
            when(costRepository.sumAmortizedCapexByUserId(1L)).thenReturn(BigDecimal.valueOf(5000));

            Map<String, Object> summary = statisticsService.getSummary();

            assertEquals(BigDecimal.valueOf(50000), summary.get("totalSpent"));
            assertEquals(BigDecimal.valueOf(35000), summary.get("totalOpex"));
            assertEquals(BigDecimal.valueOf(15000), summary.get("totalCapex"));
            assertEquals(BigDecimal.valueOf(80000), summary.get("totalRevenue"));
            // grossProfit = revenue(80000) - opex(35000) - amortizedCapex(5000) = 40000
            assertEquals(BigDecimal.valueOf(40000), summary.get("grossProfit"));
            assertEquals(5L, summary.get("activeCropsCount")); // 3 + 2
        }

        @Test
        @DisplayName("Doit gérer les valeurs nulles (base vide)")
        void shouldHandleNullValues() {
            when(costRepository.sumByUserId(1L)).thenReturn(null);
            when(costRepository.sumOpexByUserId(1L)).thenReturn(null);
            when(costRepository.sumCapexByUserId(1L)).thenReturn(null);
            when(harvestRepository.sumRevenueByUserId(1L)).thenReturn(null);
            when(cropRepository.countByUserIdAndStatus(eq(1L), any())).thenReturn(0L);
            when(budgetRepository.findByUserAndYear(eq(testUser), anyInt())).thenReturn(Collections.emptyList());
            when(costRepository.sumLaborCostsByUserId(1L)).thenReturn(null);
            when(costRepository.sumAmortizedCapexByUserId(1L)).thenReturn(null);

            Map<String, Object> summary = statisticsService.getSummary();

            assertEquals(BigDecimal.ZERO, summary.get("totalSpent"));
            assertEquals(BigDecimal.ZERO, summary.get("totalOpex"));
            assertEquals(BigDecimal.ZERO, summary.get("totalCapex"));
            assertEquals(BigDecimal.ZERO, summary.get("totalRevenue"));
            assertEquals(BigDecimal.ZERO, summary.get("grossProfit"));
            assertEquals(0L, summary.get("activeCropsCount"));
        }

        @Test
        @DisplayName("Doit calculer l'utilisation budgétaire à partir du budget annuel")
        void shouldCalculateBudgetUtilization() {
            // 80000 depuis le début, dont 50000 cette année : seule l'année en cours compte
            when(costRepository.sumByUserId(1L)).thenReturn(BigDecimal.valueOf(80000));
            when(costRepository.sumByUserIdAndPeriod(eq(1L), any(), any())).thenReturn(BigDecimal.valueOf(50000));
            when(costRepository.sumOpexByUserId(1L)).thenReturn(BigDecimal.valueOf(50000));
            when(costRepository.sumCapexByUserId(1L)).thenReturn(BigDecimal.ZERO);
            when(harvestRepository.sumRevenueByUserId(1L)).thenReturn(BigDecimal.ZERO);
            when(cropRepository.countByUserIdAndStatus(eq(1L), any())).thenReturn(0L);
            when(budgetRepository.findByUserAndYear(eq(testUser), anyInt())).thenReturn(Collections.emptyList());
            when(costRepository.sumLaborCostsByUserId(1L)).thenReturn(BigDecimal.ZERO);
            when(costRepository.sumAmortizedCapexByUserId(1L)).thenReturn(BigDecimal.ZERO);

            Map<String, Object> summary = statisticsService.getSummary();

            // annualBudget = 100000, dépenses de l'année = 50000 → 50%
            double budgetUtil = (double) summary.get("budgetUtilization");
            assertEquals(50.0, budgetUtil, 0.1);
        }

        @Test
        @DisplayName("Sans budget renseigné, ne doit pas en inventer un")
        void shouldNotInventABudget() {
            assertNull(new User().getAnnualBudget());

            testUser.setAnnualBudget(null);
            when(costRepository.sumByUserIdAndPeriod(eq(1L), any(), any())).thenReturn(BigDecimal.valueOf(50000));

            Map<String, Object> summary = statisticsService.getSummary();

            assertNull(summary.get("annualBudget"));
            assertEquals(0.0, (double) summary.get("budgetUtilization"));
        }

        @Test
        @DisplayName("Doit calculer le ROI correctement")
        void shouldCalculateROI() {
            when(costRepository.sumByUserId(1L)).thenReturn(BigDecimal.valueOf(40000));
            when(costRepository.sumOpexByUserId(1L)).thenReturn(BigDecimal.valueOf(30000));
            when(costRepository.sumCapexByUserId(1L)).thenReturn(BigDecimal.valueOf(10000));
            when(harvestRepository.sumRevenueByUserId(1L)).thenReturn(BigDecimal.valueOf(60000));
            when(cropRepository.countByUserIdAndStatus(eq(1L), any())).thenReturn(0L);
            when(budgetRepository.findByUserAndYear(eq(testUser), anyInt())).thenReturn(Collections.emptyList());
            when(costRepository.sumLaborCostsByUserId(1L)).thenReturn(BigDecimal.ZERO);
            when(costRepository.sumAmortizedCapexByUserId(1L)).thenReturn(BigDecimal.valueOf(2000));

            Map<String, Object> summary = statisticsService.getSummary();

            // grossProfit = 60000 - 30000 - 2000 = 28000
            // ROI = (28000 / (30000 + 2000)) * 100 = 87.5%
            BigDecimal roi = (BigDecimal) summary.get("roiEstimate");
            assertTrue(roi.doubleValue() > 85 && roi.doubleValue() < 90,
                    "ROI devrait être environ 87.5%, obtenu: " + roi);
        }
    }

    // ======================================================================
    // Tests des tendances mensuelles
    // ======================================================================

    @Nested
    @DisplayName("Tendances mensuelles (getMonthlyTrends)")
    class TrendsTests {

        @Test
        @DisplayName("Doit retourner les tendances mensuelles formatées")
        void shouldReturnMonthlyTrends() {
            List<Object[]> mockResults = List.of(
                    new Object[]{"2024-01-01", BigDecimal.valueOf(5000)},
                    new Object[]{"2024-02-01", BigDecimal.valueOf(7500)},
                    new Object[]{"2024-03-01", BigDecimal.valueOf(3000)}
            );

            when(costRepository.findMonthlyTrends(1L)).thenReturn(mockResults);

            List<Map<String, Object>> trends = statisticsService.getMonthlyTrends();

            assertEquals(3, trends.size());
            assertEquals("2024-01-01", trends.get(0).get("month"));
            assertEquals(BigDecimal.valueOf(5000), trends.get(0).get("cost"));
        }

        @Test
        @DisplayName("Doit retourner une liste vide si aucune donnée")
        void shouldReturnEmptyTrends() {
            when(costRepository.findMonthlyTrends(1L)).thenReturn(Collections.emptyList());

            List<Map<String, Object>> trends = statisticsService.getMonthlyTrends();

            assertTrue(trends.isEmpty());
        }
    }

    // ======================================================================
    // Tests de la distribution par catégorie
    // ======================================================================

    @Nested
    @DisplayName("Distribution par catégorie (getCategoryDistribution)")
    class DistributionTests {

        @Test
        @DisplayName("Doit retourner la distribution des coûts par catégorie")
        void shouldReturnCategoryDistribution() {
            List<Object[]> mockResults = List.of(
                    new Object[]{"FERTILIZER", BigDecimal.valueOf(15000)},
                    new Object[]{"SEEDS", BigDecimal.valueOf(8000)},
                    new Object[]{"LABOR", BigDecimal.valueOf(20000)}
            );

            when(costRepository.findCategoryDistribution(1L)).thenReturn(mockResults);

            List<Map<String, Object>> distribution = statisticsService.getCategoryDistribution();

            assertEquals(3, distribution.size());
            assertEquals("FERTILIZER", distribution.get(0).get("category"));
            assertEquals(BigDecimal.valueOf(15000), distribution.get(0).get("amount"));
        }
    }
}
