package com.example.patientservice.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

public record PatientAddressRequest(
    @NotNull(message = "Mã bệnh nhân không được để trống")
    @Positive(message = "Mã bệnh nhân phải là số nguyên dương")
    Long patientId,

    @NotBlank(message = "Địa chỉ chi tiết không được để trống")
    @Size(max = 255, message = "Địa chỉ tối đa 255 ký tự")
    String addressLine,

    @Size(max = 100, message = "Phường/Xã tối đa 100 ký tự")
    String ward,

    @Size(max = 100, message = "Quận/Huyện tối đa 100 ký tự")
    String district,

    @NotBlank(message = "Tỉnh/Thành phố không được để trống")
    @Size(max = 100, message = "Tỉnh/Thành phố tối đa 100 ký tự")
    String city,

    Boolean isDefault
) {}
