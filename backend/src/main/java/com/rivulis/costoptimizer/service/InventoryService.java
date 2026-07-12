package com.rivulis.costoptimizer.service;

import com.rivulis.costoptimizer.dto.InventoryRequest;
import com.rivulis.costoptimizer.dto.InventoryResponse;
import com.rivulis.costoptimizer.entity.InventoryCategory;
import com.rivulis.costoptimizer.entity.InventoryItem;
import com.rivulis.costoptimizer.entity.User;
import com.rivulis.costoptimizer.repository.InventoryRepository;
import com.rivulis.costoptimizer.exception.AccessDeniedException;
import com.rivulis.costoptimizer.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class InventoryService {

    private final InventoryRepository inventoryRepository;
    private final com.rivulis.costoptimizer.repository.UserRepository userRepository;

    @Transactional(readOnly = true)
    public List<InventoryResponse> getAllItems() {
        User user = getCurrentUser();
        return inventoryRepository.findByUser(user).stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<InventoryResponse> getItemsByCategory(InventoryCategory category) {
        User user = getCurrentUser();
        return inventoryRepository.findByUserAndCategory(user, category).stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public InventoryResponse getItemById(Long id) {
        User user = getCurrentUser();
        InventoryItem item = inventoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Article", "id", id));

        if (!item.getUser().getId().equals(user.getId())) {
            throw new AccessDeniedException("Vous n'avez pas accès à cet article");
        }

        return toResponse(item);
    }

    @Transactional
    public InventoryResponse createItem(InventoryRequest request) {
        User user = getCurrentUser();
        InventoryItem item = new InventoryItem();
        item.setName(request.getName());
        item.setCategory(request.getCategory());
        item.setQuantity(request.getQuantity());
        item.setUnit(request.getUnit());
        item.setMinThreshold(request.getMinThreshold());
        item.setUnitPrice(request.getUnitPrice());
        item.setSupplier(request.getSupplier());
        item.setPurchaseDate(request.getPurchaseDate());
        item.setExpiryDate(request.getExpiryDate());
        item.setNotes(request.getNotes());
        item.setUser(user);

        InventoryItem saved = inventoryRepository.save(item);
        return toResponse(saved);
    }

    @Transactional
    public InventoryResponse updateItem(Long id, InventoryRequest request) {
        User user = getCurrentUser();
        InventoryItem item = inventoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Article", "id", id));

        if (!item.getUser().getId().equals(user.getId())) {
            throw new AccessDeniedException("Vous n'avez pas accès à cet article");
        }

        item.setName(request.getName());
        item.setCategory(request.getCategory());
        item.setQuantity(request.getQuantity());
        item.setUnit(request.getUnit());
        item.setMinThreshold(request.getMinThreshold());
        item.setUnitPrice(request.getUnitPrice());
        item.setSupplier(request.getSupplier());
        item.setPurchaseDate(request.getPurchaseDate());
        item.setExpiryDate(request.getExpiryDate());
        item.setNotes(request.getNotes());

        InventoryItem updated = inventoryRepository.save(item);
        return toResponse(updated);
    }

    @Transactional
    public void deleteItem(Long id) {
        User user = getCurrentUser();
        InventoryItem item = inventoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Article", "id", id));

        if (!item.getUser().getId().equals(user.getId())) {
            throw new AccessDeniedException("Vous n'avez pas accès à cet article");
        }

        inventoryRepository.delete(item);
    }

    @Transactional(readOnly = true)
    public List<InventoryResponse> getLowStockItems() {
        User user = getCurrentUser();
        return inventoryRepository.findLowStockItems(user).stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<InventoryResponse> getItemsExpiringSoon() {
        User user = getCurrentUser();
        return inventoryRepository.findItemsExpiringSoon(user, java.time.LocalDate.now().plusDays(30)).stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public Double getTotalInventoryValue() {
        User user = getCurrentUser();
        Double value = inventoryRepository.calculateTotalInventoryValue(user);
        return value != null ? value : 0.0;
    }

    @Transactional
    public void consumeItem(Long itemId, Double quantityToConsume, User userParam) {
        // Note: userParam allows this to be called from other services with a user
        // already loaded
        // But if called from controller, we might want to ignore userParam if it
        // creates confusion.
        // However, CostService calls this. CostService has the User.
        // So we keep userParam here but check logic.

        // Actually, let's keep it simple. If userParam is null, we get it.
        User user = userParam != null ? userParam : getCurrentUser();

        InventoryItem item = inventoryRepository.findById(itemId)
                .orElseThrow(() -> new ResourceNotFoundException("Article", "id", itemId));

        if (!item.getUser().getId().equals(user.getId())) {
            throw new AccessDeniedException("Vous n'avez pas accès à cet article");
        }

        if (item.getQuantity() < quantityToConsume) {
            throw new RuntimeException("Stock insuffisant pour " + item.getName());
        }

        item.setQuantity(item.getQuantity() - quantityToConsume);
        inventoryRepository.save(item);
    }

    private InventoryResponse toResponse(InventoryItem item) {
        InventoryResponse response = new InventoryResponse();
        response.setId(item.getId());
        response.setName(item.getName());
        response.setCategory(item.getCategory());
        response.setQuantity(item.getQuantity());
        response.setUnit(item.getUnit());
        response.setMinThreshold(item.getMinThreshold());
        response.setUnitPrice(item.getUnitPrice());
        response.setSupplier(item.getSupplier());
        response.setPurchaseDate(item.getPurchaseDate());
        response.setExpiryDate(item.getExpiryDate());
        response.setNotes(item.getNotes());
        response.setCreatedAt(item.getCreatedAt());
        response.setUpdatedAt(item.getUpdatedAt());
        response.setIsLowStock(item.isLowStock());
        response.setIsExpired(item.isExpired());
        response.setTotalValue(item.getTotalValue());
        return response;
    }

    private User getCurrentUser() {
        String email = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication()
                .getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur", "email", email));
    }
}
