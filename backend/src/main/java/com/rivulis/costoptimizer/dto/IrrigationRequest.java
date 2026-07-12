package com.rivulis.costoptimizer.dto;

import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class IrrigationRequest {
    private Long cropId;
    private LocalDate date;
    private Double waterVolume;
    private Integer durationMinutes;
    private BigDecimal energyCost;
    private String operatorName;
    private String notes;
}
