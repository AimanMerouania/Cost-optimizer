package com.rivulis.costoptimizer.service;

import com.rivulis.costoptimizer.dto.BudgetRequest;
import com.rivulis.costoptimizer.dto.BudgetResponse;
import com.rivulis.costoptimizer.entity.Budget;
import com.rivulis.costoptimizer.entity.User;
import com.rivulis.costoptimizer.exception.ResourceNotFoundException;
import com.rivulis.costoptimizer.repository.BudgetRepository;
import com.rivulis.costoptimizer.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class BudgetService {

    private final BudgetRepository budgetRepository;
    private final UserRepository userRepository;

    @Transactional
    public BudgetResponse createBudget(BudgetRequest request) {
        User user = getCurrentUser();
        
        Budget budget = new Budget();
        budget.setUser(user);
        budget.setYear(request.getYear());
        budget.setMonth(request.getMonth());
        budget.setCategory(request.getCategory());
        budget.setAmount(request.getAmount());
        
        Budget saved = budgetRepository.save(budget);
        return mapToResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<BudgetResponse> getAllBudgets() {
        User user = getCurrentUser();
        return budgetRepository.findByUserOrderByYearDescMonthDesc(user)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<BudgetResponse> getBudgetsByYear(Integer year) {
        User user = getCurrentUser();
        return budgetRepository.findByUserAndYear(user, year)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public BudgetResponse updateBudget(Long id, BudgetRequest request) {
        User user = getCurrentUser();
        Budget budget = budgetRepository.findByIdAndUser(id, user)
                .orElseThrow(() -> new ResourceNotFoundException("Budget", "id", id));
                
        budget.setYear(request.getYear());
        budget.setMonth(request.getMonth());
        budget.setCategory(request.getCategory());
        budget.setAmount(request.getAmount());
        
        Budget updated = budgetRepository.save(budget);
        return mapToResponse(updated);
    }

    @Transactional
    public void deleteBudget(Long id) {
        User user = getCurrentUser();
        Budget budget = budgetRepository.findByIdAndUser(id, user)
                .orElseThrow(() -> new ResourceNotFoundException("Budget", "id", id));
        budgetRepository.delete(budget);
    }

    private BudgetResponse mapToResponse(Budget budget) {
        BudgetResponse res = new BudgetResponse();
        res.setId(budget.getId());
        res.setYear(budget.getYear());
        res.setMonth(budget.getMonth());
        res.setCategory(budget.getCategory());
        res.setAmount(budget.getAmount());
        res.setCreatedAt(budget.getCreatedAt());
        res.setUpdatedAt(budget.getUpdatedAt());
        return res;
    }

    private User getCurrentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur", "email", email));
    }
}
