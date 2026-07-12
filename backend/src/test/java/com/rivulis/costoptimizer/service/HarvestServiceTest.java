package com.rivulis.costoptimizer.service;

import com.rivulis.costoptimizer.dto.HarvestRequest;
import com.rivulis.costoptimizer.dto.HarvestResponse;
import com.rivulis.costoptimizer.entity.Crop;
import com.rivulis.costoptimizer.entity.Harvest;
import com.rivulis.costoptimizer.entity.User;
import com.rivulis.costoptimizer.exception.AccessDeniedException;
import com.rivulis.costoptimizer.exception.ResourceNotFoundException;
import com.rivulis.costoptimizer.repository.CropRepository;
import com.rivulis.costoptimizer.repository.HarvestRepository;
import com.rivulis.costoptimizer.repository.UserRepository;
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
@DisplayName("HarvestService — Tests de gestion des récoltes")
public class HarvestServiceTest {

    @Mock
    private HarvestRepository harvestRepository;
    @Mock
    private CropRepository cropRepository;
    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private HarvestService harvestService;

    private User testUser;
    private Crop testCrop;

    @BeforeEach
    void setUp() {
        testUser = new User();
        testUser.setId(1L);
        testUser.setEmail("test@rivulis.com");

        testCrop = new Crop();
        testCrop.setId(10L);
        testCrop.setName("Tomate");
        testCrop.setUser(testUser);

        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken("test@rivulis.com", null, java.util.Collections.emptyList()));

        lenient().when(userRepository.findByEmail("test@rivulis.com")).thenReturn(Optional.of(testUser));
    }

    // ======================================================================
    // Tests de création de récolte
    // ======================================================================

    @Nested
    @DisplayName("Création de récolte (createHarvest)")
    class CreateTests {

        @Test
        @DisplayName("Doit créer une récolte et calculer le revenu automatiquement")
        void shouldCreateHarvestAndCalculateRevenue() {
            when(cropRepository.findById(10L)).thenReturn(Optional.of(testCrop));
            when(harvestRepository.save(any(Harvest.class))).thenAnswer(inv -> {
                Harvest h = inv.getArgument(0);
                h.setId(1L);
                return h;
            });

            HarvestRequest request = new HarvestRequest();
            request.setCropId(10L);
            request.setDate(LocalDate.of(2024, 8, 15));
            request.setQuantity(BigDecimal.valueOf(5000)); // 5000 kg
            request.setUnit("KG");
            request.setUnitPrice(BigDecimal.valueOf(4.5)); // 4.5 DH/kg
            request.setCustomer("Marjane");
            request.setQualityGrade("A");

            HarvestResponse response = harvestService.createHarvest(request);

            assertNotNull(response);
            assertEquals("Tomate", response.getCropName());
            assertEquals(10L, response.getCropId());
            // Revenue = 5000 * 4.5 = 22500
            assertEquals(0, BigDecimal.valueOf(22500.0).compareTo(response.getRevenue()),
                    "Le revenu devrait être 5000 × 4.5 = 22500 DH");
            verify(harvestRepository).save(any(Harvest.class));
        }

        @Test
        @DisplayName("Doit créer une récolte sans prix unitaire (revenu = 0)")
        void shouldCreateHarvestWithZeroRevenue() {
            when(cropRepository.findById(10L)).thenReturn(Optional.of(testCrop));
            when(harvestRepository.save(any(Harvest.class))).thenAnswer(inv -> {
                Harvest h = inv.getArgument(0);
                h.setId(2L);
                return h;
            });

            HarvestRequest request = new HarvestRequest();
            request.setCropId(10L);
            request.setDate(LocalDate.now());
            request.setQuantity(BigDecimal.valueOf(1000));
            request.setUnit("KG");
            request.setUnitPrice(null); // pas de prix

            HarvestResponse response = harvestService.createHarvest(request);

            assertNotNull(response);
            assertEquals(0, BigDecimal.ZERO.compareTo(response.getRevenue()),
                    "Sans prix unitaire, le revenu doit être 0");
        }

        @Test
        @DisplayName("Doit refuser si la culture n'existe pas")
        void shouldThrowWhenCropNotFound() {
            when(cropRepository.findById(999L)).thenReturn(Optional.empty());

            HarvestRequest request = new HarvestRequest();
            request.setCropId(999L);
            request.setDate(LocalDate.now());
            request.setQuantity(BigDecimal.ONE);
            request.setUnit("KG");

            assertThrows(ResourceNotFoundException.class, () -> harvestService.createHarvest(request));
        }

        @Test
        @DisplayName("Doit refuser si l'utilisateur n'est pas propriétaire de la culture")
        void shouldThrowAccessDeniedForOtherUserCrop() {
            User otherUser = new User();
            otherUser.setId(999L);
            Crop otherCrop = new Crop();
            otherCrop.setId(50L);
            otherCrop.setUser(otherUser);

            when(cropRepository.findById(50L)).thenReturn(Optional.of(otherCrop));

            HarvestRequest request = new HarvestRequest();
            request.setCropId(50L);
            request.setDate(LocalDate.now());
            request.setQuantity(BigDecimal.ONE);
            request.setUnit("KG");

            assertThrows(AccessDeniedException.class, () -> harvestService.createHarvest(request));
        }
    }

    // ======================================================================
    // Tests de suppression
    // ======================================================================

    @Nested
    @DisplayName("Suppression de récolte (deleteHarvest)")
    class DeleteTests {

        @Test
        @DisplayName("Doit supprimer une récolte appartenant à l'utilisateur")
        void shouldDeleteOwnHarvest() {
            Harvest harvest = new Harvest();
            harvest.setId(1L);
            harvest.setCrop(testCrop);

            when(harvestRepository.findById(1L)).thenReturn(Optional.of(harvest));

            assertDoesNotThrow(() -> harvestService.deleteHarvest(1L));
            verify(harvestRepository).delete(harvest);
        }

        @Test
        @DisplayName("Doit refuser la suppression d'une récolte d'un autre utilisateur")
        void shouldNotDeleteOtherUserHarvest() {
            User otherUser = new User();
            otherUser.setId(999L);
            Crop otherCrop = new Crop();
            otherCrop.setId(50L);
            otherCrop.setUser(otherUser);
            Harvest harvest = new Harvest();
            harvest.setId(5L);
            harvest.setCrop(otherCrop);

            when(harvestRepository.findById(5L)).thenReturn(Optional.of(harvest));

            assertThrows(AccessDeniedException.class, () -> harvestService.deleteHarvest(5L));
            verify(harvestRepository, never()).delete(any());
        }

        @Test
        @DisplayName("Doit lancer une exception si la récolte n'existe pas")
        void shouldThrowWhenHarvestNotFound() {
            when(harvestRepository.findById(999L)).thenReturn(Optional.empty());

            assertThrows(ResourceNotFoundException.class, () -> harvestService.deleteHarvest(999L));
        }
    }

    // ======================================================================
    // Tests du revenu total par culture
    // ======================================================================

    @Nested
    @DisplayName("Revenu total (getTotalRevenueByCrop)")
    class RevenueTests {

        @Test
        @DisplayName("Doit retourner le revenu total d'une culture")
        void shouldReturnTotalRevenue() {
            when(cropRepository.findById(10L)).thenReturn(Optional.of(testCrop));
            when(harvestRepository.sumRevenueByCropId(10L)).thenReturn(BigDecimal.valueOf(45000));

            BigDecimal revenue = harvestService.getTotalRevenueByCrop(10L);

            assertEquals(0, BigDecimal.valueOf(45000).compareTo(revenue));
        }

        @Test
        @DisplayName("Doit retourner 0 si aucune récolte n'existe")
        void shouldReturnZeroWhenNoHarvests() {
            when(cropRepository.findById(10L)).thenReturn(Optional.of(testCrop));
            when(harvestRepository.sumRevenueByCropId(10L)).thenReturn(null);

            BigDecimal revenue = harvestService.getTotalRevenueByCrop(10L);

            assertEquals(0, BigDecimal.ZERO.compareTo(revenue));
        }
    }
}
