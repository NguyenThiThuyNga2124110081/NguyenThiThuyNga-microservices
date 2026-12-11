package com.example.pharmacyservice.controller;

import com.example.pharmacyservice.dto.MedicineUnitRequest;
import com.example.pharmacyservice.entity.MedicineUnit;
import com.example.pharmacyservice.service.MedicineUnitService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/medicine-units")
public class MedicineUnitController {

    private final MedicineUnitService service;

    public MedicineUnitController(MedicineUnitService service) {
        this.service = service;
    }

    @GetMapping
    public ResponseEntity<List<MedicineUnit>> getAll() {
        return ResponseEntity.ok(service.getAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<MedicineUnit> getById(@PathVariable Long id) {
        return ResponseEntity.ok(service.getById(id));
    }

    @PostMapping
    public ResponseEntity<MedicineUnit> create(@Valid @RequestBody MedicineUnitRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<MedicineUnit> update(@PathVariable Long id, @Valid @RequestBody MedicineUnitRequest request) {
        return ResponseEntity.ok(service.update(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}
