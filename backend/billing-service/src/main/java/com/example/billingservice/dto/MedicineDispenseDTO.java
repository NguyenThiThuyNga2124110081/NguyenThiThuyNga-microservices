package com.example.billingservice.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record MedicineDispenseDTO(
        Long id,
        Long prescriptionId,
        Long examinationId,
        Long patientId,
        String patientName,
        String pharmacistName,
        BigDecimal totalAmount,
        String status,
        LocalDateTime dispensedAt,
        List<MedicineDispenseItemDTO> items
) {}
