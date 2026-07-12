package com.rivulis.costoptimizer.service;

import com.rivulis.costoptimizer.dto.TaskRequest;
import com.rivulis.costoptimizer.dto.TaskResponse;
import com.rivulis.costoptimizer.entity.Crop;
import com.rivulis.costoptimizer.entity.Task;
import com.rivulis.costoptimizer.entity.User;
import com.rivulis.costoptimizer.exception.AccessDeniedException;
import com.rivulis.costoptimizer.exception.ResourceNotFoundException;
import com.rivulis.costoptimizer.repository.CropRepository;
import com.rivulis.costoptimizer.repository.TaskRepository;
import com.rivulis.costoptimizer.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class TaskService {

    private final TaskRepository taskRepository;
    private final CropRepository cropRepository;
    private final UserRepository userRepository;

    @Transactional
    public TaskResponse createTask(TaskRequest request) {
        User user = getCurrentUser();

        Task task = new Task();
        task.setUser(user);
        
        if (request.getCropId() != null) {
            Crop crop = cropRepository.findById(request.getCropId())
                    .orElseThrow(() -> new ResourceNotFoundException("Culture", "id", request.getCropId()));
            if (!crop.getUser().getId().equals(user.getId())) {
                throw new AccessDeniedException("Vous n'avez pas accès à cette culture");
            }
            task.setCrop(crop);
        }

        task.setTitle(request.getTitle());
        task.setDescription(request.getDescription());
        task.setDueDate(request.getDueDate());
        task.setStatus(request.getStatus());
        task.setCategory(request.getCategory());
        task.setAssignedTo(request.getAssignedTo());

        Task savedTask = taskRepository.save(task);
        return mapToResponse(savedTask);
    }

    @Transactional(readOnly = true)
    public List<TaskResponse> getAllTasks() {
        User user = getCurrentUser();
        return taskRepository.findByUserIdOrderByDueDateAsc(user.getId())
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public TaskResponse updateTask(Long id, TaskRequest request) {
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Tâche", "id", id));
                
        User user = getCurrentUser();
        if (!task.getUser().getId().equals(user.getId())) {
            throw new AccessDeniedException("Vous n'avez pas accès à cette tâche");
        }

        if (request.getCropId() != null) {
            Crop crop = cropRepository.findById(request.getCropId())
                    .orElseThrow(() -> new ResourceNotFoundException("Culture", "id", request.getCropId()));
            if (!crop.getUser().getId().equals(user.getId())) {
                throw new AccessDeniedException("Vous n'avez pas accès à cette culture");
            }
            task.setCrop(crop);
        } else {
            task.setCrop(null);
        }

        task.setTitle(request.getTitle());
        task.setDescription(request.getDescription());
        task.setDueDate(request.getDueDate());
        task.setStatus(request.getStatus());
        task.setCategory(request.getCategory());
        task.setAssignedTo(request.getAssignedTo());

        Task updatedTask = taskRepository.save(task);
        return mapToResponse(updatedTask);
    }

    @Transactional
    public TaskResponse updateTaskStatus(Long id, Task.TaskStatus status) {
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Tâche", "id", id));
                
        User user = getCurrentUser();
        if (!task.getUser().getId().equals(user.getId())) {
            throw new AccessDeniedException("Vous n'avez pas accès à cette tâche");
        }

        task.setStatus(status);
        Task updatedTask = taskRepository.save(task);
        return mapToResponse(updatedTask);
    }

    @Transactional
    public void deleteTask(Long id) {
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Tâche", "id", id));
                
        User user = getCurrentUser();
        if (!task.getUser().getId().equals(user.getId())) {
            throw new AccessDeniedException("Vous n'avez pas accès à cette tâche");
        }

        taskRepository.delete(task);
    }

    private TaskResponse mapToResponse(Task task) {
        TaskResponse response = new TaskResponse();
        response.setId(task.getId());
        response.setTitle(task.getTitle());
        response.setDescription(task.getDescription());
        response.setDueDate(task.getDueDate());
        response.setStatus(task.getStatus());
        response.setCategory(task.getCategory());
        response.setAssignedTo(task.getAssignedTo());

        if (task.getCrop() != null) {
            response.setCropId(task.getCrop().getId());
            response.setCropName(task.getCrop().getName());
        }

        response.setCreatedAt(task.getCreatedAt());
        response.setUpdatedAt(task.getUpdatedAt());
        return response;
    }

    private User getCurrentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur", "email", email));
    }
}
