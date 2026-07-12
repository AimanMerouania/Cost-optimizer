package com.rivulis.costoptimizer.dto;

import lombok.Data;

@Data
public class UserUpdateRequest {
    private String firstName;
    private String lastName;
    private String phoneNumber;
    private String email;
    private Double cnssRate;
    private Double defaultDailyWage;
    private Double annualBudget;
    private String currentPassword;
    private String newPassword;
}
