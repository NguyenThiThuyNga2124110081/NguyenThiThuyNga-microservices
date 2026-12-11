package com.example.pharmacyservice.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;

public record MedicineRequest(
        @NotBlank(message = "Mã thuốc không được để trống")
        @Size(max = 40, message = "Mã thuốc tối đa 40 ký tự")
        String code,

        @NotBlank(message = "Tên thuốc không được để trống")
        @Size(max = 200, message = "Tên thuốc tối đa 200 ký tự")
        String name,

        Long categoryId,

        @Size(max = 200, message = "Hoạt chất tối đa 200 ký tự")
        String activeIngredient,

        @NotBlank(message = "Đơn vị tính không được để trống")
        @Size(max = 50, message = "Đơn vị tính tối đa 50 ký tự")
        String unit,

        @Size(max = 150, message = "Nhà sản xuất tối đa 150 ký tự")
        String manufacturer,

        @NotNull(message = "Giá bán không được để trống")
        @Positive(message = "Giá bán phải lớn hơn 0")
        BigDecimal price,

        @NotNull(message = "Số lượng tồn kho không được để trống")
        @Min(value = 0, message = "Số lượng tồn kho không được âm")
        Integer stockQuantity,

        LocalDate expiryDate,
        Boolean prescriptionRequired,
        @Size(max = 500, message = "Mô tả tối đa 500 ký tự")
        String description,
        Boolean isActive
) {}
