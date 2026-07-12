package com.rivulis.costoptimizer.dto;

import com.rivulis.costoptimizer.entity.Task.TaskCategory;
import com.rivulis.costoptimizer.entity.Task.TaskStatus;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class TaskResponse {
    private Long id;
    private String title;
    private String description;
    private LocalDate dueDate;
    private TaskStatus status;
    private TaskCategory category;
    private String assignedTo;
    
    private Long cropId;
    private String cropName;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
