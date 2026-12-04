package com.example.doctorservice.dto;

import java.time.LocalDateTime;

public record SpecialtyResponse(
    Long id,
    String name,
    String description,
    String iconName,
    Boolean isActive,
    LocalDateTime createdAt,
    LocalDateTime updatedAt
) {}
