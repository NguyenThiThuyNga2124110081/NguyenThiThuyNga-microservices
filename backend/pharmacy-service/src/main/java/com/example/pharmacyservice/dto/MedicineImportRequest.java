package com.example.pharmacyservice.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;

public record MedicineImportRequest(
        @NotNull(message = "Mã thuốc không được để trống")
        @Positive(message = "Mã thuốc phải là số dương")
        Long medicineId,

        @NotBlank(message = "Số lô nhập không được để trống")
        @Size(max = 60, message = "Số lô tối đa 60 ký tự")
        String batchNumber,

        @NotNull(message = "Số lượng nhập không được để trống")
        @Min(value = 1, message = "Số lượng nhập phải lớn hơn 0")
        Integer quantityImported,

        @PositiveOrZero(message = "Giá nhập không được âm")
        BigDecimal importPrice,

        @NotNull(message = "Hạn sử dụng không được để trống")
        @Future(message = "Hạn sử dụng của lô nhập mới phải ở trong tương lai")
        LocalDate expiryDate,

        String supplierName,
        String importedBy
) {}
