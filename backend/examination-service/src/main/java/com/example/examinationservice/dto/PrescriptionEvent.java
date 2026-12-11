package com.example.examinationservice.dto;

import java.time.LocalDateTime;

public record PrescriptionEvent(
        Long prescriptionId,
        Long examinationId,
        Long patientId,
        String patientName,
        Long doctorId,
        String doctorName,
        String status,
        LocalDateTime occurredAt
) {}
