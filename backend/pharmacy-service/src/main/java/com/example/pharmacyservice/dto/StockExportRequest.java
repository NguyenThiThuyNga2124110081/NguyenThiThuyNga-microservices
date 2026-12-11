package com.example.pharmacyservice.dto;

import jakarta.validation.constraints.*;

public record StockExportRequest(
        @NotBlank(message = "Loại xuất kho không được để trống")
        @Pattern(regexp = "^(RETURN_SUPPLIER|EXPIRED_DISPOSAL|MANUAL_ADJUST)$", message = "Loại xuất phải là RETURN_SUPPLIER, EXPIRED_DISPOSAL hoặc MANUAL_ADJUST")
        String exportType,

        @NotNull(message = "Mã thuốc không được để trống")
        @Positive(message = "Mã thuốc phải là số dương")
        Long medicineId,

        Long batchId,

        @NotNull(message = "Số lượng xuất không được để trống")
        @Min(value = 1, message = "Số lượng xuất phải lớn hơn 0")
        Integer quantity,

        @NotBlank(message = "Lý do xuất kho không được để trống")
        @Size(max = 400, message = "Lý do tối đa 400 ký tự")
        String reason,

        @Size(max = 100)
        String exportedBy
) {}
