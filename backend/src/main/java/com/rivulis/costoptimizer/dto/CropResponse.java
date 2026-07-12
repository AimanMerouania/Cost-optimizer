package com.rivulis.costoptimizer.dto;

import com.rivulis.costoptimizer.entity.Crop;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CropResponse {
    private Long id;
    private String name;
    private String variety;
    private BigDecimal surfaceArea;
    private LocalDate plantingDate;
    private LocalDate expectedHarvestDate;
    private BigDecimal expectedYield;
    private BigDecimal actualYield;
    private BigDecimal marketPricePerKg;
    private Crop.CropStatus status;
    private String notes;
    private String photoUrl;
    private BigDecimal totalCost;
    private BigDecimal costPerHectare;
    private BigDecimal costPerKg;
    private BigDecimal totalLaborCost;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private List<Double[]> gpsCoordinates;
}
