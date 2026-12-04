package com.example.doctorservice.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record SpecialtyRequest(
    @NotBlank(message = "Tên chuyên khoa không được để trống")
    @Size(max = 100, message = "Tên chuyên khoa tối đa 100 ký tự")
    String name,

    @Size(max = 500, message = "Mô tả tối đa 500 ký tự")
    String description,

    String iconName,
    Boolean isActive
) {}
