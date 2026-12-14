package com.example.pharmacyservice.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;

public record StockAlertEvent(
        String alertType,
        Long medicineId,
        String medicineCode,
        String medicineName,
        Integer stockQuantity,
        LocalDate expiryDate,
        String message,
        LocalDateTime checkedAt
) {}
