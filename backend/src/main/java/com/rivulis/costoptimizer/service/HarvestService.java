package com.rivulis.costoptimizer.service;

import com.rivulis.costoptimizer.dto.HarvestRequest;
import com.rivulis.costoptimizer.dto.HarvestResponse;
import com.rivulis.costoptimizer.dto.PageResponse;
import com.rivulis.costoptimizer.entity.Crop;
import com.rivulis.costoptimizer.entity.Harvest;
import com.rivulis.costoptimizer.entity.User;
import com.rivulis.costoptimizer.repository.CropRepository;
import com.rivulis.costoptimizer.repository.HarvestRepository;
import com.rivulis.costoptimizer.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import com.rivulis.costoptimizer.exception.AccessDeniedException;
import com.rivulis.costoptimizer.exception.ResourceNotFoundException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class HarvestService {

    private final HarvestRepository harvestRepository;
    private final CropRepository cropRepository;
    private final UserRepository userRepository;

    @Transactional
    public HarvestResponse createHarvest(HarvestRequest request) {
        User user = getCurrentUser();
        Crop crop = cropRepository.findById(request.getCropId())
                .orElseThrow(() -> new ResourceNotFoundException("Culture", "id", request.getCropId()));

        if (!crop.getUser().getId().equals(user.getId())) {
            throw new AccessDeniedException("Vous n'avez pas accès à cette culture");
        }

        Harvest harvest = new Harvest();
        harvest.setCrop(crop);
        harvest.setDate(request.getDate());
        harvest.setQuantity(request.getQuantity());
        harvest.setUnit(request.getUnit());
        harvest.setUnitPrice(request.getUnitPrice());
        harvest.setCustomer(request.getCustomer());
        harvest.setQualityGrade(request.getQualityGrade());
        harvest.setNotes(request.getNotes());

        harvest.calculateRevenue();

        Harvest saved = harvestRepository.save(harvest);
        return mapToResponse(saved);
    }

    @Transactional(readOnly = true)
    public PageResponse<HarvestResponse> getHarvestsByCropId(Long cropId, Pageable pageable) {
        User user = getCurrentUser();
        Crop crop = cropRepository.findById(cropId)
                .orElseThrow(() -> new ResourceNotFoundException("Culture", "id", cropId));

        if (!crop.getUser().getId().equals(user.getId())) {
            throw new AccessDeniedException("Vous n'avez pas accès à cette culture");
        }

        Page<HarvestResponse> page = harvestRepository.findByCropId(cropId, pageable)
                .map(this::mapToResponse);
        return PageResponse.of(page);
    }

    @Transactional
    public void deleteHarvest(Long id) {
        User user = getCurrentUser();
        Harvest harvest = harvestRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Récolte", "id", id));

        if (!harvest.getCrop().getUser().getId().equals(user.getId())) {
            throw new AccessDeniedException("Vous n'avez pas accès à cette récolte");
        }

        harvestRepository.delete(harvest);
    }

    @Transactional(readOnly = true)
    public BigDecimal getTotalRevenueByCrop(Long cropId) {
        User user = getCurrentUser();
        Crop crop = cropRepository.findById(cropId)
                .orElseThrow(() -> new ResourceNotFoundException("Culture", "id", cropId));

        if (!crop.getUser().getId().equals(user.getId())) {
            throw new AccessDeniedException("Vous n'avez pas accès à cette culture");
        }

        BigDecimal revenue = harvestRepository.sumRevenueByCropId(cropId);
        return revenue != null ? revenue : BigDecimal.ZERO;
    }

    private HarvestResponse mapToResponse(Harvest harvest) {
        HarvestResponse res = new HarvestResponse();
        res.setId(harvest.getId());
        res.setCropId(harvest.getCrop().getId());
        res.setCropName(harvest.getCrop().getName());
        res.setDate(harvest.getDate());
        res.setQuantity(harvest.getQuantity());
        res.setUnit(harvest.getUnit());
        res.setUnitPrice(harvest.getUnitPrice());
        res.setRevenue(harvest.getRevenue());
        res.setCustomer(harvest.getCustomer());
        res.setQualityGrade(harvest.getQualityGrade());
        res.setNotes(harvest.getNotes());
        res.setCreatedAt(harvest.getCreatedAt());
        res.setUpdatedAt(harvest.getUpdatedAt());
        return res;
    }

    private User getCurrentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur", "email", email));
    }
}
