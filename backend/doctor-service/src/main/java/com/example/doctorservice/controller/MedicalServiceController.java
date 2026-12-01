package com.example.doctorservice.controller;

import com.example.doctorservice.dto.MedicalServiceRequest;
import com.example.doctorservice.dto.MedicalServiceResponse;
import com.example.doctorservice.service.MedicalServiceManager;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/medical-services")
@CrossOrigin(origins = "*")
public class MedicalServiceController {

    private final MedicalServiceManager medicalServiceManager;

    public MedicalServiceController(MedicalServiceManager medicalServiceManager) {
        this.medicalServiceManager = medicalServiceManager;
    }

    @GetMapping
    public ResponseEntity<List<MedicalServiceResponse>> getAll(@RequestParam(required = false) String specialty) {
        if (specialty != null && !specialty.isBlank()) {
            return ResponseEntity.ok(medicalServiceManager.getBySpecialty(specialty));
        }
        return ResponseEntity.ok(medicalServiceManager.getAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<MedicalServiceResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(medicalServiceManager.getById(id));
    }

    @PostMapping
    public ResponseEntity<MedicalServiceResponse> create(@Valid @RequestBody MedicalServiceRequest request) {
        MedicalServiceResponse created = medicalServiceManager.create(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/{id}")
    public ResponseEntity<MedicalServiceResponse> update(@PathVariable Long id, @Valid @RequestBody MedicalServiceRequest request) {
        return ResponseEntity.ok(medicalServiceManager.update(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        medicalServiceManager.delete(id);
        return ResponseEntity.noContent().build();
    }
}
