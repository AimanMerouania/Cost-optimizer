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
@Table(name = "costs")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Cost {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "crop_id", nullable = false)
    private Crop crop;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private CostCategory category;

    @Enumerated(EnumType.STRING)
    @Column(name = "cost_type", columnDefinition = "varchar(255) default 'OPERATIONAL'")
    private CostType costType = CostType.OPERATIONAL;

    @Column(nullable = false)
    private String description;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal amount; // in local currency (Actual)

    @Column(precision = 10, scale = 2)
    private BigDecimal estimatedAmount; // Predicted cost

    @Column(nullable = false)
    private LocalDate date;

    private String supplier;

    private BigDecimal quantity;

    private String unit; // e.g., "kg", "L", "hours"

    // --- Labor Specific Fields ---
    @Enumerated(EnumType.STRING)
    private LaborType laborType;

    private BigDecimal dailyWage; // For SEASONAL
    private BigDecimal daysWorked; // For SEASONAL
    private Integer numberOfPeople; // For SEASONAL, FAMILY

    private BigDecimal monthlySalary; // For CDD, CDI
    private BigDecimal durationInMonths; // For CDD
    private BigDecimal socialChargesRate; // For CDD, CDI (percentage or amount)
    private BigDecimal benefits; // For CDI (advantages like housing)

    private BigDecimal contractAmount; // For CONTRACTOR

    private String paymentMode; // "FLAT", "DAILY" for CONTRACTOR

    private Boolean isCnss;
    private Boolean isDeclared;

    private String laborTask; // Plantation, Irrigation, etc.

    @Column(length = 1000)
    private String notes;

    private String invoiceUrl;

    @Column(name = "amortization_years")
    private Integer amortizationYears = 1;

    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(nullable = false)
    private LocalDateTime updatedAt;

    public enum CostCategory {
        LABOR, // Main d'œuvre
        LABOR_ADVANCE, // Avance sur salaire
        SEEDS, // Semences
        FERTILIZER, // Engrais
        PESTICIDES, // Produits phytosanitaires
        IRRIGATION, // Irrigation (eau, maintenance)
        ENERGY, // Énergie (carburant, électricité)
        EQUIPMENT, // Équipement
        INFRASTRUCTURE, // Infrastructures (Goutte-à-goutte, Piste...)
        MACHINERY, // Machinerie (Tracteur, Pompe...)
        TREATMENT, // Traitements
        OTHER // Autres
    }
}
