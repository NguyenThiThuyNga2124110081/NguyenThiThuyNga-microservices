package com.example.pharmacyservice.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record MedicineDispensedEvent(
        Long dispenseId,
        Long prescriptionId,
        Long examinationId,
        Long patientId,
        String patientName,
        String pharmacistName,
        BigDecimal totalAmount,
        String status,
        LocalDateTime occurredAt
) {}
