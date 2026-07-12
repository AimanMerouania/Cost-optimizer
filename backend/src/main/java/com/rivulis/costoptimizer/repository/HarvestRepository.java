package com.rivulis.costoptimizer.repository;

import com.rivulis.costoptimizer.entity.Harvest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;

@Repository
public interface HarvestRepository extends JpaRepository<Harvest, Long> {

    List<Harvest> findByCropId(Long cropId);

    Page<Harvest> findByCropId(Long cropId, Pageable pageable);

    @Query("SELECT SUM(h.revenue) FROM Harvest h WHERE h.crop.id = :cropId")
    BigDecimal sumRevenueByCropId(Long cropId);

    @Query("SELECT SUM(h.revenue) FROM Harvest h WHERE h.crop.user.id = :userId")
    BigDecimal sumRevenueByUserId(Long userId);

    @Query("SELECT SUM(h.quantity) FROM Harvest h WHERE h.crop.id = :cropId")
    BigDecimal sumQuantityByCropId(Long cropId);
}
