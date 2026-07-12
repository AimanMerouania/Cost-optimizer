package com.rivulis.costoptimizer.dto;

import com.rivulis.costoptimizer.entity.Crop;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CropRequest {

    @NotBlank(message = "Crop name is required")
    private String name;

    @NotBlank(message = "Variety is required")
    private String variety;

    @NotNull(message = "Surface area is required")
    @Positive(message = "Surface area must be positive")
    private BigDecimal surfaceArea;

    private LocalDate plantingDate;

    private LocalDate expectedHarvestDate;

    private BigDecimal expectedYield;

    private BigDecimal actualYield;

    private BigDecimal marketPricePerKg;

    private Crop.CropStatus status;

    private String notes;

    private String photoUrl;

    private List<Double[]> gpsCoordinates;
}
