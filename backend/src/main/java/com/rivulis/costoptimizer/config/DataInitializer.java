package com.rivulis.costoptimizer.config;

import com.rivulis.costoptimizer.entity.User;
import com.rivulis.costoptimizer.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.HashSet;
import java.util.Set;

/**
 * Crée le compte administrateur au premier démarrage, à partir de ADMIN_EMAIL et ADMIN_PASSWORD.
 * Un compte existant n'est jamais modifié.
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.admin.email:}")
    private String adminEmail;

    @Value("${app.admin.password:}")
    private String adminPassword;

    @Override
    public void run(String... args) {
        if (adminEmail.isBlank() || adminPassword.isBlank()) {
            log.info("ADMIN_EMAIL ou ADMIN_PASSWORD absent : aucun compte administrateur créé");
            return;
        }
        if (userRepository.existsByEmail(adminEmail)) {
            return;
        }

        User admin = new User();
        admin.setFirstName("Administrateur");
        admin.setLastName("AgriCoste");
        admin.setEmail(adminEmail);
        admin.setPassword(passwordEncoder.encode(adminPassword));
        admin.setRoles(new HashSet<>(Set.of("ADMIN")));
        admin.setActive(true);
        userRepository.save(admin);
        log.info("Compte administrateur créé");
    }
}
