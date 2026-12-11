package com.example.patientservice.controller;

import com.example.patientservice.dto.PatientInsuranceRequest;
import com.example.patientservice.dto.PatientInsuranceResponse;
import com.example.patientservice.service.PatientInsuranceService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/patient-insurances")
public class PatientInsuranceController {

    private final PatientInsuranceService insuranceService;

    public PatientInsuranceController(PatientInsuranceService insuranceService) {
        this.insuranceService = insuranceService;
    }

    @GetMapping
    public ResponseEntity<List<PatientInsuranceResponse>> getAll() {
        return ResponseEntity.ok(insuranceService.getAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<PatientInsuranceResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(insuranceService.getById(id));
    }

    @GetMapping("/patient/{patientId}")
    public ResponseEntity<List<PatientInsuranceResponse>> getByPatientId(@PathVariable Long patientId) {
        return ResponseEntity.ok(insuranceService.getByPatientId(patientId));
    }

    @GetMapping("/patient/{patientId}/active")
    public ResponseEntity<PatientInsuranceResponse> getActiveByPatientId(@PathVariable Long patientId) {
        return ResponseEntity.ok(insuranceService.getActiveByPatientId(patientId));
    }

    @PostMapping
    public ResponseEntity<PatientInsuranceResponse> create(@Valid @RequestBody PatientInsuranceRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(insuranceService.create(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<PatientInsuranceResponse> update(@PathVariable Long id, @Valid @RequestBody PatientInsuranceRequest request) {
        return ResponseEntity.ok(insuranceService.update(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        insuranceService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
