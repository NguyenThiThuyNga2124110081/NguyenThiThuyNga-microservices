package com.example.billingservice.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;

public record PaymentRequest(
        @NotNull(message = "Mã hóa đơn không được để trống")
        @Positive(message = "Mã hóa đơn phải là số dương")
        Long invoiceId,

        @NotBlank(message = "Mã phương thức thanh toán không được để trống")
        @Size(max = 30) String paymentMethodCode,

        @DecimalMin(value = "0.0", message = "Số tiền thanh toán không được âm")
        BigDecimal amount,

        @Size(max = 120) String cashierName,
        @Size(max = 400) String note
) {}
