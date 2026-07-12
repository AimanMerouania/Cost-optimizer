package com.rivulis.costoptimizer.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Entity
@Table(name = "inventory_items")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class InventoryItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private InventoryCategory category;

    @Column(nullable = false)
    private Double quantity;

    @Column(nullable = false)
    private String unit; // kg, L, unités, etc.

    private Double minThreshold; // Seuil minimum pour alerte stock bas

    private Double unitPrice; // Prix unitaire en MAD

    private String supplier; // Fournisseur

    private LocalDate purchaseDate; // Date d'achat

    private LocalDate expiryDate; // Date d'expiration (pour produits périssables)

    private String notes;

    @ManyToOne
    @JoinColumn(name = "user_id")
    private User user;

    @Column(name = "created_at")
    private LocalDate createdAt;

    @Column(name = "updated_at")
    private LocalDate updatedAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDate.now();
        this.updatedAt = LocalDate.now();
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDate.now();
    }

    // Helper method pour vérifier si le stock est bas
    public boolean isLowStock() {
        return minThreshold != null && quantity <= minThreshold;
    }

    // Helper method pour vérifier si le produit est expiré
    public boolean isExpired() {
        return expiryDate != null && LocalDate.now().isAfter(expiryDate);
    }

    // Helper method pour calculer la valeur totale du stock
    public Double getTotalValue() {
        return unitPrice != null ? quantity * unitPrice : 0.0;
    }
}
