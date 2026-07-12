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
@Table(name = "crops")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Crop {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(nullable = false)
    private String name; // e.g., "Blé", "Maïs", "Tomates"

    @Column(nullable = false)
    private String variety; // e.g., "Blé dur", "Maïs grain"

    @Column(nullable = false)
    private BigDecimal surfaceArea; // in hectares

    private LocalDate plantingDate;

    private LocalDate expectedHarvestDate;

    private BigDecimal expectedYield; // in kg or tons

    private BigDecimal actualYield; // in kg or tons

    private BigDecimal marketPricePerKg; // expected sale price per kg/ton

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private CropStatus status = CropStatus.PLANNED;

    @Column(length = 1000)
    private String notes;

    private String photoUrl;

    @Column(columnDefinition = "TEXT")
    private String gpsCoordinates;

    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(nullable = false)
    private LocalDateTime updatedAt;

    public enum CropStatus {
        PLANNED,
        PLANTED,
        GROWING,
        HARVESTED,
        ARCHIVED
    }
}
