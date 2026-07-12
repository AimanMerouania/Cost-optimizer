package com.rivulis.costoptimizer.dto;

import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class HarvestRequest {
    private Long cropId;
    private LocalDate date;
    private BigDecimal quantity;
    private String unit;
    private BigDecimal unitPrice;
    private String customer;
    private String qualityGrade;
    private String notes;
}
