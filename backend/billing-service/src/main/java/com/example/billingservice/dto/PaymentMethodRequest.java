package com.example.billingservice.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record PaymentMethodRequest(
        @NotBlank(message = "Mã phương thức thanh toán không được để trống")
        @Size(max = 30) String code,
        @NotBlank(message = "Tên phương thức thanh toán không được để trống")
        @Size(max = 120) String name,
        @Size(max = 255) String description,
        Boolean isActive
) {}
