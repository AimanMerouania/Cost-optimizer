package com.rivulis.costoptimizer.service;

import com.rivulis.costoptimizer.dto.CostRequest;
import com.rivulis.costoptimizer.dto.CostResponse;
import com.rivulis.costoptimizer.dto.PageResponse;
import com.rivulis.costoptimizer.dto.CropRequest;
import com.rivulis.costoptimizer.dto.CropResponse;
import com.rivulis.costoptimizer.entity.Cost;
import com.rivulis.costoptimizer.entity.Crop;
import com.rivulis.costoptimizer.entity.LaborType;
import com.rivulis.costoptimizer.entity.User;
import com.rivulis.costoptimizer.repository.UserRepository;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.testcontainers.containers.PostgreSQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;

/**
 * Tests d'intégration avec un vrai conteneur PostgreSQL via Testcontainers.
 * Ces tests vérifient le cycle CRUD complet en conditions réelles.
 */
@SpringBootTest
@Testcontainers
@TestMethodOrder(MethodOrderer.OrderAnnotation.class)
class CostServiceIntegrationTest {

    @Container
    static PostgreSQLContainer<?> postgres = new PostgreSQLContainer<>("postgres:15-alpine")
            .withDatabaseName("rivulis_test")
            .withUsername("test")
            .withPassword("test");

    @DynamicPropertySource
    static void configureProperties(DynamicPropertyRegistry registry) {
        registry.add("spring.datasource.url", postgres::getJdbcUrl);
        registry.add("spring.datasource.username", postgres::getUsername);
        registry.add("spring.datasource.password", postgres::getPassword);
        registry.add("jwt.secret", () -> "Y2xlLWRlLXRlc3QtdW5pcXVlbWVudC1wb3VyLWxlcy10ZXN0cy1hdXRvbWF0aXF1ZXM=");
        registry.add("spring.jpa.hibernate.ddl-auto", () -> "create-drop");
    }

    @Autowired
    private CostService costService;

    @Autowired
    private CropService cropService;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    private static Long createdCropId;
    private static Long createdCostId;

    @BeforeEach
    void setUpAuth() {
        // Crée un utilisateur de test s'il n'existe pas
        if (!userRepository.existsByEmail("integration@test.com")) {
            User user = new User();
            user.setEmail("integration@test.com");
            user.setPassword(passwordEncoder.encode("password123"));
            user.setFirstName("Test");
            user.setLastName("Integration");
            user.setActive(true);
            Set<String> roles = new HashSet<>();
            roles.add("ADMIN");
            user.setRoles(roles);
            userRepository.save(user);
        }

        // Authentifier
        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken("integration@test.com", null, java.util.Collections.emptyList()));
    }

    @Test
    @Order(1)
    @DisplayName("1. Créer une culture de test")
    void shouldCreateCrop() {
        CropRequest request = new CropRequest();
        request.setName("Tomates Intégration");
        request.setVariety("Roma");
        request.setSurfaceArea(BigDecimal.valueOf(5.0));
        request.setPlantingDate(LocalDate.of(2026, 3, 1));
        request.setStatus(Crop.CropStatus.PLANTED);

        CropResponse response = cropService.createCrop(request);

        assertNotNull(response.getId());
        assertEquals("Tomates Intégration", response.getName());
        createdCropId = response.getId();
    }

    @Test
    @Order(2)
    @DisplayName("2. Créer un coût de type SEASONAL sur la culture")
    void shouldCreateSeasonalCost() {
        assertNotNull(createdCropId, "La culture doit avoir été créée avant ce test");

        CostRequest request = new CostRequest();
        request.setCropId(createdCropId);
        request.setCategory(Cost.CostCategory.LABOR);
        request.setDescription("Ouvriers journaliers - récolte");
        request.setAmount(BigDecimal.valueOf(100)); // sera recalculé
        request.setDate(LocalDate.now());
        request.setLaborType(LaborType.SEASONAL);
        request.setDailyWage(BigDecimal.valueOf(100));
        request.setDaysWorked(BigDecimal.valueOf(15));
        request.setNumberOfPeople(4);

        CostResponse response = costService.createCost(request);

        assertNotNull(response.getId());
        // 100 * 15 * 4 = 6000
        assertEquals(0, BigDecimal.valueOf(6000).compareTo(response.getAmount()),
                "Le calcul SEASONAL devrait donner 100 × 15 × 4 = 6000");
        createdCostId = response.getId();
    }

    @Test
    @Order(3)
    @DisplayName("3. Récupérer le coût par ID et vérifier les données en base")
    void shouldGetCostById() {
        assertNotNull(createdCostId);

        CostResponse response = costService.getCostById(createdCostId);

        assertEquals("Ouvriers journaliers - récolte", response.getDescription());
        assertEquals(Cost.CostCategory.LABOR, response.getCategory());
        assertEquals(LaborType.SEASONAL, response.getLaborType());
    }

    @Test
    @Order(4)
    @DisplayName("4. Lister tous les coûts de la culture")
    void shouldListCostsByCrop() {
        assertNotNull(createdCropId);

        PageResponse<CostResponse> page = costService.getCostsByCropId(createdCropId, PageRequest.of(0, 10));

        assertFalse(page.getContent().isEmpty(), "Il devrait y avoir au moins un coût");
    }

    @Test
    @Order(5)
    @DisplayName("5. Supprimer le coût")
    void shouldDeleteCost() {
        assertNotNull(createdCostId);

        assertDoesNotThrow(() -> costService.deleteCost(createdCostId));
    }

    @Test
    @Order(6)
    @DisplayName("6. Vérifier que la liste des coûts est vide après suppression")
    void shouldHaveNoCostsAfterDeletion() {
        assertNotNull(createdCropId);

        PageResponse<CostResponse> page = costService.getCostsByCropId(createdCropId, PageRequest.of(0, 10));
        assertTrue(page.getContent().isEmpty(), "Aucun coût ne devrait rester après suppression");
    }
}
