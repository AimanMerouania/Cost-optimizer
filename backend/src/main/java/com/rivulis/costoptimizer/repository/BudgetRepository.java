package com.rivulis.costoptimizer.repository;

import com.rivulis.costoptimizer.entity.Budget;
import com.rivulis.costoptimizer.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface BudgetRepository extends JpaRepository<Budget, Long> {
    List<Budget> findByUserOrderByYearDescMonthDesc(User user);
    List<Budget> findByUserAndYear(User user, Integer year);
    Optional<Budget> findByIdAndUser(Long id, User user);
}
