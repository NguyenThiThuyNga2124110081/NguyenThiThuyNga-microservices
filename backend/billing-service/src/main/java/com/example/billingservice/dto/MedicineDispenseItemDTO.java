package com.example.billingservice.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record MedicineDispenseItemDTO(
        Long id, Long medicineId, String medicineName, String unit,
        Integer quantity, BigDecimal unitPrice, BigDecimal lineTotal
) {}
