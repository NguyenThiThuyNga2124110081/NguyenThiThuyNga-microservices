package com.example.appointmentservice.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record AppointmentStatusRequest(
    @NotBlank(message = "Trạng thái không được để trống")
    @Pattern(regexp = "^(PENDING|CONFIRMED|COMPLETED|CANCELLED)$", message = "Trạng thái phải là PENDING, CONFIRMED, COMPLETED hoặc CANCELLED")
    String status,

    String changedBy,
    String changeReason
) {}
