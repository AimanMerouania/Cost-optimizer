package com.rivulis.costoptimizer.controller;

import com.rivulis.costoptimizer.dto.InventoryRequest;
import com.rivulis.costoptimizer.dto.InventoryResponse;
import com.rivulis.costoptimizer.entity.InventoryCategory;
import com.rivulis.costoptimizer.entity.User;
import com.rivulis.costoptimizer.service.InventoryService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/inventory")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class InventoryController {

    private final InventoryService inventoryService;

    @GetMapping
    public ResponseEntity<List<InventoryResponse>> getAllItems() {
        return ResponseEntity.ok(inventoryService.getAllItems());
    }

    @GetMapping("/category/{category}")
    public ResponseEntity<List<InventoryResponse>> getItemsByCategory(
            @PathVariable InventoryCategory category) {
        return ResponseEntity.ok(inventoryService.getItemsByCategory(category));
    }

    @GetMapping("/{id}")
    public ResponseEntity<InventoryResponse> getItemById(
            @PathVariable Long id) {
        return ResponseEntity.ok(inventoryService.getItemById(id));
    }

    @PostMapping
    public ResponseEntity<InventoryResponse> createItem(
            @RequestBody InventoryRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(inventoryService.createItem(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<InventoryResponse> updateItem(
            @PathVariable Long id,
            @RequestBody InventoryRequest request) {
        return ResponseEntity.ok(inventoryService.updateItem(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteItem(
            @PathVariable Long id) {
        inventoryService.deleteItem(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/alerts/low-stock")
    public ResponseEntity<List<InventoryResponse>> getLowStockItems() {
        return ResponseEntity.ok(inventoryService.getLowStockItems());
    }

    @GetMapping("/alerts/expiring")
    public ResponseEntity<List<InventoryResponse>> getItemsExpiringSoon() {
        return ResponseEntity.ok(inventoryService.getItemsExpiringSoon());
    }

    @GetMapping("/summary")
    public ResponseEntity<Map<String, Object>> getInventorySummary() {
        Map<String, Object> summary = new HashMap<>();
        summary.put("totalValue", inventoryService.getTotalInventoryValue());
        summary.put("lowStockCount", inventoryService.getLowStockItems().size());
        summary.put("expiringCount", inventoryService.getItemsExpiringSoon().size());
        summary.put("totalItems", inventoryService.getAllItems().size());
        return ResponseEntity.ok(summary);
    }
}
