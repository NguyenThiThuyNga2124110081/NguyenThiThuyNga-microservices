package com.example.pharmacyservice.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

public record MedicineBatchResponse(
        Long id,
        Long medicineId,
        String medicineCode,
        String medicineName,
        String unit,
        String batchNumber,
        BigDecimal importPrice,
        Integer quantityInitial,
        Integer quantityRemaining,
        LocalDate expiryDate,
        String supplierName,
        String status,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {}
