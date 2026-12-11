package com.example.examinationservice.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record AppointmentDTO(Long id, Long patientId, Long doctorId, String doctorName, String department,
                             LocalDateTime appointmentDateTime, String status, String reason, BigDecimal totalFee) {}
