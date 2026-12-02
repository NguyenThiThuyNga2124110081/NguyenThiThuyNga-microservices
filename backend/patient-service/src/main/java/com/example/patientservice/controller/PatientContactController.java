package com.example.patientservice.controller;

import com.example.patientservice.dto.PatientContactRequest;
import com.example.patientservice.dto.PatientContactResponse;
import com.example.patientservice.service.PatientContactService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/patient-contacts")
public class PatientContactController {

    private final PatientContactService patientContactService;

    public PatientContactController(PatientContactService patientContactService) {
        this.patientContactService = patientContactService;
    }

    @GetMapping
    public ResponseEntity<List<PatientContactResponse>> getAll() {
        return ResponseEntity.ok(patientContactService.getAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<PatientContactResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(patientContactService.getById(id));
    }

    @GetMapping("/patient/{patientId}")
    public ResponseEntity<List<PatientContactResponse>> getByPatientId(@PathVariable Long patientId) {
        return ResponseEntity.ok(patientContactService.getByPatientId(patientId));
    }

    @PostMapping
    public ResponseEntity<PatientContactResponse> create(@Valid @RequestBody PatientContactRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(patientContactService.create(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<PatientContactResponse> update(@PathVariable Long id, @Valid @RequestBody PatientContactRequest request) {
        return ResponseEntity.ok(patientContactService.update(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        patientContactService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
