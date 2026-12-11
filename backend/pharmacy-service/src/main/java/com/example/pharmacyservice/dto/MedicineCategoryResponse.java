package com.example.pharmacyservice.dto;

import java.time.LocalDateTime;

public record MedicineCategoryResponse(
        Long id,
        String name,
        String description,
        Boolean isActive,
        LocalDateTime createdAt
) {}
