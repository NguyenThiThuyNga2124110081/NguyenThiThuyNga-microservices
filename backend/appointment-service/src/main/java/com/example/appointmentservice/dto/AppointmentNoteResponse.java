package com.example.appointmentservice.dto;

import java.time.LocalDateTime;

public record AppointmentNoteResponse(
    Long id,
    Long appointmentId,
    String note,
    String createdBy,
    LocalDateTime createdAt
) {}
