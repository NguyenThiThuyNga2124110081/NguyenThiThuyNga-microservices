package com.example.examinationservice.dto;

import java.math.BigDecimal;

public record PrescriptionItemResponse(
        Long id,
        Long medicineId,
        String medicineName,
        String unit,
        Integer quantity,
        String dosage,
        String usageInstructions,
        BigDecimal unitPrice,
        BigDecimal lineTotal
) {}
