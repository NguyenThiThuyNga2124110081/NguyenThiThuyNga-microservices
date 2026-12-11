package com.example.pharmacyservice.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record MedicineCategoryRequest(
        @NotBlank(message = "Tên danh mục thuốc không được để trống")
        @Size(max = 150, message = "Tên danh mục thuốc tối đa 150 ký tự")
        String name,
        @Size(max = 500, message = "Mô tả tối đa 500 ký tự")
        String description,
        Boolean isActive
) {}
