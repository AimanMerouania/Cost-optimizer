package com.rivulis.costoptimizer.service;

import com.rivulis.costoptimizer.dto.UserResponse;
import com.rivulis.costoptimizer.dto.UserUpdateRequest;
import com.rivulis.costoptimizer.entity.User;
import com.rivulis.costoptimizer.exception.ResourceNotFoundException;
import com.rivulis.costoptimizer.repository.UserRepository;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public User getCurrentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur", "email", email));
    }

    public UserResponse getCurrentUserResponse() {
        return mapToResponse(getCurrentUser());
    }

    @Transactional
    public UserResponse updateCurrentUser(UserUpdateRequest request) {
        User user = getCurrentUser();

        if (request.getFirstName() != null)
            user.setFirstName(request.getFirstName());
        if (request.getLastName() != null)
            user.setLastName(request.getLastName());
        if (request.getPhoneNumber() != null)
            user.setPhoneNumber(request.getPhoneNumber());
        if (request.getCnssRate() != null)
            user.setCnssRate(request.getCnssRate());
        if (request.getDefaultDailyWage() != null)
            user.setDefaultDailyWage(request.getDefaultDailyWage());
        if (request.getAnnualBudget() != null)
            user.setAnnualBudget(request.getAnnualBudget());

        // Handle Email Change (careful with duplicate emails)
        if (request.getEmail() != null && !request.getEmail().equals(user.getEmail())) {
            if (userRepository.existsByEmail(request.getEmail())) {
                throw new RuntimeException("Email already in use");
            }
            user.setEmail(request.getEmail());
        }

        // Handle Password Change
        if (request.getCurrentPassword() != null && request.getNewPassword() != null) {
            if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPassword())) {
                throw new RuntimeException("Invalid current password");
            }
            user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        }

        return mapToResponse(userRepository.save(user));
    }

    public List<UserResponse> getAllUsers() {
        return userRepository.findAll().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public UserResponse updateUserRoles(Long id, Set<String> roles) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur", "id", id));
        user.setRoles(roles);
        return mapToResponse(userRepository.save(user));
    }

    private UserResponse mapToResponse(User user) {
        return UserResponse.builder()
                .id(user.getId())
                .email(user.getEmail())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .phoneNumber(user.getPhoneNumber())
                .roles(user.getRoles())
                .cnssRate(user.getCnssRate())
                .defaultDailyWage(user.getDefaultDailyWage())
                .annualBudget(user.getAnnualBudget())
                .build();
    }
}
