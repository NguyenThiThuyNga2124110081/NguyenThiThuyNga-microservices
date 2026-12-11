package com.example.pharmacyservice.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

public record MedicineImportResponse(
        Long id,
        Long medicineId,
        String medicineName,
        String batchNumber,
        Integer quantityImported,
        BigDecimal importPrice,
        LocalDate expiryDate,
        String supplierName,
        String importedBy,
        LocalDateTime importedAt
) {}
