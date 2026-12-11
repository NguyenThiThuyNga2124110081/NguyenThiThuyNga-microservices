package com.example.examinationservice.dto;

import java.math.BigDecimal;

public record MedicineAvailabilityDTO(
        Long medicineId,
        String code,
        String name,
        String unit,
        BigDecimal price,
        Boolean isActive,
        Boolean notExpired,
        Integer stockQuantity,
        Integer requiredQuantity,
        Boolean available
) {}
