package com.example.examinationservice.dto;

import jakarta.validation.constraints.*;
import java.time.LocalDate;

public record MedicalRecordRequest(
        @NotNull(message = "Mã bệnh nhân không được để trống")
        @Positive(message = "Mã bệnh nhân phải là số dương")
        Long patientId,

        Long examinationId,

        @Size(max = 400, message = "Lý do khám chính tối đa 400 ký tự")
        String chiefComplaint,

        @Size(max = 300, message = "Chỉ số sinh hiệu tối đa 300 ký tự")
        String vitalSigns,

        @NotBlank(message = "Tóm tắt bệnh án không được để trống")
        @Size(max = 1000, message = "Tóm tắt bệnh án tối đa 1000 ký tự")
        String summary,

        @Size(max = 600, message = "Khuyến nghị điều trị tối đa 600 ký tự")
        String recommendations,

        LocalDate followUpDate
) {}
