package com.example.patientservice.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record PatientAppointmentHistoryResponse(
        Long id,
        Long patientId,
        String patientName,
        Long appointmentId,
        Long doctorId,
        String doctorName,
        String department,
        LocalDateTime appointmentDateTime,
        String status,
        BigDecimal totalFee,
        String reason,
        String eventType,
        LocalDateTime recordedAt
) {}
