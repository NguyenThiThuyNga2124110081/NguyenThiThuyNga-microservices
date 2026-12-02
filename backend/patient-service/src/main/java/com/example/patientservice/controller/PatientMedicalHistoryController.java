package com.example.patientservice.controller;

import com.example.patientservice.dto.PatientMedicalHistoryRequest;
import com.example.patientservice.dto.PatientMedicalHistoryResponse;
import com.example.patientservice.service.PatientMedicalHistoryService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/patient-medical-histories")
public class PatientMedicalHistoryController {

    private final PatientMedicalHistoryService patientMedicalHistoryService;

    public PatientMedicalHistoryController(PatientMedicalHistoryService patientMedicalHistoryService) {
        this.patientMedicalHistoryService = patientMedicalHistoryService;
    }

    @GetMapping
    public ResponseEntity<List<PatientMedicalHistoryResponse>> getAll() {
        return ResponseEntity.ok(patientMedicalHistoryService.getAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<PatientMedicalHistoryResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(patientMedicalHistoryService.getById(id));
    }

    @GetMapping("/patient/{patientId}")
    public ResponseEntity<List<PatientMedicalHistoryResponse>> getByPatientId(@PathVariable Long patientId) {
        return ResponseEntity.ok(patientMedicalHistoryService.getByPatientId(patientId));
    }

    @PostMapping
    public ResponseEntity<PatientMedicalHistoryResponse> create(@Valid @RequestBody PatientMedicalHistoryRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(patientMedicalHistoryService.create(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<PatientMedicalHistoryResponse> update(@PathVariable Long id, @Valid @RequestBody PatientMedicalHistoryRequest request) {
        return ResponseEntity.ok(patientMedicalHistoryService.update(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        patientMedicalHistoryService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
