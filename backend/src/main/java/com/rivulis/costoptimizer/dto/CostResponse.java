package com.rivulis.costoptimizer.dto;

import com.rivulis.costoptimizer.entity.Cost;
import com.rivulis.costoptimizer.entity.LaborType;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CostResponse {
    private Long id;
    private Long cropId;
    private String cropName;
    private Cost.CostCategory category;
    private com.rivulis.costoptimizer.entity.CostType costType;
    private String description;
    private BigDecimal amount;
    private BigDecimal estimatedAmount;
    private LocalDate date;
    private String supplier;
    private BigDecimal quantity;
    private String unit;
    private String notes;
    private String invoiceUrl;

    // Labor Specific
    private LaborType laborType;
    private BigDecimal dailyWage;
    private BigDecimal daysWorked;
    private Integer numberOfPeople;
    private BigDecimal monthlySalary;
    private BigDecimal durationInMonths;
    private BigDecimal socialChargesRate;
    private BigDecimal benefits;
    private BigDecimal contractAmount;
    private String paymentMode;
    private Boolean isCnss;
    private Boolean isDeclared;
    private String laborTask;
    private Integer amortizationYears;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
