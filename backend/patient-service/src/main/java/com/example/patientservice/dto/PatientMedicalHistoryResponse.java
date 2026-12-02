package com.example.patientservice.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;

public record PatientMedicalHistoryResponse(
    Long id,
    Long patientId,
    String conditionName,
    LocalDate diagnosedDate,
    String treatment,
    String notes,
    LocalDateTime recordedAt
) {}
