package com.example.examinationservice.dto;

import jakarta.validation.constraints.*;

public record DiagnosisRequest(
        @NotNull(message = "Mã phiếu khám không được để trống")
        @Positive(message = "Mã phiếu khám phải là số dương")
        Long examinationId,

        @Size(max = 30, message = "Mã ICD tối đa 30 ký tự")
        String icdCode,

        @NotBlank(message = "Tên bệnh chẩn đoán không được để trống")
        @Size(max = 250, message = "Tên bệnh tối đa 250 ký tự")
        String diseaseName,

        @Pattern(regexp = "^(PRIMARY|SECONDARY)$", message = "Loại chẩn đoán phải là PRIMARY hoặc SECONDARY")
        String diagnosisType,

        @Size(max = 500) String notes
) {}
