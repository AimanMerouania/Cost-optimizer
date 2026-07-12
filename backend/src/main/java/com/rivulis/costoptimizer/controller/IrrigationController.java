package com.rivulis.costoptimizer.controller;

import com.rivulis.costoptimizer.dto.IrrigationRequest;
import com.rivulis.costoptimizer.dto.IrrigationResponse;
import com.rivulis.costoptimizer.service.IrrigationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/irrigation")
@RequiredArgsConstructor
public class IrrigationController {

    private final IrrigationService irrigationService;

    @PostMapping
    public ResponseEntity<IrrigationResponse> createIrrigation(@RequestBody IrrigationRequest request) {
        return ResponseEntity.ok(irrigationService.createIrrigation(request));
    }

    @GetMapping
    public ResponseEntity<List<IrrigationResponse>> getAllIrrigations() {
        return ResponseEntity.ok(irrigationService.getAllIrrigations());
    }

    @PutMapping("/{id}")
    public ResponseEntity<IrrigationResponse> updateIrrigation(@PathVariable Long id, @RequestBody IrrigationRequest request) {
        return ResponseEntity.ok(irrigationService.updateIrrigation(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteIrrigation(@PathVariable Long id) {
        irrigationService.deleteIrrigation(id);
        return ResponseEntity.noContent().build();
    }
}
