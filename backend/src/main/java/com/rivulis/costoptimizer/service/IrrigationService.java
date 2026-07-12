package com.rivulis.costoptimizer.service;

import com.rivulis.costoptimizer.dto.IrrigationRequest;
import com.rivulis.costoptimizer.dto.IrrigationResponse;
import com.rivulis.costoptimizer.entity.Crop;
import com.rivulis.costoptimizer.entity.Irrigation;
import com.rivulis.costoptimizer.entity.User;
import com.rivulis.costoptimizer.repository.CropRepository;
import com.rivulis.costoptimizer.repository.IrrigationRepository;
import com.rivulis.costoptimizer.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import com.rivulis.costoptimizer.exception.AccessDeniedException;
import com.rivulis.costoptimizer.exception.ResourceNotFoundException;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class IrrigationService {

    private final IrrigationRepository irrigationRepository;
    private final CropRepository cropRepository;
    private final UserRepository userRepository;

    @Transactional
    public IrrigationResponse createIrrigation(IrrigationRequest request) {
        User user = getCurrentUser();
        Crop crop = cropRepository.findById(request.getCropId())
                .orElseThrow(() -> new ResourceNotFoundException("Culture", "id", request.getCropId()));

        if (!crop.getUser().getId().equals(user.getId())) {
            throw new AccessDeniedException("Vous n'avez pas accès à cette culture");
        }

        Irrigation irrigation = new Irrigation();
        irrigation.setCrop(crop);
        irrigation.setUser(user);
        irrigation.setDate(request.getDate());
        irrigation.setWaterVolume(request.getWaterVolume());
        irrigation.setDurationMinutes(request.getDurationMinutes());
        irrigation.setEnergyCost(request.getEnergyCost());
        irrigation.setOperatorName(request.getOperatorName());
        irrigation.setNotes(request.getNotes());

        return mapToResponse(irrigationRepository.save(irrigation));
    }

    @Transactional(readOnly = true)
    public List<IrrigationResponse> getAllIrrigations() {
        User user = getCurrentUser();
        return irrigationRepository.findByUserId(user.getId()).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public IrrigationResponse updateIrrigation(Long id, IrrigationRequest request) {
        User user = getCurrentUser();
        Irrigation irrigation = irrigationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Irrigation", "id", id));

        if (!irrigation.getUser().getId().equals(user.getId())) {
            throw new AccessDeniedException("Vous n'avez pas accès à cette irrigation");
        }

        if (request.getCropId() != null) {
            Crop crop = cropRepository.findById(request.getCropId())
                    .orElseThrow(() -> new ResourceNotFoundException("Culture", "id", request.getCropId()));
            if (!crop.getUser().getId().equals(user.getId())) {
                throw new AccessDeniedException("Vous n'avez pas accès à cette culture");
            }
            irrigation.setCrop(crop);
        }

        irrigation.setDate(request.getDate());
        irrigation.setWaterVolume(request.getWaterVolume());
        irrigation.setDurationMinutes(request.getDurationMinutes());
        irrigation.setEnergyCost(request.getEnergyCost());
        irrigation.setOperatorName(request.getOperatorName());
        irrigation.setNotes(request.getNotes());

        return mapToResponse(irrigationRepository.save(irrigation));
    }

    @Transactional
    public void deleteIrrigation(Long id) {
        User user = getCurrentUser();
        Irrigation irrigation = irrigationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Irrigation", "id", id));

        if (!irrigation.getUser().getId().equals(user.getId())) {
            throw new AccessDeniedException("Vous n'avez pas accès à cette irrigation");
        }

        irrigationRepository.delete(irrigation);
    }

    private User getCurrentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur", "email", email));
    }

    private IrrigationResponse mapToResponse(Irrigation irrigation) {
        IrrigationResponse response = new IrrigationResponse();
        response.setId(irrigation.getId());
        response.setCropId(irrigation.getCrop().getId());
        response.setCropName(irrigation.getCrop().getName());
        response.setDate(irrigation.getDate());
        response.setWaterVolume(irrigation.getWaterVolume());
        response.setDurationMinutes(irrigation.getDurationMinutes());
        response.setEnergyCost(irrigation.getEnergyCost());
        response.setOperatorName(irrigation.getOperatorName());
        response.setNotes(irrigation.getNotes());
        return response;
    }
}
