package com.example.appointmentservice.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record AppointmentHistoryEvent(
        Long appointmentId,
        Long patientId,
        Long doctorId,
        String doctorName,
        String department,
        LocalDateTime appointmentDateTime,
        String status,
        BigDecimal totalFee,
        String reason,
        String eventType,
        LocalDateTime occurredAt
) {}
