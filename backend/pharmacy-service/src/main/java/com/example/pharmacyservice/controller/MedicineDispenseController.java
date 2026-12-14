package com.example.pharmacyservice.controller;

import com.example.pharmacyservice.dto.MedicineDispenseRequest;
import com.example.pharmacyservice.dto.MedicineDispenseResponse;
import com.example.pharmacyservice.dto.PageResponse;
import com.example.pharmacyservice.service.MedicineDispenseService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/medicine-dispenses")
public class MedicineDispenseController {

    private final MedicineDispenseService service;

    public MedicineDispenseController(MedicineDispenseService service) {
        this.service = service;
    }

    @GetMapping
    public ResponseEntity<List<MedicineDispenseResponse>> getAll() {
        return ResponseEntity.ok(service.getAll());
    }

    @GetMapping("/search")
    public ResponseEntity<PageResponse<MedicineDispenseResponse>> search(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) Long patientId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(service.search(keyword, status, patientId, page, size));
    }

    @GetMapping("/{id}")
    public ResponseEntity<MedicineDispenseResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(service.getById(id));
    }

    @PostMapping
    public ResponseEntity<MedicineDispenseResponse> dispense(@Valid @RequestBody MedicineDispenseRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.dispense(request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}
