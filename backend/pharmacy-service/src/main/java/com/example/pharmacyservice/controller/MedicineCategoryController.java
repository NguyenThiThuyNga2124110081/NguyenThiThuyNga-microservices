package com.example.pharmacyservice.controller;

import com.example.pharmacyservice.dto.MedicineCategoryRequest;
import com.example.pharmacyservice.dto.MedicineCategoryResponse;
import com.example.pharmacyservice.service.MedicineCategoryService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/medicine-categories")
public class MedicineCategoryController {

    private final MedicineCategoryService service;

    public MedicineCategoryController(MedicineCategoryService service) {
        this.service = service;
    }

    @GetMapping
    public ResponseEntity<List<MedicineCategoryResponse>> getAll() {
        return ResponseEntity.ok(service.getAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<MedicineCategoryResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(service.getById(id));
    }

    @PostMapping
    public ResponseEntity<MedicineCategoryResponse> create(@Valid @RequestBody MedicineCategoryRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<MedicineCategoryResponse> update(@PathVariable Long id, @Valid @RequestBody MedicineCategoryRequest request) {
        return ResponseEntity.ok(service.update(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}
