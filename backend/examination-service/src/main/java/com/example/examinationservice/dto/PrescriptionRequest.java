package com.example.examinationservice.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.time.LocalDate;
import java.util.List;

public record PrescriptionRequest(
        @NotNull(message = "Mã phiếu khám không được để trống")
        @Positive(message = "Mã phiếu khám phải là số dương")
        Long examinationId,

        LocalDate followUpDate,

        @Size(max = 500, message = "Ghi chú đơn thuốc tối đa 500 ký tự")
        String notes,

        @NotEmpty(message = "Đơn thuốc phải có ít nhất một loại thuốc")
        List<@NotNull @Valid PrescriptionItemRequest> items
) {}
