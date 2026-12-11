package com.example.examinationservice.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record ExaminationCompletedEvent(
        Long examinationId,
        Long appointmentId,
        Long patientId,
        String patientName,
        Long doctorId,
        String doctorName,
        String department,
        BigDecimal consultationFee,
        String status,
        LocalDateTime occurredAt
) {}
