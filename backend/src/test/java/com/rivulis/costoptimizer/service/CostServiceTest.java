package com.rivulis.costoptimizer.service;

import com.rivulis.costoptimizer.dto.CostRequest;
import com.rivulis.costoptimizer.dto.CostResponse;
import com.rivulis.costoptimizer.entity.*;
import com.rivulis.costoptimizer.exception.AccessDeniedException;
import com.rivulis.costoptimizer.exception.ResourceNotFoundException;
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
import java.time.LocalDate;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class CostServiceTest {

    @Mock
    private CostRepository costRepository;
    @Mock
    private CropRepository cropRepository;
    @Mock
    private UserRepository userRepository;
    @Mock
    private InventoryService inventoryService;
    @Mock
    private AuditLogRepository auditLogRepository;

    @InjectMocks
    private CostService costService;

    private User testUser;
    private Crop testCrop;

    @BeforeEach
    void setUp() {
        // Simule un utilisateur authentifié
        testUser = new User();
        testUser.setId(1L);
        testUser.setEmail("test@rivulis.com");
        testUser.setFirstName("Aiman");

        testCrop = new Crop();
        testCrop.setId(10L);
        testCrop.setName("Blé Tendre");
        testCrop.setUser(testUser);

        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken("test@rivulis.com", null, java.util.Collections.emptyList()));

        lenient().when(userRepository.findByEmail("test@rivulis.com")).thenReturn(Optional.of(testUser));
    }

    private CostRequest buildBaseLaborRequest(Cost.CostCategory category, LaborType laborType) {
        CostRequest request = new CostRequest();
        request.setCropId(10L);
        request.setCategory(category);
        request.setDescription("Test Labor Cost");
        request.setAmount(BigDecimal.valueOf(100));
        request.setDate(LocalDate.now());
        request.setLaborType(laborType);
        return request;
    }

    // ======================================================================
    // Tests de calcul de la main-d'œuvre (calculateLaborAmount)
    // ======================================================================

    @Nested
    @DisplayName("Calcul Main-d'œuvre : SEASONAL")
    class SeasonalTests {

        @Test
        @DisplayName("SEASONAL : dailyWage × daysWorked × numberOfPeople")
        void shouldCalculateSeasonalCorrectly() {
            when(cropRepository.findById(10L)).thenReturn(Optional.of(testCrop));
            when(costRepository.save(any(Cost.class))).thenAnswer(inv -> {
                Cost c = inv.getArgument(0);
                c.setId(100L);
                return c;
            });
            when(auditLogRepository.save(any(AuditLog.class))).thenAnswer(inv -> inv.getArgument(0));

            CostRequest request = buildBaseLaborRequest(Cost.CostCategory.LABOR, LaborType.SEASONAL);
            request.setDailyWage(BigDecimal.valueOf(150)); // 150 DH/jour
            request.setDaysWorked(BigDecimal.valueOf(20));  // 20 jours
            request.setNumberOfPeople(3);                    // 3 personnes

            CostResponse response = costService.createCost(request);

            // 150 * 20 * 3 = 9000
            assertEquals(0, BigDecimal.valueOf(9000).compareTo(response.getAmount()),
                    "Le montant saisonnier devrait être 150 × 20 × 3 = 9000");
        }

        @Test
        @DisplayName("SEASONAL sans numberOfPeople → utilise 1 par défaut")
        void shouldDefaultToOnePerson() {
            when(cropRepository.findById(10L)).thenReturn(Optional.of(testCrop));
            when(costRepository.save(any(Cost.class))).thenAnswer(inv -> {
                Cost c = inv.getArgument(0);
                c.setId(101L);
                return c;
            });
            when(auditLogRepository.save(any(AuditLog.class))).thenAnswer(inv -> inv.getArgument(0));

            CostRequest request = buildBaseLaborRequest(Cost.CostCategory.LABOR, LaborType.SEASONAL);
            request.setDailyWage(BigDecimal.valueOf(200));
            request.setDaysWorked(BigDecimal.valueOf(10));
            request.setNumberOfPeople(null); // pas défini

            CostResponse response = costService.createCost(request);

            // 200 * 10 * 1 = 2000
            assertEquals(0, BigDecimal.valueOf(2000).compareTo(response.getAmount()));
        }
    }

    @Nested
    @DisplayName("Calcul Main-d'œuvre : CDD")
    class CDDTests {

        @Test
        @DisplayName("CDD : monthlySalary × durationInMonths + socialChargesRate")
        void shouldCalculateCDDCorrectly() {
            when(cropRepository.findById(10L)).thenReturn(Optional.of(testCrop));
            when(costRepository.save(any(Cost.class))).thenAnswer(inv -> {
                Cost c = inv.getArgument(0);
                c.setId(102L);
                return c;
            });
            when(auditLogRepository.save(any(AuditLog.class))).thenAnswer(inv -> inv.getArgument(0));

            CostRequest request = buildBaseLaborRequest(Cost.CostCategory.LABOR, LaborType.CDD);
            request.setMonthlySalary(BigDecimal.valueOf(3000)); // 3000 DH/mois
            request.setDurationInMonths(BigDecimal.valueOf(6)); // 6 mois
            request.setSocialChargesRate(BigDecimal.valueOf(500)); // 500 DH charges

            CostResponse response = costService.createCost(request);

            // (3000 * 6) + 500 = 18500
            assertEquals(0, BigDecimal.valueOf(18500).compareTo(response.getAmount()),
                    "Le montant CDD devrait être (3000 × 6) + 500 = 18500");
        }
    }

    @Nested
    @DisplayName("Calcul Main-d'œuvre : CDI")
    class CDITests {

        @Test
        @DisplayName("CDI : (monthlySalary + socialChargesRate + benefits) × durationInMonths")
        void shouldCalculateCDICorrectly() {
            when(cropRepository.findById(10L)).thenReturn(Optional.of(testCrop));
            when(costRepository.save(any(Cost.class))).thenAnswer(inv -> {
                Cost c = inv.getArgument(0);
                c.setId(103L);
                return c;
            });
            when(auditLogRepository.save(any(AuditLog.class))).thenAnswer(inv -> inv.getArgument(0));

            CostRequest request = buildBaseLaborRequest(Cost.CostCategory.LABOR, LaborType.CDI);
            request.setMonthlySalary(BigDecimal.valueOf(5000));       // 5000 DH/mois
            request.setSocialChargesRate(BigDecimal.valueOf(1000));    // 1000 DH charges
            request.setBenefits(BigDecimal.valueOf(500));              // 500 DH avantages
            request.setDurationInMonths(BigDecimal.valueOf(12));       // 12 mois

            CostResponse response = costService.createCost(request);

            // (5000 + 1000 + 500) * 12 = 78000
            assertEquals(0, BigDecimal.valueOf(78000).compareTo(response.getAmount()),
                    "Le montant CDI devrait être (5000 + 1000 + 500) × 12 = 78000");
        }
    }

    @Nested
    @DisplayName("Calcul Main-d'œuvre : CONTRACTOR")
    class ContractorTests {

        @Test
        @DisplayName("CONTRACTOR : utilise contractAmount directement")
        void shouldUseContractAmount() {
            when(cropRepository.findById(10L)).thenReturn(Optional.of(testCrop));
            when(costRepository.save(any(Cost.class))).thenAnswer(inv -> {
                Cost c = inv.getArgument(0);
                c.setId(104L);
                return c;
            });
            when(auditLogRepository.save(any(AuditLog.class))).thenAnswer(inv -> inv.getArgument(0));

            CostRequest request = buildBaseLaborRequest(Cost.CostCategory.LABOR, LaborType.CONTRACTOR);
            request.setContractAmount(BigDecimal.valueOf(25000));

            CostResponse response = costService.createCost(request);

            assertEquals(0, BigDecimal.valueOf(25000).compareTo(response.getAmount()));
        }
    }

    @Nested
    @DisplayName("Calcul Main-d'œuvre : FAMILY")
    class FamilyTests {

        @Test
        @DisplayName("FAMILY : conserve le montant saisi tel quel")
        void shouldKeepOriginalAmount() {
            when(cropRepository.findById(10L)).thenReturn(Optional.of(testCrop));
            when(costRepository.save(any(Cost.class))).thenAnswer(inv -> {
                Cost c = inv.getArgument(0);
                c.setId(105L);
                return c;
            });
            when(auditLogRepository.save(any(AuditLog.class))).thenAnswer(inv -> inv.getArgument(0));

            CostRequest request = buildBaseLaborRequest(Cost.CostCategory.LABOR, LaborType.FAMILY);
            request.setAmount(BigDecimal.valueOf(500)); // Valeur estimée

            CostResponse response = costService.createCost(request);

            assertEquals(0, BigDecimal.valueOf(500).compareTo(response.getAmount()),
                    "Le montant FAMILY doit rester inchangé à 500");
        }
    }

    // ======================================================================
    // Tests de sécurité et d'audit
    // ======================================================================

    @Nested
    @DisplayName("Sécurité et Audit")
    class SecurityAndAuditTests {

        @Test
        @DisplayName("Doit créer un audit log lors de la création d'un coût")
        void shouldCreateAuditLogOnCreate() {
            when(cropRepository.findById(10L)).thenReturn(Optional.of(testCrop));
            when(costRepository.save(any(Cost.class))).thenAnswer(inv -> {
                Cost c = inv.getArgument(0);
                c.setId(200L);
                return c;
            });
            when(auditLogRepository.save(any(AuditLog.class))).thenAnswer(inv -> inv.getArgument(0));

            CostRequest request = new CostRequest();
            request.setCropId(10L);
            request.setCategory(Cost.CostCategory.SEEDS);
            request.setDescription("Achat semences blé");
            request.setAmount(BigDecimal.valueOf(5000));
            request.setDate(LocalDate.now());

            costService.createCost(request);

            verify(auditLogRepository, times(1)).save(any(AuditLog.class));
        }

        @Test
        @DisplayName("Doit lancer ResourceNotFoundException si la culture n'existe pas")
        void shouldThrowWhenCropNotFound() {
            when(cropRepository.findById(999L)).thenReturn(Optional.empty());

            CostRequest request = new CostRequest();
            request.setCropId(999L);
            request.setCategory(Cost.CostCategory.SEEDS);
            request.setDescription("Test");
            request.setAmount(BigDecimal.ONE);
            request.setDate(LocalDate.now());

            assertThrows(ResourceNotFoundException.class, () -> costService.createCost(request));
        }

        @Test
        @DisplayName("Doit lancer AccessDeniedException si l'utilisateur n'est pas propriétaire")
        void shouldThrowAccessDenied() {
            User otherUser = new User();
            otherUser.setId(999L);
            Crop otherCrop = new Crop();
            otherCrop.setId(20L);
            otherCrop.setUser(otherUser);

            when(cropRepository.findById(20L)).thenReturn(Optional.of(otherCrop));

            CostRequest request = new CostRequest();
            request.setCropId(20L);
            request.setCategory(Cost.CostCategory.SEEDS);
            request.setDescription("Test");
            request.setAmount(BigDecimal.ONE);
            request.setDate(LocalDate.now());

            assertThrows(AccessDeniedException.class, () -> costService.createCost(request));
        }
    }
}
