package com.example.pharmacyservice.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ManufacturerRequest(
        @NotBlank(message = "Tên nhà sản xuất không được để trống")
        @Size(max = 150, message = "Tên nhà sản xuất tối đa 150 ký tự")
        String name,
        @Size(max = 100) String country,
        @Size(max = 30) String phoneNumber,
        @Size(max = 255) String address,
        Boolean isActive
) {}
