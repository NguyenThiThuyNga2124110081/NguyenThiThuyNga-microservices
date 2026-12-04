package com.example.appointmentservice.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;

public record AppointmentDetailRequest(
    @NotNull(message = "Mã lịch hẹn không được để trống")
    @Positive(message = "Mã lịch hẹn phải là số nguyên dương")
    Long appointmentId,

    Long medicalServiceId,

    @NotBlank(message = "Tên dịch vụ/loại khám không được để trống")
    @Size(max = 150, message = "Tên dịch vụ tối đa 150 ký tự")
    String consultationType,

    @Min(value = 1, message = "Số lượng phải lớn hơn 0")
    Integer quantity,

    @Positive(message = "Thời lượng dự kiến phải lớn hơn 0")
    Integer estimatedDurationMinutes,

    @Size(max = 1000, message = "Triệu chứng tối đa 1000 ký tự")
    String symptoms,

    @NotNull(message = "Chi phí không được để trống")
    @PositiveOrZero(message = "Chi phí phải lớn hơn hoặc bằng 0")
    BigDecimal fee
) {}
