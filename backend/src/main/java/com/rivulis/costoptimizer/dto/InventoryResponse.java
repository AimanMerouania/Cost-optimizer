package com.rivulis.costoptimizer.dto;

import com.rivulis.costoptimizer.entity.InventoryCategory;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class InventoryResponse {
    private Long id;
    private String name;
    private InventoryCategory category;
    private Double quantity;
    private String unit;
    private Double minThreshold;
    private Double unitPrice;
    private String supplier;
    private LocalDate purchaseDate;
    private LocalDate expiryDate;
    private String notes;
    private LocalDate createdAt;
    private LocalDate updatedAt;
    private Boolean isLowStock;
    private Boolean isExpired;
    private Double totalValue;
}
