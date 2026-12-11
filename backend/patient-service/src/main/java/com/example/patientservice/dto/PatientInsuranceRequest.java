package com.example.patientservice.dto;

import jakarta.validation.constraints.*;
import java.time.LocalDate;

public record PatientInsuranceRequest(
        @NotNull(message = "Mã bệnh nhân không được để trống")
        @Positive(message = "Mã bệnh nhân phải là số dương")
        Long patientId,

        @NotBlank(message = "Số thẻ bảo hiểm y tế không được để trống")
        @Size(max = 50, message = "Số thẻ bảo hiểm không vượt quá 50 ký tự")
        String insuranceNumber,

        @NotBlank(message = "Tên đơn vị phát hành bảo hiểm không được để trống")
        @Size(max = 150, message = "Tên đơn vị phát hành tối đa 150 ký tự")
        String providerName,

        @NotNull(message = "Tỷ lệ chi trả (%) không được để trống")
        @Min(value = 0, message = "Tỷ lệ chi trả tối thiểu là 0%")
        @Max(value = 100, message = "Tỷ lệ chi trả tối đa là 100%")
        Integer coveragePercent,

        @NotNull(message = "Ngày bắt đầu hiệu lực không được để trống")
        LocalDate validFrom,

        @NotNull(message = "Ngày hết hạn không được để trống")
        LocalDate validTo,

        Boolean isActive
) {}
