package com.example.examinationservice.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

public record ExaminationRequest(
        Long appointmentId,

        @NotNull(message = "Mã bệnh nhân không được để trống")
        @Positive(message = "Mã bệnh nhân phải là số dương")
        Long patientId,

        @NotNull(message = "Mã bác sĩ không được để trống")
        @Positive(message = "Mã bác sĩ phải là số dương")
        Long doctorId,

        LocalDateTime examinationDate,

        @NotBlank(message = "Triệu chứng lâm sàng không được để trống")
        @Size(max = 600, message = "Triệu chứng tối đa 600 ký tự")
        String symptoms,

        @Size(max = 500, message = "Chẩn đoán tối đa 500 ký tự")
        String diagnosis,

        @Size(max = 600, message = "Kết luận khám tối đa 600 ký tự")
        String conclusion,

        @Size(max = 600, message = "Hướng điều trị tối đa 600 ký tự")
        String treatmentPlan,

        @PositiveOrZero(message = "Phí khám không được âm")
        BigDecimal consultationFee,

        @Pattern(regexp = "^(IN_PROGRESS|COMPLETED|CANCELLED)$", message = "Trạng thái phải là IN_PROGRESS, COMPLETED hoặc CANCELLED")
        String status
) {}
