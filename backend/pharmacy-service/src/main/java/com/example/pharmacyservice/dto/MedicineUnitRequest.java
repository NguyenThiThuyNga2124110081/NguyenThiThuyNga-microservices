package com.example.pharmacyservice.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record MedicineUnitRequest(
        @NotBlank(message = "Tên đơn vị tính không được để trống")
        @Size(max = 50, message = "Đơn vị tính tối đa 50 ký tự")
        String name,
        @Size(max = 255) String description,
        Boolean isActive
) {}
