package com.example.examinationservice.controller;

import com.example.examinationservice.dto.ExaminationNoteRequest;
import com.example.examinationservice.dto.ExaminationNoteResponse;
import com.example.examinationservice.service.ExaminationNoteService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/examination-notes")
public class ExaminationNoteController {

    private final ExaminationNoteService service;

    public ExaminationNoteController(ExaminationNoteService service) {
        this.service = service;
    }

    @GetMapping("/examination/{examinationId}")
    public ResponseEntity<List<ExaminationNoteResponse>> getByExamination(@PathVariable Long examinationId) {
        return ResponseEntity.ok(service.getByExaminationId(examinationId));
    }

    @PostMapping
    public ResponseEntity<ExaminationNoteResponse> create(@Valid @RequestBody ExaminationNoteRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}
