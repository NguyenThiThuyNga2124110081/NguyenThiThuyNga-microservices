package com.example.appointmentservice.dto;

import java.math.BigDecimal;

public record AppointmentDetailResponse(
    Long id,
    Long medicalServiceId,
    String consultationType,
    Integer quantity,
    Integer estimatedDurationMinutes,
    String symptoms,
    BigDecimal fee
) {}
