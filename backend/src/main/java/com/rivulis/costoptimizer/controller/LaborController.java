package com.rivulis.costoptimizer.controller;

import com.rivulis.costoptimizer.dto.CostRequest;
import com.rivulis.costoptimizer.dto.CostResponse;
import com.rivulis.costoptimizer.entity.Cost;
import com.rivulis.costoptimizer.service.CostService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/labor")
@RequiredArgsConstructor
public class LaborController {

    private final CostService costService;

    @PostMapping
    public ResponseEntity<CostResponse> createLabor(@RequestBody CostRequest request) {
        if (request.getCategory() == null) {
            request.setCategory(Cost.CostCategory.LABOR);
        }
        if (request.getDescription() == null || request.getDescription().isBlank()) {
            request.setDescription(request.getLaborTask() != null ? request.getLaborTask() : "Saisie Main-d'œuvre");
        }
        return ResponseEntity.ok(costService.createCost(request));
    }

    @GetMapping
    public ResponseEntity<List<CostResponse>> getAllLabor() {
        List<CostResponse> labor = costService.getCostsByCategory(Cost.CostCategory.LABOR);
        List<CostResponse> advances = costService.getCostsByCategory(Cost.CostCategory.LABOR_ADVANCE);
        labor.addAll(advances);
        return ResponseEntity.ok(labor);
    }

    @PutMapping("/{id}")
    public ResponseEntity<CostResponse> updateLabor(@PathVariable Long id, @RequestBody CostRequest request) {
        if (request.getCategory() == null) {
            request.setCategory(Cost.CostCategory.LABOR);
        }
        if (request.getDescription() == null || request.getDescription().isBlank()) {
            request.setDescription(request.getLaborTask() != null ? request.getLaborTask() : "Saisie Main-d'œuvre");
        }
        return ResponseEntity.ok(costService.updateCost(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteLabor(@PathVariable Long id) {
        costService.deleteCost(id);
        return ResponseEntity.noContent().build();
    }
}
