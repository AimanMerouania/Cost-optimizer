package com.rivulis.costoptimizer.service;

import com.rivulis.costoptimizer.entity.AuditLog;
import com.rivulis.costoptimizer.entity.User;
import com.rivulis.costoptimizer.repository.AuditLogRepository;
import com.rivulis.costoptimizer.repository.UserRepository;
import com.rivulis.costoptimizer.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class AuditLogService {

    private final AuditLogRepository auditLogRepository;
    private final UserRepository userRepository;

    @Transactional
    public void log(String action, String entity, Long entityId, String description) {
        User user = getCurrentUser();
        AuditLog log = AuditLog.builder()
                .action(action)
                .entityName(entity)
                .entityId(entityId)
                .description(description)
                .user(user)
                .build();
        auditLogRepository.save(log);
    }

    @Transactional(readOnly = true)
    public List<AuditLog> getAllLogs() {
        return auditLogRepository.findAllByOrderByTimestampDesc();
    }

    private User getCurrentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur", "email", email));
    }
}
