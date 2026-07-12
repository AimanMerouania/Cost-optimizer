package com.rivulis.costoptimizer.dto;

import com.rivulis.costoptimizer.entity.Cost;
import com.rivulis.costoptimizer.entity.LaborType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CostRequest {

    @NotNull(message = "Crop ID is required")
    private Long cropId;

    @NotNull(message = "Category is required")
    private Cost.CostCategory category;

    private com.rivulis.costoptimizer.entity.CostType costType;

    @NotBlank(message = "Description is required")
    private String description;

    @NotNull(message = "Amount is required")
    @Positive(message = "Amount must be positive")
    private BigDecimal amount;

    private BigDecimal estimatedAmount;

    @NotNull(message = "Date is required")
    private LocalDate date;

    private String supplier;

    private BigDecimal quantity;

    private String unit;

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

    private String notes;

    private String invoiceUrl;

    private Long inventoryItemId;
}
