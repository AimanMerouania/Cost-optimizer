package com.rivulis.costoptimizer.repository;

import com.rivulis.costoptimizer.entity.Irrigation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface IrrigationRepository extends JpaRepository<Irrigation, Long> {
    List<Irrigation> findByUserId(Long userId);

    List<Irrigation> findByCropId(Long cropId);

    @Query("SELECT SUM(i.waterVolume) FROM Irrigation i WHERE i.crop.id = :cropId")
    Double sumWaterVolumeByCropId(Long cropId);

    @Query("SELECT SUM(i.energyCost) FROM Irrigation i WHERE i.crop.id = :cropId")
    java.math.BigDecimal sumEnergyCostByCropId(Long cropId);
}
