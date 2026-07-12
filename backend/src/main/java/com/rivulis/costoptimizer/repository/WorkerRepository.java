package com.rivulis.costoptimizer.repository;

import com.rivulis.costoptimizer.entity.User;
import com.rivulis.costoptimizer.entity.Worker;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface WorkerRepository extends JpaRepository<Worker, Long> {
    List<Worker> findByUserAndActiveTrue(User user);
    List<Worker> findByUser(User user);
    Optional<Worker> findByIdAndUser(Long id, User user);
}
