package com.example.examinationservice.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record ExaminationResponse(
        Long id,
        Long appointmentId,
        Long patientId,
        String patientName,
        Long doctorId,
        String doctorName,
        String department,
        LocalDateTime examinationDate,
        String symptoms,
        String diagnosis,
        String conclusion,
        String treatmentPlan,
        BigDecimal consultationFee,
        String status,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {}
