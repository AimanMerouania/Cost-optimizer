package com.rivulis.costoptimizer.dto;

import com.rivulis.costoptimizer.entity.Cost.CostCategory;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class BudgetResponse {
    private Long id;
    private Integer year;
    private Integer month;
    private CostCategory category;
    private Double amount;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
