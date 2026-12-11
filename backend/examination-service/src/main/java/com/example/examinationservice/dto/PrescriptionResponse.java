package com.example.examinationservice.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public record PrescriptionResponse(
        Long id,
        Long examinationId,
        Long patientId,
        String patientName,
        Long doctorId,
        String doctorName,
        LocalDate followUpDate,
        String notes,
        String status,
        BigDecimal totalEstimatedAmount,
        LocalDateTime createdAt,
        LocalDateTime updatedAt,
        List<PrescriptionItemResponse> items
) {}
