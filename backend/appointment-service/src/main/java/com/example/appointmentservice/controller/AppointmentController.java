package com.example.appointmentservice.controller;

import com.example.appointmentservice.dto.*;
import com.example.appointmentservice.scheduler.AppointmentReminderScheduler;
import com.example.appointmentservice.service.AppointmentService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/appointments")
public class AppointmentController {

    private final AppointmentService appointmentService;
    private final AppointmentReminderScheduler reminderScheduler;

    public AppointmentController(AppointmentService appointmentService,
                                 AppointmentReminderScheduler reminderScheduler) {
        this.appointmentService = appointmentService;
        this.reminderScheduler = reminderScheduler;
    }

    @GetMapping
    public ResponseEntity<List<AppointmentResponse>> getAll() {
        return ResponseEntity.ok(appointmentService.getAll());
    }

    @GetMapping("/search")
    public ResponseEntity<PageResponse<AppointmentResponse>> search(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) Long doctorId,
            @RequestParam(required = false) Long patientId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "appointmentDateTime") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir) {
        return ResponseEntity.ok(appointmentService.search(keyword, status, doctorId, patientId, date, page, size, sortBy, sortDir));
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

    @PatchMapping("/{id}/confirm")
    public ResponseEntity<AppointmentResponse> confirm(@PathVariable Long id, @RequestBody(required = false) Map<String, String> body) {
        String changedBy = body != null ? body.get("changedBy") : "Quản trị viên";
        String reason = body != null ? body.get("changeReason") : "Xác nhận lịch hẹn";
        return ResponseEntity.ok(appointmentService.updateStatus(id, new AppointmentStatusRequest("CONFIRMED", changedBy, reason)));
    }

    @PatchMapping("/{id}/check-in")
    public ResponseEntity<AppointmentResponse> checkIn(@PathVariable Long id, @RequestBody(required = false) Map<String, String> body) {
        String changedBy = body != null ? body.get("changedBy") : "Lễ tân";
        String reason = body != null ? body.get("changeReason") : "Tiếp nhận bệnh nhân đến khám";
        return ResponseEntity.ok(appointmentService.updateStatus(id, new AppointmentStatusRequest("CHECKED_IN", changedBy, reason)));
    }

    @PatchMapping("/{id}/cancel")
    public ResponseEntity<AppointmentResponse> cancel(@PathVariable Long id, @RequestBody(required = false) Map<String, String> body) {
        String changedBy = body != null ? body.get("changedBy") : "Bệnh nhân / Tiếp tân";
        String reason = body != null && body.get("changeReason") != null ? body.get("changeReason") : "Hủy lịch hẹn theo yêu cầu";
        return ResponseEntity.ok(appointmentService.updateStatus(id, new AppointmentStatusRequest("CANCELLED", changedBy, reason)));
    }

    @GetMapping("/{id}/status-histories")
    public ResponseEntity<List<AppointmentStatusHistoryResponse>> getStatusHistories(@PathVariable Long id) {
        return ResponseEntity.ok(appointmentService.getStatusHistories(id));
    }

    @PostMapping("/reminders/run-check")
    public ResponseEntity<Map<String, Object>> triggerReminderCheck() {
        List<AppointmentReminderEvent> sent = reminderScheduler.runReminderCheck();
        return ResponseEntity.ok(Map.of(
                "message", "Đã kiểm tra lịch hẹn sắp tới và gửi thông báo nhắc lịch qua RabbitMQ",
                "reminderCount", sent.size(),
                "reminders", sent
        ));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        appointmentService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
