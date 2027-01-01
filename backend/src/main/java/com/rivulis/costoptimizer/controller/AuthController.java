package com.rivulis.costoptimizer.controller;

import com.rivulis.costoptimizer.dto.AuthResponse;
import com.rivulis.costoptimizer.dto.LoginRequest;
import com.rivulis.costoptimizer.dto.RegisterRequest;
import com.rivulis.costoptimizer.exception.TooManyAttemptsException;
import com.rivulis.costoptimizer.security.LoginAttemptLimiter;
import com.rivulis.costoptimizer.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@Tag(name = "Authentication", description = "Endpoints for user registration and login")
public class AuthController {

    private final AuthService authService;
    private final LoginAttemptLimiter loginAttempts;

    @PostMapping("/register")
    @Operation(summary = "Register a new user", description = "Creates a new user account and returns a JWT token")
    public ResponseEntity<AuthResponse> register(@Valid @RequestBody RegisterRequest request) {
        return ResponseEntity.ok(authService.register(request));
    }

    @PostMapping("/login")
    @Operation(summary = "Authenticate user", description = "Authenticates a user and returns a JWT token")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest request, HttpServletRequest http) {
        if (!loginAttempts.tryAcquire(request.getEmail(), http.getRemoteAddr())) {
            throw new TooManyAttemptsException();
        }
        AuthResponse response = authService.login(request);
        loginAttempts.reset(request.getEmail(), http.getRemoteAddr());
        return ResponseEntity.ok(response);
    }
}
