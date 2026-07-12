package com.rivulis.costoptimizer.dto;

import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class IrrigationResponse {
    private Long id;
    private Long cropId;
    private String cropName;
    private LocalDate date;
    private Double waterVolume;
    private Integer durationMinutes;
    private BigDecimal energyCost;
    private String operatorName;
    private String notes;
}
