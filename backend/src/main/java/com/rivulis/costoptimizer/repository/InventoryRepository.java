package com.rivulis.costoptimizer.repository;

import com.rivulis.costoptimizer.entity.InventoryCategory;
import com.rivulis.costoptimizer.entity.InventoryItem;
import com.rivulis.costoptimizer.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface InventoryRepository extends JpaRepository<InventoryItem, Long> {

    // Tous les articles d'un utilisateur
    List<InventoryItem> findByUser(User user);

    // Articles par catégorie
    List<InventoryItem> findByUserAndCategory(User user, InventoryCategory category);

    // Articles avec stock bas
    @Query("SELECT i FROM InventoryItem i WHERE i.user = :user AND i.minThreshold IS NOT NULL AND i.quantity <= i.minThreshold")
    List<InventoryItem> findLowStockItems(User user);

    // Articles expirés ou bientôt expirés
    @Query("SELECT i FROM InventoryItem i WHERE i.user = :user AND i.expiryDate IS NOT NULL AND i.expiryDate <= :targetDate")
    List<InventoryItem> findItemsExpiringSoon(User user, java.time.LocalDate targetDate);

    // Calcul valeur totale stock
    @Query("SELECT SUM(i.quantity * i.unitPrice) FROM InventoryItem i WHERE i.user = :user AND i.unitPrice IS NOT NULL")
    Double calculateTotalInventoryValue(User user);
}
