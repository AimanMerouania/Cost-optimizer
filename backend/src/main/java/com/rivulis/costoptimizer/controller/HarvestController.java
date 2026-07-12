package com.rivulis.costoptimizer.controller;

import com.rivulis.costoptimizer.dto.HarvestRequest;
import com.rivulis.costoptimizer.dto.HarvestResponse;
import com.rivulis.costoptimizer.dto.PageResponse;
import com.rivulis.costoptimizer.service.HarvestService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;

@RestController
@RequestMapping("/api/harvests")
@RequiredArgsConstructor
public class HarvestController {

    private final HarvestService harvestService;

    @PostMapping
    public ResponseEntity<HarvestResponse> createHarvest(@RequestBody HarvestRequest request) {
        return ResponseEntity.ok(harvestService.createHarvest(request));
    }

    @GetMapping("/crop/{cropId}")
    public ResponseEntity<PageResponse<HarvestResponse>> getHarvestsByCrop(
            @PathVariable Long cropId,
            @PageableDefault(size = 20, sort = "date") Pageable pageable) {
        return ResponseEntity.ok(harvestService.getHarvestsByCropId(cropId, pageable));
    }

    @GetMapping("/crop/{cropId}/revenue")
    public ResponseEntity<BigDecimal> getRevenueByCrop(@PathVariable Long cropId) {
        return ResponseEntity.ok(harvestService.getTotalRevenueByCrop(cropId));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteHarvest(@PathVariable Long id) {
        harvestService.deleteHarvest(id);
        return ResponseEntity.noContent().build();
    }
}
