package com.rivulis.costoptimizer.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "harvests")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Harvest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "crop_id", nullable = false)
    private Crop crop;

    @Column(nullable = false)
    private LocalDate date;

    @Column(nullable = false)
    private BigDecimal quantity; // Quantité récoltée (ex: en kg)

    @Column(nullable = false)
    private String unit; // ex: "KG", "TONS", "CRATES"

    private BigDecimal unitPrice; // Prix de vente par unité (ex: DH/kg)

    private BigDecimal revenue; // Revenu total (calculé : quantity * unitPrice)

    private String customer; // Client / Acheteur (ex: "Marjane", "Souk local")

    private String qualityGrade; // Qualité (ex: "A", "B", "Déchet")

    @Column(length = 1000)
    private String notes;

    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(nullable = false)
    private LocalDateTime updatedAt;

    @PrePersist
    @PreUpdate
    public void calculateRevenue() {
        if (quantity != null && unitPrice != null) {
            this.revenue = quantity.multiply(unitPrice);
        } else if (revenue == null) {
            this.revenue = BigDecimal.ZERO;
        }
    }
}
