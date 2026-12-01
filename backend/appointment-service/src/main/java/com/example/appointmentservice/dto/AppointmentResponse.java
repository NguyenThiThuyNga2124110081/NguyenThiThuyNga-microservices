package com.example.appointmentservice.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record AppointmentResponse(
    Long id,
    Long patientId,
    Long doctorId,
    Long doctorScheduleId,
    String doctorName,
    String department,
    LocalDateTime appointmentDateTime,
    String status,
    String reason,
    BigDecimal totalFee,
    List<AppointmentDetailResponse> details,
    LocalDateTime createdAt,
    LocalDateTime updatedAt
) {}
