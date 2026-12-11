package com.example.pharmacyservice.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record MedicineDispenseItemRequest(
        @NotNull(message = "Mã thuốc không được để trống")
        @Positive(message = "Mã thuốc phải là số dương")
        Long medicineId,

        @NotNull(message = "Số lượng xuất không được để trống")
        @Min(value = 1, message = "Số lượng xuất phải lớn hơn 0")
        Integer quantity
) {}
