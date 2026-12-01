package com.example.doctorservice.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;

public record MedicalServiceRequest(
    @NotBlank(message = "Tên dịch vụ khám không được để trống")
    @Size(max = 150, message = "Tên dịch vụ khám tối đa 150 ký tự")
    String name,

    @NotBlank(message = "Chuyên khoa không được để trống")
    @Size(max = 100, message = "Chuyên khoa tối đa 100 ký tự")
    String specialty,

    @NotNull(message = "Giá dịch vụ không được để trống")
    @Positive(message = "Giá dịch vụ phải lớn hơn 0")
    BigDecimal price,

    @Positive(message = "Thời lượng khám phải lớn hơn 0")
    Integer durationMinutes,

    @Size(max = 500, message = "Mô tả tối đa 500 ký tự")
    String description,

    Boolean isActive
) {}
