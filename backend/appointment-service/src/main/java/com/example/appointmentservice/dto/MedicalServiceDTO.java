package com.example.appointmentservice.dto;

import java.math.BigDecimal;

public record MedicalServiceDTO(
    Long id,
    String name,
    String specialty,
    BigDecimal price,
    Integer durationMinutes,
    String description,
    Boolean isActive
) {}
