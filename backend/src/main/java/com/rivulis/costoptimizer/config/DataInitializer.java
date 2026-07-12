package com.rivulis.costoptimizer.config;

import com.rivulis.costoptimizer.entity.User;
import com.rivulis.costoptimizer.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.Set;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        createUserIfNotExists(
                "Ayman", "Merouani",
                "aymanmerouania5@gmail.com", "password123",
                Set.of("ADMIN"));

        createUserIfNotExists(
                "Test", "User",
                "test@agricost.com", "password123",
                Set.of("WORKER"));
    }

    private void createUserIfNotExists(String firstName, String lastName,
                                        String email, String password,
                                        Set<String> roles) {
        if (!userRepository.existsByEmail(email)) {
            User user = new User();
            user.setFirstName(firstName);
            user.setLastName(lastName);
            user.setEmail(email);
            user.setPassword(passwordEncoder.encode(password));
            user.setRoles(roles);
            user.setActive(true);
            userRepository.save(user);
            log.info("✅ Compte créé : {} ({})", email, roles);
        } else {
            User user = userRepository.findByEmail(email).orElseThrow();
            user.setPassword(passwordEncoder.encode(password));
            user.setRoles(roles);
            user.setActive(true);
            userRepository.save(user);
            log.info("ℹ️  Compte déjà existant - Rôles et mot de passe réinitialisés : {}", email);
        }
    }
}
