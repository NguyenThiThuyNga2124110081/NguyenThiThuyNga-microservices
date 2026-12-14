package com.example.pharmacyservice.controller;

import com.example.pharmacyservice.dto.*;
import com.example.pharmacyservice.scheduler.PharmacyAlertScheduler;
import com.example.pharmacyservice.service.MedicineService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/medicines")
public class MedicineController {

    private final MedicineService service;
    private final PharmacyAlertScheduler alertScheduler;

    public MedicineController(MedicineService service, PharmacyAlertScheduler alertScheduler) {
        this.service = service;
        this.alertScheduler = alertScheduler;
    }

    @GetMapping
    public ResponseEntity<List<MedicineResponse>> getAll(@RequestParam(required = false) Long categoryId) {
        return ResponseEntity.ok(service.getAll(categoryId));
    }

    @GetMapping("/search")
    public ResponseEntity<PageResponse<MedicineResponse>> search(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) Boolean isActive,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "id") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir) {
        return ResponseEntity.ok(service.search(keyword, categoryId, isActive, page, size, sortBy, sortDir));
    }

    @GetMapping("/alerts")
    public ResponseEntity<StockAlertResponse> getAlerts(
            @RequestParam(defaultValue = "20") int lowStockThreshold,
            @RequestParam(defaultValue = "60") int daysToExpiry) {
        return ResponseEntity.ok(service.getAlerts(lowStockThreshold, daysToExpiry));
    }

    @PostMapping("/alerts/run-check")
    public ResponseEntity<Map<String, Object>> triggerAlertCheck() {
        return ResponseEntity.ok(alertScheduler.checkAndPublishStockAlerts());
    }

    @GetMapping("/{id}")
    public ResponseEntity<MedicineResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(service.getById(id));
    }

    @GetMapping("/{id}/availability")
    public ResponseEntity<Map<String, Object>> checkAvailability(
            @PathVariable Long id,
            @RequestParam(defaultValue = "1") int quantity) {
        return ResponseEntity.ok(service.checkAvailability(id, quantity));
    }

    @PostMapping
    public ResponseEntity<MedicineResponse> create(@Valid @RequestBody MedicineRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<MedicineResponse> update(@PathVariable Long id, @Valid @RequestBody MedicineRequest request) {
        return ResponseEntity.ok(service.update(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}
