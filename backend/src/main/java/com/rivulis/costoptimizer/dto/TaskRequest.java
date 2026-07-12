package com.rivulis.costoptimizer.dto;

import com.rivulis.costoptimizer.entity.Task.TaskCategory;
import com.rivulis.costoptimizer.entity.Task.TaskStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class TaskRequest {

    @NotBlank(message = "Title is required")
    private String title;

    private String description;

    @NotNull(message = "DueDate is required")
    private LocalDate dueDate;

    @NotNull(message = "Status is required")
    private TaskStatus status;

    @NotNull(message = "Category is required")
    private TaskCategory category;

    private String assignedTo;
    private Long cropId;
}
