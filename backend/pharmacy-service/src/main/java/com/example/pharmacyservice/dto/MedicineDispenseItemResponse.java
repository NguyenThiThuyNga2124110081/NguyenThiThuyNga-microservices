package com.example.pharmacyservice.dto;

import java.math.BigDecimal;

public record MedicineDispenseItemResponse(
        Long id,
        Long medicineId,
        String medicineName,
        String unit,
        Integer quantity,
        BigDecimal unitPrice,
        BigDecimal lineTotal
) {}
