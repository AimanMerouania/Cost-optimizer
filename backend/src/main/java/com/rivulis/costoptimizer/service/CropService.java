package com.rivulis.costoptimizer.service;

import com.rivulis.costoptimizer.dto.CropRequest;
import com.rivulis.costoptimizer.dto.CropResponse;
import com.rivulis.costoptimizer.dto.PageResponse;
import com.rivulis.costoptimizer.entity.Cost;
import com.rivulis.costoptimizer.entity.Crop;
import com.rivulis.costoptimizer.entity.User;
import com.rivulis.costoptimizer.repository.CostRepository;
import com.rivulis.costoptimizer.repository.CropRepository;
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
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.List;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.core.JsonProcessingException;

@Service
@RequiredArgsConstructor
public class CropService {

    private final CropRepository cropRepository;
    private final CostRepository costRepository;
    private final UserRepository userRepository;
    private final ObjectMapper objectMapper;

    @Transactional
    public CropResponse createCrop(CropRequest request) {
        User user = getCurrentUser();

        Crop crop = new Crop();
        crop.setUser(user);
        crop.setName(request.getName());
        crop.setVariety(request.getVariety());
        crop.setSurfaceArea(request.getSurfaceArea());
        crop.setPlantingDate(request.getPlantingDate());
        crop.setExpectedHarvestDate(request.getExpectedHarvestDate());
        crop.setExpectedYield(request.getExpectedYield());
        crop.setActualYield(request.getActualYield());
        crop.setMarketPricePerKg(request.getMarketPricePerKg());
        crop.setStatus(request.getStatus() != null ? request.getStatus() : Crop.CropStatus.PLANNED);
        crop.setNotes(request.getNotes());
        crop.setPhotoUrl(request.getPhotoUrl());

        if (request.getGpsCoordinates() != null) {
            try {
                crop.setGpsCoordinates(objectMapper.writeValueAsString(request.getGpsCoordinates()));
            } catch (JsonProcessingException e) {
                throw new RuntimeException("Error serializing GPS coordinates", e);
            }
        }

        Crop savedCrop = cropRepository.save(crop);
        return mapToResponse(savedCrop);
    }

    @Transactional(readOnly = true)
    public PageResponse<CropResponse> getAllCrops(String search, Crop.CropStatus status, Pageable pageable) {
        User user = getCurrentUser();
        Page<Crop> cropPage;
        boolean hasSearch = search != null && !search.trim().isEmpty();
        
        if (hasSearch && status != null) {
            cropPage = cropRepository.findByUserIdAndNameContainingIgnoreCaseAndStatus(user.getId(), search.trim(), status, pageable);
        } else if (hasSearch) {
            cropPage = cropRepository.findByUserIdAndNameContainingIgnoreCase(user.getId(), search.trim(), pageable);
        } else if (status != null) {
            cropPage = cropRepository.findByUserIdAndStatus(user.getId(), status, pageable);
        } else {
            cropPage = cropRepository.findByUserId(user.getId(), pageable);
        }
        
        Page<CropResponse> responsePage = cropPage.map(this::mapToResponse);

        return PageResponse.of(responsePage);
    }

    @Transactional(readOnly = true)
    public CropResponse getCropById(Long id) {
        User user = getCurrentUser();
        Crop crop = cropRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Culture", "id", id));

        if (!crop.getUser().getId().equals(user.getId())) {
            throw new AccessDeniedException("Vous n'avez pas accès à cette culture");
        }

        return mapToResponse(crop);
    }

    @Transactional
    public CropResponse updateCrop(Long id, CropRequest request) {
        User user = getCurrentUser();
        Crop crop = cropRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Culture", "id", id));

        if (!crop.getUser().getId().equals(user.getId())) {
            throw new AccessDeniedException("Vous n'avez pas accès à cette culture");
        }

        crop.setName(request.getName());
        crop.setVariety(request.getVariety());
        crop.setSurfaceArea(request.getSurfaceArea());
        crop.setPlantingDate(request.getPlantingDate());
        crop.setExpectedHarvestDate(request.getExpectedHarvestDate());
        crop.setExpectedYield(request.getExpectedYield());
        crop.setActualYield(request.getActualYield());
        crop.setMarketPricePerKg(request.getMarketPricePerKg());
        crop.setStatus(request.getStatus());
        crop.setNotes(request.getNotes());
        crop.setPhotoUrl(request.getPhotoUrl());

        if (request.getGpsCoordinates() != null) {
            try {
                crop.setGpsCoordinates(objectMapper.writeValueAsString(request.getGpsCoordinates()));
            } catch (JsonProcessingException e) {
                throw new RuntimeException("Error serializing GPS coordinates", e);
            }
        }

        Crop updatedCrop = cropRepository.save(crop);
        return mapToResponse(updatedCrop);
    }

    @Transactional
    public void deleteCrop(Long id) {
        User user = getCurrentUser();
        Crop crop = cropRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Culture", "id", id));

        if (!crop.getUser().getId().equals(user.getId())) {
            throw new AccessDeniedException("Vous n'avez pas accès à cette culture");
        }

        cropRepository.delete(crop);
    }

    private CropResponse mapToResponse(Crop crop) {
        CropResponse response = new CropResponse();
        response.setId(crop.getId());
        response.setName(crop.getName());
        response.setVariety(crop.getVariety());
        response.setSurfaceArea(crop.getSurfaceArea());
        response.setPlantingDate(crop.getPlantingDate());
        response.setExpectedHarvestDate(crop.getExpectedHarvestDate());
        response.setExpectedYield(crop.getExpectedYield());
        response.setActualYield(crop.getActualYield());
        response.setMarketPricePerKg(crop.getMarketPricePerKg());
        response.setStatus(crop.getStatus());
        response.setNotes(crop.getNotes());
        response.setPhotoUrl(crop.getPhotoUrl());
        response.setCreatedAt(crop.getCreatedAt());
        response.setUpdatedAt(crop.getUpdatedAt());

        if (crop.getGpsCoordinates() != null && !crop.getGpsCoordinates().isEmpty()) {
            try {
                response.setGpsCoordinates(
                        objectMapper.readValue(crop.getGpsCoordinates(), new TypeReference<List<Double[]>>() {
                        }));
            } catch (JsonProcessingException e) {
                // If it's not valid JSON, maybe it was legacy format or just empty. Log and
                // continue.
                response.setGpsCoordinates(new ArrayList<>());
            }
        }

        // Calculate cost metrics
        BigDecimal totalCost = costRepository.sumByCropId(crop.getId());
        if (totalCost != null) {
            response.setTotalCost(totalCost);

            // Cost per hectare
            if (crop.getSurfaceArea() != null && crop.getSurfaceArea().compareTo(BigDecimal.ZERO) > 0) {
                response.setCostPerHectare(totalCost.divide(crop.getSurfaceArea(), 2, RoundingMode.HALF_UP));
            }

            // Cost per kg
            BigDecimal cropYield = crop.getActualYield() != null ? crop.getActualYield() : crop.getExpectedYield();
            if (cropYield != null && cropYield.compareTo(BigDecimal.ZERO) > 0) {
                response.setCostPerKg(totalCost.divide(cropYield, 2, RoundingMode.HALF_UP));
            }
        }

        // Calculate Labor Cost
        BigDecimal laborCost = costRepository.sumByCropIdAndCategory(crop.getId(), Cost.CostCategory.LABOR);
        response.setTotalLaborCost(laborCost != null ? laborCost : BigDecimal.ZERO);

        return response;
    }

    private User getCurrentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur", "email", email));
    }
}
