package com.rivulis.costoptimizer.repository;

import com.rivulis.costoptimizer.entity.Cost;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Repository
public interface CostRepository extends JpaRepository<Cost, Long> {

    List<Cost> findByCropId(Long cropId);

    Page<Cost> findByCropId(Long cropId, Pageable pageable);

    List<Cost> findByCropIdAndCategory(Long cropId, Cost.CostCategory category);

    @Query("SELECT SUM(c.amount) FROM Cost c WHERE c.crop.id = :cropId")
    BigDecimal sumByCropId(Long cropId);

    @Query("SELECT SUM(c.amount) FROM Cost c WHERE c.crop.id = :cropId AND c.category = :category")
    BigDecimal sumByCropIdAndCategory(Long cropId, Cost.CostCategory category);

    @Query("SELECT c FROM Cost c WHERE c.crop.user.id = :userId AND c.category = :category")
    List<Cost> findByCropUserIdAndCategory(Long userId, Cost.CostCategory category);

    // --- Statistics ---

    @Query("SELECT SUM(c.amount) FROM Cost c WHERE c.crop.user.id = :userId")
    BigDecimal sumByUserId(Long userId);

    @Query("SELECT SUM(c.amount) FROM Cost c WHERE c.crop.user.id = :userId AND c.date BETWEEN :start AND :end")
    BigDecimal sumByUserIdAndPeriod(@Param("userId") Long userId, @Param("start") LocalDate start, @Param("end") LocalDate end);

    @Query("SELECT SUM(c.amount) FROM Cost c WHERE c.crop.user.id = :userId AND (c.costType = 'OPERATIONAL' OR c.costType IS NULL)")
    BigDecimal sumOpexByUserId(@Param("userId") Long userId);

    @Query("SELECT SUM(c.amount) FROM Cost c WHERE c.crop.user.id = :userId AND c.costType = 'FIXED'")
    BigDecimal sumCapexByUserId(@Param("userId") Long userId);

    @Query("SELECT SUM(c.amount / COALESCE(c.amortizationYears, 1)) FROM Cost c WHERE c.crop.user.id = :userId AND c.costType = 'FIXED'")
    BigDecimal sumAmortizedCapexByUserId(@Param("userId") Long userId);

    @Query("SELECT SUM(c.amount) FROM Cost c WHERE c.crop.user.id = :userId AND c.category IN (com.rivulis.costoptimizer.entity.Cost$CostCategory.LABOR, com.rivulis.costoptimizer.entity.Cost$CostCategory.LABOR_ADVANCE)")
    BigDecimal sumLaborCostsByUserId(@Param("userId") Long userId);

    @Query(value = "SELECT TO_CHAR(c.date, 'YYYY-MM-01') as month, SUM(c.amount) as cost " +
            "FROM costs c " +
            "JOIN crops cr ON c.crop_id = cr.id " +
            "WHERE cr.user_id = :userId " +
            "GROUP BY TO_CHAR(c.date, 'YYYY-MM-01') " +
            "ORDER BY month ASC", nativeQuery = true)
    List<Object[]> findMonthlyTrends(Long userId);

    @Query("SELECT c.category, SUM(c.amount) FROM Cost c WHERE c.crop.user.id = :userId GROUP BY c.category")
    List<Object[]> findCategoryDistribution(Long userId);

    // Pour compter les cultures actives de l'utilisateur (utile pour le summary
    // dashboard)
    // Mais c'est le CropRepository qui s'en charge.
}
