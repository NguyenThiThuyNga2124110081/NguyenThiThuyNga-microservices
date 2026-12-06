package com.example.patientservice.controller;

import com.example.patientservice.dto.PatientAppointmentHistoryResponse;
import com.example.patientservice.service.PatientAppointmentHistoryService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/patient-appointment-histories")
public class PatientAppointmentHistoryController {

    private final PatientAppointmentHistoryService historyService;

    public PatientAppointmentHistoryController(PatientAppointmentHistoryService historyService) {
        this.historyService = historyService;
    }

    @GetMapping
    public ResponseEntity<List<PatientAppointmentHistoryResponse>> getAll() {
        return ResponseEntity.ok(historyService.getAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<PatientAppointmentHistoryResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(historyService.getById(id));
    }

    @GetMapping("/patient/{patientId}")
    public ResponseEntity<List<PatientAppointmentHistoryResponse>> getByPatientId(@PathVariable Long patientId) {
        return ResponseEntity.ok(historyService.getByPatientId(patientId));
    }

    @GetMapping("/appointment/{appointmentId}")
    public ResponseEntity<List<PatientAppointmentHistoryResponse>> getByAppointmentId(@PathVariable Long appointmentId) {
        return ResponseEntity.ok(historyService.getByAppointmentId(appointmentId));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        historyService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
