package com.example.pharmacyservice.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record MedicineDispenseResponse(
        Long id,
        Long prescriptionId,
        Long examinationId,
        Long patientId,
        String patientName,
        String pharmacistName,
        BigDecimal totalAmount,
        String status,
        String notes,
        LocalDateTime dispensedAt,
        List<MedicineDispenseItemResponse> items
) {}
