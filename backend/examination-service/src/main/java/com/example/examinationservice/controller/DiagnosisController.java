package com.example.examinationservice.controller;

import com.example.examinationservice.dto.DiagnosisRequest;
import com.example.examinationservice.dto.DiagnosisResponse;
import com.example.examinationservice.service.DiagnosisService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/diagnoses")
public class DiagnosisController {

    private final DiagnosisService service;

    public DiagnosisController(DiagnosisService service) {
        this.service = service;
    }

    @GetMapping("/examination/{examinationId}")
    public ResponseEntity<List<DiagnosisResponse>> getByExamination(@PathVariable Long examinationId) {
        return ResponseEntity.ok(service.getByExaminationId(examinationId));
    }

    @PostMapping
    public ResponseEntity<DiagnosisResponse> create(@Valid @RequestBody DiagnosisRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}
