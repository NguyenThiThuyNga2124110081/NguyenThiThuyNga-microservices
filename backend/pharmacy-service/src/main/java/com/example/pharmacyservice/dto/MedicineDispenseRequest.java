package com.example.pharmacyservice.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import java.util.List;

public record MedicineDispenseRequest(
        Long prescriptionId,
        Long examinationId,
        Long patientId,

        @NotBlank(message = "Tên bệnh nhân không được để trống")
        String patientName,

        @NotBlank(message = "Tên dược sĩ thực hiện không được để trống")
        String pharmacistName,

        String notes,

        @NotEmpty(message = "Phiếu xuất thuốc phải có ít nhất một loại thuốc")
        List<@NotNull @Valid MedicineDispenseItemRequest> items
) {}
