package com.rivulis.costoptimizer.controller;

import com.rivulis.costoptimizer.dto.CostRequest;
import com.rivulis.costoptimizer.dto.CostResponse;
import com.rivulis.costoptimizer.dto.PageResponse;
import com.rivulis.costoptimizer.service.CostService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/costs")
@RequiredArgsConstructor
public class CostController {

    private final CostService costService;

    @PostMapping
    public ResponseEntity<CostResponse> createCost(@Valid @RequestBody CostRequest request) {
        return ResponseEntity.ok(costService.createCost(request));
    }

    @GetMapping("/crop/{cropId}")
    public ResponseEntity<PageResponse<CostResponse>> getCostsByCropId(
            @PathVariable Long cropId,
            @PageableDefault(size = 20, sort = "date") Pageable pageable) {
        return ResponseEntity.ok(costService.getCostsByCropId(cropId, pageable));
    }

    @GetMapping("/{id}")
    public ResponseEntity<CostResponse> getCostById(@PathVariable Long id) {
        return ResponseEntity.ok(costService.getCostById(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<CostResponse> updateCost(@PathVariable Long id, @Valid @RequestBody CostRequest request) {
        return ResponseEntity.ok(costService.updateCost(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteCost(@PathVariable Long id) {
        costService.deleteCost(id);
        return ResponseEntity.noContent().build();
    }
}
