package com.rivulis.costoptimizer.controller;

import com.rivulis.costoptimizer.dto.CropRequest;
import com.rivulis.costoptimizer.dto.CropResponse;
import com.rivulis.costoptimizer.dto.PageResponse;
import com.rivulis.costoptimizer.entity.Crop;
import com.rivulis.costoptimizer.service.CropService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;



@RestController
@RequestMapping("/api/crops")
@RequiredArgsConstructor
@Tag(name = "Crops", description = "Endpoints for managing crops")
@SecurityRequirement(name = "bearerAuth")
public class CropController {

    private final CropService cropService;

    @PostMapping
    @Operation(summary = "Create a new crop", description = "Creates a new crop for the currently authenticated user")
    public ResponseEntity<CropResponse> createCrop(@Valid @RequestBody CropRequest request) {
        return ResponseEntity.ok(cropService.createCrop(request));
    }

    @GetMapping
    @Operation(summary = "Get all crops (paginated)", description = "Retrieves all crops with optional filtering and pagination")
    public ResponseEntity<PageResponse<CropResponse>> getAllCrops(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Crop.CropStatus status,
            @PageableDefault(size = 10, sort = "createdAt") Pageable pageable) {
        return ResponseEntity.ok(cropService.getAllCrops(search, status, pageable));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get a crop by ID", description = "Retrieves a specific crop by its ID")
    public ResponseEntity<CropResponse> getCropById(@PathVariable Long id) {
        return ResponseEntity.ok(cropService.getCropById(id));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update a crop", description = "Updates an existing crop")
    public ResponseEntity<CropResponse> updateCrop(@PathVariable Long id, @Valid @RequestBody CropRequest request) {
        return ResponseEntity.ok(cropService.updateCrop(id, request));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a crop", description = "Deletes a specific crop by its ID")
    public ResponseEntity<Void> deleteCrop(@PathVariable Long id) {
        cropService.deleteCrop(id);
        return ResponseEntity.noContent().build();
    }
}
