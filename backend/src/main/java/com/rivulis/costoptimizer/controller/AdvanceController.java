package com.rivulis.costoptimizer.controller;

import com.rivulis.costoptimizer.entity.Advance;
import com.rivulis.costoptimizer.repository.AdvanceRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/advances")
@RequiredArgsConstructor
@CrossOrigin(origins = "*", maxAge = 3600)
@PreAuthorize("hasRole('ADMIN')")
public class AdvanceController {

    private final AdvanceRepository advanceRepository;

    @GetMapping
    public List<Advance> getAllAdvances() {
        return advanceRepository.findAll();
    }

    @PostMapping
    public Advance createAdvance(@RequestBody Advance advance) {
        if (advance.getDate() == null) {
            advance.setDate(LocalDate.now());
        }
        if (advance.getDeducted() == null) {
            advance.setDeducted(false);
        }
        return advanceRepository.save(advance);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Advance> updateAdvance(@PathVariable Long id, @RequestBody Advance advanceDetails) {
        return advanceRepository.findById(id)
                .map(advance -> {
                    advance.setWorkerName(advanceDetails.getWorkerName());
                    advance.setAmount(advanceDetails.getAmount());
                    advance.setDate(advanceDetails.getDate());
                    advance.setNotes(advanceDetails.getNotes());
                    advance.setDeducted(advanceDetails.getDeducted());
                    return ResponseEntity.ok(advanceRepository.save(advance));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteAdvance(@PathVariable Long id) {
        return advanceRepository.findById(id)
                .map(advance -> {
                    advanceRepository.delete(advance);
                    return ResponseEntity.ok().<Void>build();
                })
                .orElse(ResponseEntity.notFound().build());
    }
}
