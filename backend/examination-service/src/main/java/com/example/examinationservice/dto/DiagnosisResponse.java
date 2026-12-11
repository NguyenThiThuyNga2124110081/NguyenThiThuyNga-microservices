package com.example.examinationservice.dto;

import java.time.LocalDateTime;

public record DiagnosisResponse(
        Long id,
        Long examinationId,
        String icdCode,
        String diseaseName,
        String diagnosisType,
        String notes,
        LocalDateTime createdAt
) {}
