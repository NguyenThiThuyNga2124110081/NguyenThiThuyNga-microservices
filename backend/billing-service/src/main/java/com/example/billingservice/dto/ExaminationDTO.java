package com.example.billingservice.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record ExaminationDTO(
        Long id,
        Long appointmentId,
        Long patientId,
        String patientName,
        Long doctorId,
        String doctorName,
        String department,
        LocalDateTime examinationDate,
        String diagnosis,
        BigDecimal consultationFee,
        String status
) {}
