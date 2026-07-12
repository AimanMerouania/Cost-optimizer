package com.rivulis.costoptimizer.service;

import com.rivulis.costoptimizer.dto.AuthResponse;
import com.rivulis.costoptimizer.dto.LoginRequest;
import com.rivulis.costoptimizer.dto.RegisterRequest;
import com.rivulis.costoptimizer.entity.User;
import com.rivulis.costoptimizer.repository.UserRepository;
import com.rivulis.costoptimizer.security.JwtUtil;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.HashSet;
import java.util.Optional;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("AuthService — Tests d'authentification")
public class AuthServiceTest {

    @Mock
    private UserRepository userRepository;
    @Mock
    private PasswordEncoder passwordEncoder;
    @Mock
    private JwtUtil jwtUtil;
    @Mock
    private AuthenticationManager authenticationManager;

    @InjectMocks
    private AuthService authService;

    private User testUser;

    @BeforeEach
    void setUp() {
        testUser = new User();
        testUser.setId(1L);
        testUser.setEmail("admin@rivulis.com");
        testUser.setFirstName("Ayman");
        testUser.setLastName("Merouani");
        testUser.setPassword("$2a$10$encodedPassword");
        Set<String> roles = new HashSet<>();
        roles.add("ADMIN");
        testUser.setRoles(roles);
    }

    // ======================================================================
    // Tests d'inscription
    // ======================================================================

    @Nested
    @DisplayName("Inscription (register)")
    class RegisterTests {

        @Test
        @DisplayName("Doit inscrire un nouvel utilisateur avec succès")
        void shouldRegisterNewUser() {
            RegisterRequest request = new RegisterRequest();
            request.setEmail("new@rivulis.com");
            request.setPassword("password123");
            request.setFirstName("Test");
            request.setLastName("User");

            when(userRepository.existsByEmail("new@rivulis.com")).thenReturn(false);
            when(passwordEncoder.encode("password123")).thenReturn("$2a$10$encodedPassword");
            when(userRepository.save(any(User.class))).thenAnswer(inv -> {
                User u = inv.getArgument(0);
                u.setId(2L);
                return u;
            });
            when(jwtUtil.generateToken("new@rivulis.com")).thenReturn("jwt-token-123");

            AuthResponse response = authService.register(request);

            assertNotNull(response);
            assertEquals("new@rivulis.com", response.getEmail());
            assertEquals("Test", response.getFirstName());
            assertEquals("jwt-token-123", response.getToken());
            verify(userRepository).save(any(User.class));
        }

        @Test
        @DisplayName("Doit refuser l'inscription si l'email existe déjà")
        void shouldRejectDuplicateEmail() {
            RegisterRequest request = new RegisterRequest();
            request.setEmail("admin@rivulis.com");

            when(userRepository.existsByEmail("admin@rivulis.com")).thenReturn(true);

            assertThrows(RuntimeException.class, () -> authService.register(request));
            verify(userRepository, never()).save(any(User.class));
        }

        @Test
        @DisplayName("Doit attribuer le rôle ADMIN à l'email admin")
        void shouldAssignAdminRoleToAdminEmail() {
            RegisterRequest request = new RegisterRequest();
            request.setEmail("aymanmerouania5@gmail.com");
            request.setPassword("password123");
            request.setFirstName("Ayman");
            request.setLastName("Merouani");

            when(userRepository.existsByEmail("aymanmerouania5@gmail.com")).thenReturn(false);
            when(passwordEncoder.encode(anyString())).thenReturn("$2a$10$encoded");
            when(userRepository.save(any(User.class))).thenAnswer(inv -> {
                User u = inv.getArgument(0);
                u.setId(1L);
                return u;
            });
            when(jwtUtil.generateToken(anyString())).thenReturn("token");

            AuthResponse response = authService.register(request);

            assertTrue(response.getRoles().contains("ADMIN"),
                    "L'email admin doit recevoir le rôle ADMIN");
        }

        @Test
        @DisplayName("Doit attribuer le rôle WORKER aux autres emails")
        void shouldAssignWorkerRoleToOtherEmails() {
            RegisterRequest request = new RegisterRequest();
            request.setEmail("worker@rivulis.com");
            request.setPassword("password123");
            request.setFirstName("Worker");
            request.setLastName("Test");

            when(userRepository.existsByEmail("worker@rivulis.com")).thenReturn(false);
            when(passwordEncoder.encode(anyString())).thenReturn("$2a$10$encoded");
            when(userRepository.save(any(User.class))).thenAnswer(inv -> {
                User u = inv.getArgument(0);
                u.setId(2L);
                return u;
            });
            when(jwtUtil.generateToken(anyString())).thenReturn("token");

            AuthResponse response = authService.register(request);

            assertTrue(response.getRoles().contains("WORKER"),
                    "Les autres emails doivent recevoir le rôle WORKER");
            assertFalse(response.getRoles().contains("ADMIN"),
                    "Les autres emails NE doivent PAS recevoir le rôle ADMIN");
        }
    }

    // ======================================================================
    // Tests de connexion
    // ======================================================================

    @Nested
    @DisplayName("Connexion (login)")
    class LoginTests {

        @Test
        @DisplayName("Doit connecter un utilisateur avec les bons identifiants")
        void shouldLoginSuccessfully() {
            LoginRequest request = new LoginRequest();
            request.setEmail("admin@rivulis.com");
            request.setPassword("password123");

            when(authenticationManager.authenticate(any(UsernamePasswordAuthenticationToken.class)))
                    .thenReturn(new UsernamePasswordAuthenticationToken("admin@rivulis.com", null));
            when(userRepository.findByEmail("admin@rivulis.com")).thenReturn(Optional.of(testUser));
            when(jwtUtil.generateToken("admin@rivulis.com")).thenReturn("jwt-token-456");

            AuthResponse response = authService.login(request);

            assertNotNull(response);
            assertEquals("admin@rivulis.com", response.getEmail());
            assertEquals("jwt-token-456", response.getToken());
            assertEquals(1L, response.getId());
        }

        @Test
        @DisplayName("Doit refuser la connexion avec un mauvais mot de passe")
        void shouldRejectBadPassword() {
            LoginRequest request = new LoginRequest();
            request.setEmail("admin@rivulis.com");
            request.setPassword("wrong-password");

            when(authenticationManager.authenticate(any(UsernamePasswordAuthenticationToken.class)))
                    .thenThrow(new BadCredentialsException("Bad credentials"));

            assertThrows(BadCredentialsException.class, () -> authService.login(request));
        }
    }
}
