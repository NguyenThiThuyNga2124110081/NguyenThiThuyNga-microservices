package com.example.doctorservice.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record MedicalServiceResponse(
    Long id,
    String name,
    String specialty,
    BigDecimal price,
    Integer durationMinutes,
    String description,
    Boolean isActive,
    LocalDateTime createdAt,
    LocalDateTime updatedAt
) {}
