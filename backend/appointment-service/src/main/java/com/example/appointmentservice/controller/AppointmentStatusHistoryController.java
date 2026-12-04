package com.example.appointmentservice.controller;

import com.example.appointmentservice.dto.AppointmentStatusHistoryResponse;
import com.example.appointmentservice.repository.AppointmentStatusHistoryRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/appointment-status-histories")
public class AppointmentStatusHistoryController {

    private final AppointmentStatusHistoryRepository statusHistoryRepository;

    public AppointmentStatusHistoryController(AppointmentStatusHistoryRepository statusHistoryRepository) {
        this.statusHistoryRepository = statusHistoryRepository;
    }

    @GetMapping
    public ResponseEntity<List<AppointmentStatusHistoryResponse>> getAll() {
        List<AppointmentStatusHistoryResponse> list = statusHistoryRepository.findAll()
                .stream()
                .map(h -> new AppointmentStatusHistoryResponse(
                        h.getId(),
                        h.getAppointment() != null ? h.getAppointment().getId() : null,
                        h.getPreviousStatus(),
                        h.getNewStatus(),
                        h.getChangedAt(),
                        h.getChangedBy(),
                        h.getChangeReason()
                ))
                .toList();
        return ResponseEntity.ok(list);
    }

    @GetMapping("/appointment/{appointmentId}")
    public ResponseEntity<List<AppointmentStatusHistoryResponse>> getByAppointmentId(@PathVariable Long appointmentId) {
        List<AppointmentStatusHistoryResponse> list = statusHistoryRepository.findByAppointmentId(appointmentId)
                .stream()
                .map(h -> new AppointmentStatusHistoryResponse(
                        h.getId(),
                        h.getAppointment() != null ? h.getAppointment().getId() : null,
                        h.getPreviousStatus(),
                        h.getNewStatus(),
                        h.getChangedAt(),
                        h.getChangedBy(),
                        h.getChangeReason()
                ))
                .toList();
        return ResponseEntity.ok(list);
    }
}
