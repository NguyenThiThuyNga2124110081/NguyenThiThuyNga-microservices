package com.example.pharmacyservice.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record SupplierRequest(
        @NotBlank(message = "Tên nhà cung cấp không được để trống")
        @Size(max = 150, message = "Tên nhà cung cấp tối đa 150 ký tự")
        String name,
        @Size(max = 100) String contactPerson,
        @Size(max = 30) String phoneNumber,
        @Email(message = "Email nhà cung cấp không đúng định dạng")
        @Size(max = 100) String email,
        @Size(max = 255) String address,
        Boolean isActive
) {}
