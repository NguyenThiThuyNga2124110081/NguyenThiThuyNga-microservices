package com.example.appointmentservice.controller;

import com.example.appointmentservice.dto.AppointmentDetailRequest;
import com.example.appointmentservice.dto.AppointmentDetailResponse;
import com.example.appointmentservice.service.AppointmentDetailService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/appointment-details")
public class AppointmentDetailController {

    private final AppointmentDetailService detailService;

    public AppointmentDetailController(AppointmentDetailService detailService) {
        this.detailService = detailService;
    }

    @GetMapping
    public ResponseEntity<List<AppointmentDetailResponse>> getAll() {
        return ResponseEntity.ok(detailService.getAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<AppointmentDetailResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(detailService.getById(id));
    }

    @GetMapping("/appointment/{appointmentId}")
    public ResponseEntity<List<AppointmentDetailResponse>> getByAppointmentId(@PathVariable Long appointmentId) {
        return ResponseEntity.ok(detailService.getByAppointmentId(appointmentId));
    }

    @PostMapping
    public ResponseEntity<AppointmentDetailResponse> create(@Valid @RequestBody AppointmentDetailRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(detailService.create(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<AppointmentDetailResponse> update(@PathVariable Long id, @Valid @RequestBody AppointmentDetailRequest request) {
        return ResponseEntity.ok(detailService.update(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        detailService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
