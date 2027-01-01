package com.rivulis.costoptimizer.security;

import com.rivulis.costoptimizer.entity.User;
import com.rivulis.costoptimizer.entity.Worker;
import com.rivulis.costoptimizer.repository.UserRepository;
import com.rivulis.costoptimizer.repository.WorkerRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.testcontainers.containers.PostgreSQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

import java.util.HashSet;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * Vérifie les droits d'accès avec de vraies requêtes HTTP, de vrais jetons et une vraie base.
 */
@SpringBootTest
@AutoConfigureMockMvc
@Testcontainers
class AccessControlIntegrationTest {

    @Container
    static PostgreSQLContainer<?> postgres = new PostgreSQLContainer<>("postgres:15-alpine");

    @DynamicPropertySource
    static void configureProperties(DynamicPropertyRegistry registry) {
        registry.add("spring.datasource.url", postgres::getJdbcUrl);
        registry.add("spring.datasource.username", postgres::getUsername);
        registry.add("spring.datasource.password", postgres::getPassword);
        registry.add("jwt.secret", () -> "Y2xlLWRlLXRlc3QtdW5pcXVlbWVudC1wb3VyLWxlcy10ZXN0cy1hdXRvbWF0aXF1ZXM=");
        registry.add("spring.jpa.hibernate.ddl-auto", () -> "create-drop");
    }

    @Autowired private MockMvc mockMvc;
    @Autowired private UserRepository userRepository;
    @Autowired private WorkerRepository workerRepository;
    @Autowired private PasswordEncoder passwordEncoder;
    @Autowired private JwtUtil jwtUtil;

    private User admin;
    private User worker;

    @BeforeEach
    void setUp() {
        admin = account("admin@example.com", "ADMIN");
        worker = account("ouvrier@example.com", "WORKER");
    }

    private User account(String email, String role) {
        User user = userRepository.findByEmail(email).orElseGet(User::new);
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode("mot-de-passe-de-test"));
        user.setFirstName("Prénom");
        user.setLastName("Nom");
        user.setActive(true);
        user.setRoles(new HashSet<>(Set.of(role)));
        return userRepository.save(user);
    }

    private String bearer(User user) {
        return "Bearer " + jwtUtil.generateToken(user.getEmail());
    }

    @ParameterizedTest(name = "{0} {1}")
    @CsvSource({
            "GET, /api/users",
            "GET, /api/audit",
            "GET, /api/advances",
            "POST, /api/advances",
            "PUT, /api/advances/1",
            "DELETE, /api/advances/1"
    })
    @DisplayName("Un compte WORKER reçoit 403 sur les routes d'administration")
    void workerIsForbidden(String method, String path) throws Exception {
        mockMvc.perform(request(HttpMethod.valueOf(method), path)
                        .header("Authorization", bearer(worker))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"workerName\":\"Test\",\"amount\":100}"))
                .andExpect(status().isForbidden());
    }

    @ParameterizedTest(name = "GET {0}")
    @CsvSource({"/api/users", "/api/audit", "/api/advances"})
    @DisplayName("Un compte ADMIN garde l'accès")
    void adminIsAllowed(String path) throws Exception {
        mockMvc.perform(get(path).header("Authorization", bearer(admin))).andExpect(status().isOk());
    }

    @Test
    @DisplayName("Un compte WORKER ne peut pas se donner le rôle ADMIN")
    void workerCannotPromoteItself() throws Exception {
        mockMvc.perform(put("/api/users/" + worker.getId() + "/roles")
                        .header("Authorization", bearer(worker))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"roles\":[\"ADMIN\"]}"))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/users/me").header("Authorization", bearer(worker)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.roles[0]").value("WORKER"));
    }

    @Test
    @DisplayName("Un ADMIN peut changer un rôle, mais seulement pour un rôle connu")
    void adminCanChangeKnownRolesOnly() throws Exception {
        String path = "/api/users/" + worker.getId() + "/roles";
        mockMvc.perform(put(path).header("Authorization", bearer(admin))
                        .contentType(MediaType.APPLICATION_JSON).content("{\"roles\":[\"ADMIN\"]}"))
                .andExpect(status().isOk());
        mockMvc.perform(put(path).header("Authorization", bearer(admin))
                        .contentType(MediaType.APPLICATION_JSON).content("{\"roles\":[\"INCONNU\"]}"))
                .andExpect(status().isBadRequest());
    }

    @Test
    @DisplayName("Créer un ouvrier avec l'identifiant d'un autre ne remplace pas sa fiche")
    void creatingAWorkerNeverOverwritesAnother() throws Exception {
        Worker existing = new Worker();
        existing.setName("Fiche de l'admin");
        existing.setActive(true);
        existing.setUser(admin);
        existing = workerRepository.save(existing);

        mockMvc.perform(post("/api/workers")
                        .header("Authorization", bearer(worker))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"id\":" + existing.getId() + ",\"name\":\"Remplacée\"}"))
                .andExpect(status().isOk());

        assertEquals("Fiche de l'admin", workerRepository.findById(existing.getId()).orElseThrow().getName());
    }

    @Test
    @DisplayName("Un compte désactivé perd l'accès, même avec un jeton encore valide")
    void disabledAccountIsRejected() throws Exception {
        String token = bearer(worker);
        worker.setActive(false);
        worker = userRepository.save(worker);

        mockMvc.perform(get("/api/users/me").header("Authorization", token))
                .andExpect(status().is4xxClientError());
    }

    @Test
    @DisplayName("Sans jeton, l'API refuse la requête")
    void anonymousIsRejected() throws Exception {
        mockMvc.perform(get("/api/users")).andExpect(status().is4xxClientError());
    }

    private org.springframework.test.web.servlet.ResultActions login(String email, String password) throws Exception {
        return mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"" + email + "\",\"password\":\"" + password + "\"}"));
    }

    @Test
    @DisplayName("S'inscrire avec un e-mail déjà utilisé donne un message clair, pas une erreur 500")
    void duplicateEmailIsAConflict() throws Exception {
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"ouvrier@example.com\",\"password\":\"mot-de-passe-de-test\",\"firstName\":\"A\",\"lastName\":\"B\"}"))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").value("Un compte existe déjà avec cet e-mail"));
    }

    @Test
    @DisplayName("Après 5 mauvais mots de passe, la connexion est bloquée un moment")
    void loginIsBlockedAfterFiveFailures() throws Exception {
        account("devine@example.com", "WORKER");
        for (int i = 0; i < 5; i++) {
            login("devine@example.com", "faux-mot-de-passe").andExpect(status().isUnauthorized());
        }
        login("devine@example.com", "mot-de-passe-de-test").andExpect(status().isTooManyRequests());
        login("DEVINE@example.com", "faux-mot-de-passe").andExpect(status().isTooManyRequests());
    }

    @Test
    @DisplayName("Une connexion réussie remet le compteur à zéro")
    void successfulLoginResetsTheCounter() throws Exception {
        account("distrait@example.com", "WORKER");
        for (int round = 0; round < 2; round++) {
            for (int i = 0; i < 4; i++) {
                login("distrait@example.com", "faux-mot-de-passe").andExpect(status().isUnauthorized());
            }
            login("distrait@example.com", "mot-de-passe-de-test").andExpect(status().isOk());
        }
    }

    @Test
    @DisplayName("Un compte désactivé reçoit la même réponse qu'un mauvais mot de passe")
    void disabledAccountCannotLogIn() throws Exception {
        User sleeper = account("parti@example.com", "WORKER");
        sleeper.setActive(false);
        userRepository.save(sleeper);
        login("parti@example.com", "mot-de-passe-de-test")
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.message").value("Email ou mot de passe incorrect"));
    }
}
