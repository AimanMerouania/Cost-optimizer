package com.rivulis.costoptimizer.service;

import com.rivulis.costoptimizer.entity.Cost;
import com.rivulis.costoptimizer.entity.Crop;
import com.rivulis.costoptimizer.entity.User;
import com.rivulis.costoptimizer.repository.CostRepository;
import com.rivulis.costoptimizer.repository.CropRepository;
import com.rivulis.costoptimizer.repository.HarvestRepository;
import com.rivulis.costoptimizer.repository.UserRepository;
import com.rivulis.costoptimizer.repository.BudgetRepository;
import com.rivulis.costoptimizer.entity.Budget;
import lombok.RequiredArgsConstructor;
import com.rivulis.costoptimizer.exception.ResourceNotFoundException;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class StatisticsService {

    private final CostRepository costRepository;
    private final CropRepository cropRepository;
    private final HarvestRepository harvestRepository;
    private final UserRepository userRepository;
    private final BudgetRepository budgetRepository;

    @Transactional(readOnly = true)
    public Map<String, Object> getSummary() {
        User user = getCurrentUser();
        Long userId = user.getId();

        BigDecimal totalSpent = costRepository.sumByUserId(userId);
        if (totalSpent == null) totalSpent = BigDecimal.ZERO;

        BigDecimal totalOpex = costRepository.sumOpexByUserId(userId);
        if (totalOpex == null) totalOpex = BigDecimal.ZERO;

        BigDecimal totalCapex = costRepository.sumCapexByUserId(userId);
        if (totalCapex == null) totalCapex = BigDecimal.ZERO;

        BigDecimal totalRevenue = harvestRepository.sumRevenueByUserId(userId);
        if (totalRevenue == null) totalRevenue = BigDecimal.ZERO;

        long activeCropsCount = cropRepository.countByUserIdAndStatus(userId, Crop.CropStatus.GROWING)
                + cropRepository.countByUserIdAndStatus(userId, Crop.CropStatus.PLANTED);

        // Budget Utilization — dépenses de l'année comparées au module de budget, sinon au budget annuel du profil
        double budgetUtil = 0.0;
        int currentYear = java.time.LocalDate.now().getYear();
        List<Budget> budgets = budgetRepository.findByUserAndYear(user, currentYear);
        
        Double totalBudgetForYear = 0.0;
        if (budgets != null && !budgets.isEmpty()) {
            totalBudgetForYear = budgets.stream().mapToDouble(Budget::getAmount).sum();
        } else {
            totalBudgetForYear = user.getAnnualBudget();
        }

        BigDecimal spentThisYear = costRepository.sumByUserIdAndPeriod(userId,
                java.time.LocalDate.of(currentYear, 1, 1), java.time.LocalDate.of(currentYear, 12, 31));
        if (spentThisYear == null) spentThisYear = BigDecimal.ZERO;

        if (totalBudgetForYear != null && totalBudgetForYear > 0) {
            budgetUtil = spentThisYear.doubleValue() / totalBudgetForYear * 100.0;
            // Plafonner à 200% pour éviter des valeurs aberrantes en affichage
            budgetUtil = Math.min(budgetUtil, 200.0);
        }

        // Gross Profit (Bénéfice)
        BigDecimal totalLaborCost = costRepository.sumLaborCostsByUserId(userId);
        if (totalLaborCost == null) totalLaborCost = BigDecimal.ZERO;
        
        BigDecimal totalAmortizedCapex = costRepository.sumAmortizedCapexByUserId(userId);
        if (totalAmortizedCapex == null) totalAmortizedCapex = BigDecimal.ZERO;

        // Le bénéfice brut prend en compte les revenus, moins les charges opérationnelles, moins une annuité du CAPEX (CAPEX amorti)
        BigDecimal grossProfit = totalRevenue.subtract(totalOpex).subtract(totalAmortizedCapex);

        // Le ROI est calculé avec le bénéfice prenant en compte l'amortissement
        BigDecimal calculatedRoi = BigDecimal.ZERO;
        BigDecimal opexPlusAmortizedCapex = totalOpex.add(totalAmortizedCapex);
        if (opexPlusAmortizedCapex.compareTo(BigDecimal.ZERO) > 0) {
            calculatedRoi = grossProfit.divide(opexPlusAmortizedCapex, 4, RoundingMode.HALF_UP)
                             .multiply(new BigDecimal(100));
        }

        Map<String, Object> summary = new HashMap<>();
        summary.put("totalSpent", totalSpent);
        summary.put("totalOpex", totalOpex);
        summary.put("totalCapex", totalCapex);
        summary.put("totalRevenue", totalRevenue);
        summary.put("grossProfit", grossProfit);
        summary.put("activeCropsCount", activeCropsCount);
        summary.put("spentThisYear", spentThisYear);
        summary.put("annualBudget", totalBudgetForYear); // null si aucun budget n'est renseigné
        summary.put("budgetUtilization", budgetUtil);
        summary.put("roiEstimate", calculatedRoi.setScale(1, RoundingMode.HALF_UP));

        return summary;
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> getMonthlyTrends() {
        User user = getCurrentUser();
        List<Object[]> results = costRepository.findMonthlyTrends(user.getId());

        List<Map<String, Object>> trends = new ArrayList<>();
        for (Object[] row : results) {
            Map<String, Object> item = new HashMap<>();
            item.put("month", row[0]); // Date string
            item.put("cost", row[1]); // BigDecimal
            trends.add(item);
        }
        return trends;
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> getCategoryDistribution() {
        User user = getCurrentUser();
        List<Object[]> results = costRepository.findCategoryDistribution(user.getId());

        List<Map<String, Object>> distribution = new ArrayList<>();

        for (Object[] row : results) {
            Map<String, Object> item = new HashMap<>();
            item.put("category", row[0]);
            item.put("amount", row[1]);
            distribution.add(item);
        }

        return distribution;
    }

    private User getCurrentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur", "email", email));
    }
}
