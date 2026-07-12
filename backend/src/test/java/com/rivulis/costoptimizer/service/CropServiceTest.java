package com.rivulis.costoptimizer.service;

import com.rivulis.costoptimizer.dto.CropRequest;
import com.rivulis.costoptimizer.dto.CropResponse;
import com.rivulis.costoptimizer.entity.Cost;
import com.rivulis.costoptimizer.entity.Crop;
import com.rivulis.costoptimizer.entity.User;
import com.rivulis.costoptimizer.exception.AccessDeniedException;
import com.rivulis.costoptimizer.exception.ResourceNotFoundException;
import com.rivulis.costoptimizer.repository.CostRepository;
import com.rivulis.costoptimizer.repository.CropRepository;
import com.rivulis.costoptimizer.repository.UserRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Spy;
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
@DisplayName("CropService — Tests de gestion des cultures")
public class CropServiceTest {

    @Mock
    private CropRepository cropRepository;
    @Mock
    private CostRepository costRepository;
    @Mock
    private UserRepository userRepository;
    @Spy
    private ObjectMapper objectMapper = new ObjectMapper();

    @InjectMocks
    private CropService cropService;

    private User testUser;
    private Crop testCrop;

    @BeforeEach
    void setUp() {
        testUser = new User();
        testUser.setId(1L);
        testUser.setEmail("test@rivulis.com");
        testUser.setFirstName("Ayman");

        testCrop = new Crop();
        testCrop.setId(10L);
        testCrop.setName("Blé Tendre");
        testCrop.setVariety("Apache");
        testCrop.setSurfaceArea(BigDecimal.valueOf(5.0));
        testCrop.setStatus(Crop.CropStatus.GROWING);
        testCrop.setUser(testUser);

        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken("test@rivulis.com", null, java.util.Collections.emptyList()));

        lenient().when(userRepository.findByEmail("test@rivulis.com")).thenReturn(Optional.of(testUser));
    }

    // ======================================================================
    // Tests de création
    // ======================================================================

    @Nested
    @DisplayName("Création de culture (createCrop)")
    class CreateTests {

        @Test
        @DisplayName("Doit créer une culture avec tous les champs obligatoires")
        void shouldCreateCropSuccessfully() {
            CropRequest request = new CropRequest();
            request.setName("Tomate");
            request.setVariety("Cerise");
            request.setSurfaceArea(BigDecimal.valueOf(2.5));
            request.setPlantingDate(LocalDate.of(2024, 3, 15));
            request.setExpectedHarvestDate(LocalDate.of(2024, 8, 15));
            request.setStatus(Crop.CropStatus.PLANNED);

            when(cropRepository.save(any(Crop.class))).thenAnswer(inv -> {
                Crop c = inv.getArgument(0);
                c.setId(20L);
                return c;
            });

            CropResponse response = cropService.createCrop(request);

            assertNotNull(response);
            assertEquals("Tomate", response.getName());
            assertEquals("Cerise", response.getVariety());
            assertEquals(0, BigDecimal.valueOf(2.5).compareTo(response.getSurfaceArea()));
            verify(cropRepository).save(any(Crop.class));
        }

        @Test
        @DisplayName("Doit utiliser le statut PLANNED par défaut si non spécifié")
        void shouldDefaultToPlannedStatus() {
            CropRequest request = new CropRequest();
            request.setName("Maïs");
            request.setVariety("Grain");
            request.setSurfaceArea(BigDecimal.valueOf(10));
            request.setStatus(null); // pas de statut

            when(cropRepository.save(any(Crop.class))).thenAnswer(inv -> {
                Crop c = inv.getArgument(0);
                c.setId(21L);
                return c;
            });

            CropResponse response = cropService.createCrop(request);

            assertEquals(Crop.CropStatus.PLANNED, response.getStatus());
        }

        @Test
        @DisplayName("Doit gérer les coordonnées GPS lors de la création")
        void shouldHandleGpsCoordinates() {
            CropRequest request = new CropRequest();
            request.setName("Olivier");
            request.setVariety("Picholine");
            request.setSurfaceArea(BigDecimal.valueOf(3));
            request.setGpsCoordinates(java.util.List.of(
                    new Double[]{34.26, -6.66},
                    new Double[]{34.27, -6.67}
            ));

            when(cropRepository.save(any(Crop.class))).thenAnswer(inv -> {
                Crop c = inv.getArgument(0);
                c.setId(22L);
                return c;
            });

            CropResponse response = cropService.createCrop(request);

            assertNotNull(response);
            assertEquals("Olivier", response.getName());
        }
    }

    // ======================================================================
    // Tests de récupération
    // ======================================================================

    @Nested
    @DisplayName("Récupération de culture (getCropById)")
    class GetByIdTests {

        @Test
        @DisplayName("Doit récupérer une culture par son ID")
        void shouldGetCropById() {
            when(cropRepository.findById(10L)).thenReturn(Optional.of(testCrop));
            when(costRepository.sumByCropId(10L)).thenReturn(BigDecimal.valueOf(15000));
            when(costRepository.sumByCropIdAndCategory(10L, Cost.CostCategory.LABOR))
                    .thenReturn(BigDecimal.valueOf(5000));

            CropResponse response = cropService.getCropById(10L);

            assertNotNull(response);
            assertEquals("Blé Tendre", response.getName());
            assertEquals(0, BigDecimal.valueOf(15000).compareTo(response.getTotalCost()));
            assertEquals(0, BigDecimal.valueOf(5000).compareTo(response.getTotalLaborCost()));
        }

        @Test
        @DisplayName("Doit calculer le coût par hectare correctement")
        void shouldCalculateCostPerHectare() {
            when(cropRepository.findById(10L)).thenReturn(Optional.of(testCrop));
            when(costRepository.sumByCropId(10L)).thenReturn(BigDecimal.valueOf(10000));
            when(costRepository.sumByCropIdAndCategory(10L, Cost.CostCategory.LABOR))
                    .thenReturn(BigDecimal.ZERO);

            CropResponse response = cropService.getCropById(10L);

            // 10000 / 5.0 hectares = 2000 DH/ha
            assertEquals(0, BigDecimal.valueOf(2000).setScale(2).compareTo(response.getCostPerHectare()));
        }

        @Test
        @DisplayName("Doit lancer ResourceNotFoundException si culture introuvable")
        void shouldThrowWhenCropNotFound() {
            when(cropRepository.findById(999L)).thenReturn(Optional.empty());

            assertThrows(ResourceNotFoundException.class, () -> cropService.getCropById(999L));
        }

        @Test
        @DisplayName("Doit lancer AccessDeniedException si l'utilisateur n'est pas propriétaire")
        void shouldThrowAccessDenied() {
            User otherUser = new User();
            otherUser.setId(999L);
            Crop otherCrop = new Crop();
            otherCrop.setId(50L);
            otherCrop.setUser(otherUser);

            when(cropRepository.findById(50L)).thenReturn(Optional.of(otherCrop));

            assertThrows(AccessDeniedException.class, () -> cropService.getCropById(50L));
        }
    }

    // ======================================================================
    // Tests de mise à jour
    // ======================================================================

    @Nested
    @DisplayName("Mise à jour de culture (updateCrop)")
    class UpdateTests {

        @Test
        @DisplayName("Doit mettre à jour les champs d'une culture")
        void shouldUpdateCrop() {
            when(cropRepository.findById(10L)).thenReturn(Optional.of(testCrop));
            when(cropRepository.save(any(Crop.class))).thenAnswer(inv -> inv.getArgument(0));

            CropRequest request = new CropRequest();
            request.setName("Blé Dur");
            request.setVariety("Karim");
            request.setSurfaceArea(BigDecimal.valueOf(7.5));
            request.setStatus(Crop.CropStatus.HARVESTED);
            request.setMarketPricePerKg(BigDecimal.valueOf(4.5));

            CropResponse response = cropService.updateCrop(10L, request);

            assertEquals("Blé Dur", response.getName());
            assertEquals("Karim", response.getVariety());
            assertEquals(Crop.CropStatus.HARVESTED, response.getStatus());
        }
    }

    // ======================================================================
    // Tests de suppression
    // ======================================================================

    @Nested
    @DisplayName("Suppression de culture (deleteCrop)")
    class DeleteTests {

        @Test
        @DisplayName("Doit supprimer une culture appartenant à l'utilisateur")
        void shouldDeleteOwnCrop() {
            when(cropRepository.findById(10L)).thenReturn(Optional.of(testCrop));

            assertDoesNotThrow(() -> cropService.deleteCrop(10L));
            verify(cropRepository).delete(testCrop);
        }

        @Test
        @DisplayName("Doit refuser la suppression d'une culture d'un autre utilisateur")
        void shouldNotDeleteOtherUserCrop() {
            User otherUser = new User();
            otherUser.setId(999L);
            Crop otherCrop = new Crop();
            otherCrop.setId(60L);
            otherCrop.setUser(otherUser);

            when(cropRepository.findById(60L)).thenReturn(Optional.of(otherCrop));

            assertThrows(AccessDeniedException.class, () -> cropService.deleteCrop(60L));
            verify(cropRepository, never()).delete(any());
        }
    }
}
