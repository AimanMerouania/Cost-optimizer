package com.rivulis.costoptimizer.service;

import com.rivulis.costoptimizer.dto.CostRequest;
import com.rivulis.costoptimizer.dto.CostResponse;
import com.rivulis.costoptimizer.dto.PageResponse;
import com.rivulis.costoptimizer.entity.Cost;
import com.rivulis.costoptimizer.entity.Crop;
import com.rivulis.costoptimizer.entity.User;
import com.rivulis.costoptimizer.repository.CostRepository;
import com.rivulis.costoptimizer.repository.CropRepository;
import com.rivulis.costoptimizer.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.rivulis.costoptimizer.exception.AccessDeniedException;
import com.rivulis.costoptimizer.exception.ResourceNotFoundException;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CostService {

    private final CostRepository costRepository;
    private final CropRepository cropRepository;
    private final UserRepository userRepository;
    private final InventoryService inventoryService;
    private final com.rivulis.costoptimizer.repository.AuditLogRepository auditLogRepository;

    @Transactional
    public CostResponse createCost(CostRequest request) {
        User user = getCurrentUser();

        Crop crop = cropRepository.findById(request.getCropId())
                .orElseThrow(() -> new ResourceNotFoundException("Culture", "id", request.getCropId()));

        if (!crop.getUser().getId().equals(user.getId())) {
            throw new AccessDeniedException("Vous n'avez pas accès à cette culture");
        }

        // Handle Stock Consumption
        if (request.getInventoryItemId() != null && request.getQuantity() != null) {
            inventoryService.consumeItem(request.getInventoryItemId(), request.getQuantity().doubleValue(), user);
        }

        Cost cost = new Cost();
        cost.setCrop(crop);
        cost.setCategory(request.getCategory());
        cost.setDescription(request.getDescription());
        cost.setAmount(request.getAmount());
        cost.setEstimatedAmount(request.getEstimatedAmount());
        cost.setDate(request.getDate());
        cost.setSupplier(request.getSupplier());
        cost.setQuantity(request.getQuantity());
        cost.setUnit(request.getUnit());
        cost.setNotes(request.getNotes());
        cost.setInvoiceUrl(request.getInvoiceUrl());
        if (request.getCostType() != null) {
            cost.setCostType(request.getCostType());
        } else {
            // Default based on category or OPERATIONAL
            if (request.getCategory() == Cost.CostCategory.INFRASTRUCTURE || request.getCategory() == Cost.CostCategory.MACHINERY) {
                cost.setCostType(com.rivulis.costoptimizer.entity.CostType.FIXED);
            } else {
                cost.setCostType(com.rivulis.costoptimizer.entity.CostType.OPERATIONAL);
            }
        }

        cost.setAmortizationYears(request.getAmortizationYears() != null ? request.getAmortizationYears() : 1);

        // Map Labor Fields
        if (request.getCategory() == Cost.CostCategory.LABOR
                || request.getCategory() == Cost.CostCategory.LABOR_ADVANCE) {
            mapLaborFields(cost, request);
            calculateLaborAmount(cost);
        }

        Cost savedCost = costRepository.save(cost);

        // Audit Log
        auditLogRepository.save(com.rivulis.costoptimizer.entity.AuditLog.builder()
                .action("CREATE")
                .entityName("Cost")
                .entityId(savedCost.getId())
                .description("Création d'un coût: " + savedCost.getDescription() + " (" + savedCost.getCategory() + ")")
                .user(user)
                .build());

        return mapToResponse(savedCost);
    }

    @Transactional(readOnly = true)
    public List<CostResponse> getCostsByCategory(Cost.CostCategory category) {
        User user = getCurrentUser();
        return costRepository.findByCropUserIdAndCategory(user.getId(), category)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public PageResponse<CostResponse> getCostsByCropId(Long cropId, Pageable pageable) {
        User user = getCurrentUser();

        Crop crop = cropRepository.findById(cropId)
                .orElseThrow(() -> new ResourceNotFoundException("Culture", "id", cropId));

        if (!crop.getUser().getId().equals(user.getId())) {
            throw new AccessDeniedException("Vous n'avez pas accès à cette culture");
        }

        Page<CostResponse> page = costRepository.findByCropId(cropId, pageable)
                .map(this::mapToResponse);
        return PageResponse.of(page);
    }

    @Transactional(readOnly = true)
    public CostResponse getCostById(Long id) {
        Cost cost = costRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Coût", "id", id));

        User user = getCurrentUser();
        if (!cost.getCrop().getUser().getId().equals(user.getId())) {
            throw new AccessDeniedException("Vous n'avez pas accès à ce coût");
        }

        return mapToResponse(cost);
    }

    @Transactional
    public CostResponse updateCost(Long id, CostRequest request) {
        Cost cost = costRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Coût", "id", id));

        User user = getCurrentUser();
        if (!cost.getCrop().getUser().getId().equals(user.getId())) {
            throw new AccessDeniedException("Vous n'avez pas accès à ce coût");
        }

        cost.setCategory(request.getCategory());
        cost.setDescription(request.getDescription());
        cost.setAmount(request.getAmount());
        cost.setEstimatedAmount(request.getEstimatedAmount());
        cost.setDate(request.getDate());
        cost.setSupplier(request.getSupplier());
        cost.setQuantity(request.getQuantity());
        cost.setUnit(request.getUnit());
        cost.setNotes(request.getNotes());
        cost.setInvoiceUrl(request.getInvoiceUrl());
        if (request.getCostType() != null) {
            cost.setCostType(request.getCostType());
        } else {
            // Default based on category or OPERATIONAL
            if (request.getCategory() == Cost.CostCategory.INFRASTRUCTURE || request.getCategory() == Cost.CostCategory.MACHINERY) {
                cost.setCostType(com.rivulis.costoptimizer.entity.CostType.FIXED);
            } else {
                cost.setCostType(com.rivulis.costoptimizer.entity.CostType.OPERATIONAL);
            }
        }

        // Map Labor Fields
        if (request.getCategory() == Cost.CostCategory.LABOR
                || request.getCategory() == Cost.CostCategory.LABOR_ADVANCE) {
            mapLaborFields(cost, request);
            calculateLaborAmount(cost);
        } else {
            // Clear labor fields if category changed
            cost.setLaborType(null);
        }

        cost.setAmortizationYears(request.getAmortizationYears() != null ? request.getAmortizationYears() : 1);

        Cost updatedCost = costRepository.save(cost);

        // Audit Log
        auditLogRepository.save(com.rivulis.costoptimizer.entity.AuditLog.builder()
                .action("UPDATE")
                .entityName("Cost")
                .entityId(updatedCost.getId())
                .description("Mise à jour d'un coût: " + updatedCost.getDescription())
                .user(user)
                .build());

        return mapToResponse(updatedCost);
    }

    @Transactional
    public void deleteCost(Long id) {
        Cost cost = costRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Coût", "id", id));

        User user = getCurrentUser();
        if (!cost.getCrop().getUser().getId().equals(user.getId())) {
            throw new AccessDeniedException("Vous n'avez pas accès à ce coût");
        }

        // Audit Log before delete
        auditLogRepository.save(com.rivulis.costoptimizer.entity.AuditLog.builder()
                .action("DELETE")
                .entityName("Cost")
                .entityId(cost.getId())
                .description("Suppression d'un coût: " + cost.getDescription())
                .user(user)
                .build());

        costRepository.delete(cost);
    }

    private void mapLaborFields(Cost cost, CostRequest request) {
        cost.setLaborType(request.getLaborType());
        cost.setDailyWage(request.getDailyWage());
        cost.setDaysWorked(request.getDaysWorked());
        cost.setNumberOfPeople(request.getNumberOfPeople());
        cost.setMonthlySalary(request.getMonthlySalary());
        cost.setDurationInMonths(request.getDurationInMonths());
        cost.setSocialChargesRate(request.getSocialChargesRate());
        cost.setBenefits(request.getBenefits());
        cost.setContractAmount(request.getContractAmount());
        cost.setPaymentMode(request.getPaymentMode());
        cost.setIsCnss(request.getIsCnss());
        cost.setIsDeclared(request.getIsDeclared());
        cost.setLaborTask(request.getLaborTask());
    }

    private void calculateLaborAmount(Cost cost) {
        if (cost.getLaborType() == null)
            return;

        BigDecimal calculatedAmount = cost.getAmount();

        switch (cost.getLaborType()) {
            case SEASONAL:
                if (cost.getDailyWage() != null && cost.getDaysWorked() != null) {
                    BigDecimal people = cost.getNumberOfPeople() != null ? BigDecimal.valueOf(cost.getNumberOfPeople())
                            : BigDecimal.ONE;
                    calculatedAmount = cost.getDailyWage().multiply(cost.getDaysWorked()).multiply(people);
                }
                break;
            case CDD:
                if (cost.getMonthlySalary() != null && cost.getDurationInMonths() != null) {
                    BigDecimal base = cost.getMonthlySalary().multiply(cost.getDurationInMonths());
                    BigDecimal charges = cost.getSocialChargesRate() != null ? cost.getSocialChargesRate()
                            : BigDecimal.ZERO;
                    // Assuming 'charges' is total amount as per user request (or we could interpret
                    // as rate)
                    // User said: "salaire_mensuel x durée + charges".
                    calculatedAmount = base.add(charges);
                }
                break;
            case CDI:
                if (cost.getMonthlySalary() != null && cost.getDurationInMonths() != null) {
                    // (salaire + charges + avantages) x nombre_de_mois
                    BigDecimal salary = cost.getMonthlySalary();
                    BigDecimal charges = cost.getSocialChargesRate() != null ? cost.getSocialChargesRate()
                            : BigDecimal.ZERO;
                    BigDecimal benefits = cost.getBenefits() != null ? cost.getBenefits() : BigDecimal.ZERO;
                    BigDecimal monthlyTotal = salary.add(charges).add(benefits);
                    calculatedAmount = monthlyTotal.multiply(cost.getDurationInMonths()); // using durationInMonths as
                                                                                          // "number of months" worked
                                                                                          // for this cost entry
                }
                break;
            case CONTRACTOR:
                if (cost.getContractAmount() != null) {
                    calculatedAmount = cost.getContractAmount();
                }
                break;
            case FAMILY:
                // For FAMILY, we trust the input amount as estimated value
                break;
        }

        // Only override if calculated amount is positive and not null
        if (calculatedAmount != null && calculatedAmount.compareTo(BigDecimal.ZERO) > 0) {
            cost.setAmount(calculatedAmount);
        }
    }

    private CostResponse mapToResponse(Cost cost) {
        CostResponse response = new CostResponse();
        response.setId(cost.getId());
        response.setCropId(cost.getCrop().getId());
        response.setCropName(cost.getCrop().getName());
        response.setCategory(cost.getCategory());
        response.setCostType(cost.getCostType());
        response.setDescription(cost.getDescription());
        response.setAmount(cost.getAmount());
        response.setEstimatedAmount(cost.getEstimatedAmount());
        response.setDate(cost.getDate());
        response.setSupplier(cost.getSupplier());
        response.setQuantity(cost.getQuantity());
        response.setUnit(cost.getUnit());
        response.setNotes(cost.getNotes());
        response.setInvoiceUrl(cost.getInvoiceUrl());
        response.setCreatedAt(cost.getCreatedAt());
        response.setUpdatedAt(cost.getUpdatedAt());

        // Labor Fields
        response.setLaborType(cost.getLaborType());
        response.setDailyWage(cost.getDailyWage());
        response.setDaysWorked(cost.getDaysWorked());
        response.setNumberOfPeople(cost.getNumberOfPeople());
        response.setMonthlySalary(cost.getMonthlySalary());
        response.setDurationInMonths(cost.getDurationInMonths());
        response.setSocialChargesRate(cost.getSocialChargesRate());
        response.setBenefits(cost.getBenefits());
        response.setContractAmount(cost.getContractAmount());
        response.setPaymentMode(cost.getPaymentMode());
        response.setIsCnss(cost.getIsCnss());
        response.setIsDeclared(cost.getIsDeclared());
        response.setLaborTask(cost.getLaborTask());
        response.setAmortizationYears(cost.getAmortizationYears());

        return response;
    }

    private User getCurrentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur", "email", email));
    }
}
