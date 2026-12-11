package com.example.pharmacyservice.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

public record MedicineResponse(
        Long id,
        String code,
        String name,
        Long categoryId,
        String categoryName,
        String activeIngredient,
        String unit,
        String manufacturer,
        BigDecimal price,
        Integer stockQuantity,
        LocalDate expiryDate,
        Boolean prescriptionRequired,
        String description,
        Boolean isActive,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {}
