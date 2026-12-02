package com.example.patientservice.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

public record PatientMedicalHistoryRequest(
    @NotNull(message = "Mã bệnh nhân không được để trống")
    @Positive(message = "Mã bệnh nhân phải là số nguyên dương")
    Long patientId,

    @NotBlank(message = "Tên bệnh lý hoặc tiền sử bệnh không được để trống")
    @Size(max = 255, message = "Tên bệnh lý tối đa 255 ký tự")
    String conditionName,

    LocalDate diagnosedDate,
    String treatment,
    String notes
) {}
