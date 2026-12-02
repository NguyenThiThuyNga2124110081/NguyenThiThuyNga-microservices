package com.example.patientservice.controller;

import com.example.patientservice.dto.PatientAddressRequest;
import com.example.patientservice.dto.PatientAddressResponse;
import com.example.patientservice.service.PatientAddressService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/patient-addresses")
public class PatientAddressController {

    private final PatientAddressService patientAddressService;

    public PatientAddressController(PatientAddressService patientAddressService) {
        this.patientAddressService = patientAddressService;
    }

    @GetMapping
    public ResponseEntity<List<PatientAddressResponse>> getAll() {
        return ResponseEntity.ok(patientAddressService.getAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<PatientAddressResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(patientAddressService.getById(id));
    }

    @GetMapping("/patient/{patientId}")
    public ResponseEntity<List<PatientAddressResponse>> getByPatientId(@PathVariable Long patientId) {
        return ResponseEntity.ok(patientAddressService.getByPatientId(patientId));
    }

    @PostMapping
    public ResponseEntity<PatientAddressResponse> create(@Valid @RequestBody PatientAddressRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(patientAddressService.create(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<PatientAddressResponse> update(@PathVariable Long id, @Valid @RequestBody PatientAddressRequest request) {
        return ResponseEntity.ok(patientAddressService.update(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        patientAddressService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
