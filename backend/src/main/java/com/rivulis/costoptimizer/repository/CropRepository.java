package com.rivulis.costoptimizer.repository;

import com.rivulis.costoptimizer.entity.Crop;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CropRepository extends JpaRepository<Crop, Long> {
    List<Crop> findByUserId(Long userId);

    List<Crop> findByUserIdAndStatus(Long userId, Crop.CropStatus status);

    Page<Crop> findByUserIdAndNameContainingIgnoreCaseAndStatus(Long userId, String name, Crop.CropStatus status, Pageable pageable);

    Page<Crop> findByUserIdAndNameContainingIgnoreCase(Long userId, String name, Pageable pageable);

    Page<Crop> findByUserIdAndStatus(Long userId, Crop.CropStatus status, Pageable pageable);

    Page<Crop> findByUserId(Long userId, Pageable pageable);

    long countByUserId(Long userId);

    long countByUserIdAndStatus(Long userId, Crop.CropStatus status);
}
