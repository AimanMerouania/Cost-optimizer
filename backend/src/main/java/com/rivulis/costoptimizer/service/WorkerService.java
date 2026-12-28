package com.rivulis.costoptimizer.service;

import com.rivulis.costoptimizer.entity.User;
import com.rivulis.costoptimizer.entity.Worker;
import com.rivulis.costoptimizer.exception.AccessDeniedException;
import com.rivulis.costoptimizer.exception.ResourceNotFoundException;
import com.rivulis.costoptimizer.repository.UserRepository;
import com.rivulis.costoptimizer.repository.WorkerRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class WorkerService {

    private final WorkerRepository workerRepository;
    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public List<Worker> getAllWorkers() {
        User user = getCurrentUser();
        return workerRepository.findByUserAndActiveTrue(user);
    }

    @Transactional
    public Worker createWorker(Worker worker) {
        User user = getCurrentUser();
        // Un identifiant envoyé par le client ferait remplacer une fiche existante, même celle d'un autre compte.
        worker.setId(null);
        worker.setUser(user);
        worker.setActive(true);
        return workerRepository.save(worker);
    }

    @Transactional
    public Worker updateWorker(Long id, Worker workerDetails) {
        User user = getCurrentUser();
        Worker worker = workerRepository.findByIdAndUser(id, user)
                .orElseThrow(() -> new ResourceNotFoundException("Ouvrier", "id", id));

        worker.setName(workerDetails.getName());
        worker.setPhone(workerDetails.getPhone());
        worker.setRole(workerDetails.getRole());
        return workerRepository.save(worker);
    }

    @Transactional
    public void deleteWorker(Long id) {
        User user = getCurrentUser();
        Worker worker = workerRepository.findByIdAndUser(id, user)
                .orElseThrow(() -> new ResourceNotFoundException("Ouvrier", "id", id));
        // Soft delete
        worker.setActive(false);
        workerRepository.save(worker);
    }

    private User getCurrentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur", "email", email));
    }
}
