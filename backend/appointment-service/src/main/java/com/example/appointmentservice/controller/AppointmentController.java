package com.example.appointmentservice.controller;

import com.example.appointmentservice.dto.AppointmentFullDetailsResponse;
import com.example.appointmentservice.dto.AppointmentRequest;
import com.example.appointmentservice.dto.AppointmentResponse;
import com.example.appointmentservice.dto.AppointmentStatusHistoryResponse;
import com.example.appointmentservice.dto.AppointmentStatusRequest;
import com.example.appointmentservice.dto.AppointmentWithPatientResponse;
import com.example.appointmentservice.dto.DoctorResponse;
import com.example.appointmentservice.service.AppointmentService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/appointments")
public class AppointmentController {

    private final AppointmentService appointmentService;

    public AppointmentController(AppointmentService appointmentService) {
        this.appointmentService = appointmentService;
    }

    @GetMapping
    public ResponseEntity<List<AppointmentResponse>> getAll() {
        return ResponseEntity.ok(appointmentService.getAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<AppointmentResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(appointmentService.getById(id));
    }

    // API kiểm tra giao tiếp RestClient với Doctor Service (Lab 03 - Câu B)
    @GetMapping("/doctor/{id}")
    public ResponseEntity<DoctorResponse> getDoctor(@PathVariable Long id) {
        return ResponseEntity.ok(appointmentService.getDoctor(id));
    }

    @GetMapping("/{id}/with-patient")
    public ResponseEntity<AppointmentWithPatientResponse> getWithPatient(@PathVariable Long id) {
        return ResponseEntity.ok(appointmentService.getWithPatient(id));
    }

    @GetMapping("/{id}/full-details")
    public ResponseEntity<AppointmentFullDetailsResponse> getFullDetails(@PathVariable Long id) {
        return ResponseEntity.ok(appointmentService.getFullDetails(id));
    }

    @GetMapping("/patient/{patientId}")
    public ResponseEntity<List<AppointmentResponse>> getByPatientId(@PathVariable Long patientId) {
        return ResponseEntity.ok(appointmentService.getByPatientId(patientId));
    }

    // API tạo lịch khám liên Microservices (Lab 03 - Câu C)
    @PostMapping
    public ResponseEntity<AppointmentResponse> createAppointment(@Valid @RequestBody AppointmentRequest request) {
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(appointmentService.createAppointment(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<AppointmentResponse> update(@PathVariable Long id, @Valid @RequestBody AppointmentRequest request) {
        return ResponseEntity.ok(appointmentService.update(id, request));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<AppointmentResponse> updateStatus(@PathVariable Long id, @Valid @RequestBody AppointmentStatusRequest request) {
        return ResponseEntity.ok(appointmentService.updateStatus(id, request));
    }

    @GetMapping("/{id}/status-histories")
    public ResponseEntity<List<AppointmentStatusHistoryResponse>> getStatusHistories(@PathVariable Long id) {
        return ResponseEntity.ok(appointmentService.getStatusHistories(id));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        appointmentService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
