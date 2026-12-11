package com.example.billingservice.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;

public record PharmacyInvoiceCreateRequest(
        @NotNull(message = "Mã phiếu cấp phát thuốc không được để trống")
        @Positive(message = "Mã phiếu cấp phát thuốc phải là số dương")
        Long dispenseId,

        Boolean applyInsurance,

        @DecimalMin(value = "0.0", message = "Giảm giá bổ sung không được âm")
        BigDecimal additionalDiscount,

        @Size(max = 500) String notes
) {}
