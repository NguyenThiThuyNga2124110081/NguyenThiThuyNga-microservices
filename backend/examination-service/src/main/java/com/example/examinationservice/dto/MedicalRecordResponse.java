package com.example.examinationservice.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;

public record MedicalRecordResponse(
        Long id,
        String recordCode,
        Long patientId,
        String patientName,
        Long examinationId,
        String chiefComplaint,
        String vitalSigns,
        String summary,
        String recommendations,
        LocalDate followUpDate,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {}
