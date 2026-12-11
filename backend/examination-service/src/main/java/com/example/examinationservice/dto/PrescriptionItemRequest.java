package com.example.examinationservice.dto;

import jakarta.validation.constraints.*;

public record PrescriptionItemRequest(
        @NotNull(message = "Mã thuốc không được để trống")
        @Positive(message = "Mã thuốc phải là số dương")
        Long medicineId,

        @NotNull(message = "Số lượng thuốc không được để trống")
        @Min(value = 1, message = "Số lượng thuốc phải lớn hơn 0")
        Integer quantity,

        @NotBlank(message = "Liều lượng sử dụng không được để trống")
        @Size(max = 150, message = "Liều lượng tối đa 150 ký tự")
        String dosage,

        @Size(max = 350, message = "Hướng dẫn sử dụng tối đa 350 ký tự")
        String usageInstructions
) {}
