package com.example.pharmacyservice.controller;

import com.example.pharmacyservice.dto.MedicineBatchResponse;
import com.example.pharmacyservice.service.MedicineBatchService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/medicine-batches")
public class MedicineBatchController {

    private final MedicineBatchService service;

    public MedicineBatchController(MedicineBatchService service) {
        this.service = service;
    }

    @GetMapping
    public ResponseEntity<List<MedicineBatchResponse>> getAll() {
        return ResponseEntity.ok(service.getAll());
    }

    @GetMapping("/medicine/{medicineId}")
    public ResponseEntity<List<MedicineBatchResponse>> getByMedicine(@PathVariable Long medicineId) {
        return ResponseEntity.ok(service.getByMedicineId(medicineId));
    }

    @GetMapping("/{id}")
    public ResponseEntity<MedicineBatchResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(service.getById(id));
    }
}
