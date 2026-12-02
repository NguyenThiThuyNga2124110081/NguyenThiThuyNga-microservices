package com.example.appointmentservice.dto;

import java.time.LocalDateTime;

public record AppointmentStatusHistoryResponse(
    Long id,
    Long appointmentId,
    String previousStatus,
    String newStatus,
    LocalDateTime changedAt,
    String changedBy,
    String changeReason
) {}
