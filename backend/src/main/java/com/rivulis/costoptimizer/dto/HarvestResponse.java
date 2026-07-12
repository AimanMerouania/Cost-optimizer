package com.rivulis.costoptimizer.dto;

import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
public class HarvestResponse {
    private Long id;
    private Long cropId;
    private String cropName;
    private LocalDate date;
    private BigDecimal quantity;
    private String unit;
    private BigDecimal unitPrice;
    private BigDecimal revenue;
    private String customer;
    private String qualityGrade;
    private String notes;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
