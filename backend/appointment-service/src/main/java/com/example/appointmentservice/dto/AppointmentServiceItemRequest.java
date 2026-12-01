package com.example.appointmentservice.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

public record AppointmentServiceItemRequest(
    @NotNull(message = "Mã dịch vụ khám không được để trống")
    @Positive(message = "Mã dịch vụ khám phải lớn hơn 0")
    Long medicalServiceId,

    @NotNull(message = "Số lượng không được để trống")
    @Min(value = 1, message = "Số lượng phải lớn hơn 0")
    Integer quantity,

    @Size(max = 1000, message = "Mô tả triệu chứng tối đa 1000 ký tự")
    String symptoms
) {}
