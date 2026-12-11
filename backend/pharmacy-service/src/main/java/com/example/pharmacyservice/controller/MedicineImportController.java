package com.example.pharmacyservice.controller;

import com.example.pharmacyservice.dto.MedicineImportRequest;
import com.example.pharmacyservice.dto.MedicineImportResponse;
import com.example.pharmacyservice.service.MedicineImportService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/medicine-imports")
public class MedicineImportController {

    private final MedicineImportService service;

    public MedicineImportController(MedicineImportService service) {
        this.service = service;
    }

    @GetMapping
    public ResponseEntity<List<MedicineImportResponse>> getAll() {
        return ResponseEntity.ok(service.getAll());
    }

    @PostMapping
    public ResponseEntity<MedicineImportResponse> importStock(@Valid @RequestBody MedicineImportRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.importStock(request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}
