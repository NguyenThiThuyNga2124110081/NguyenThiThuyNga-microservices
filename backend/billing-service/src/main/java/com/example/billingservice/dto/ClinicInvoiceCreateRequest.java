package com.example.billingservice.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;

public record ClinicInvoiceCreateRequest(
        @NotNull(message = "Mã phiếu khám không được để trống")
        @Positive(message = "Mã phiếu khám phải là số dương")
        Long examinationId,

        Boolean applyInsurance,

        @DecimalMin(value = "0.0", message = "Giảm giá bổ sung không được âm")
        BigDecimal additionalDiscount,

        @Size(max = 500) String notes
) {}
