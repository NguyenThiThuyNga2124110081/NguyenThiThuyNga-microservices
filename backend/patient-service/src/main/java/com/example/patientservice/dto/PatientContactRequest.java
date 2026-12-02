package com.example.patientservice.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

public record PatientContactRequest(
    @NotNull(message = "Mã bệnh nhân không được để trống")
    @Positive(message = "Mã bệnh nhân phải là số nguyên dương")
    Long patientId,

    @NotBlank(message = "Tên người liên hệ không được để trống")
    @Size(max = 100, message = "Tên người liên hệ tối đa 100 ký tự")
    String contactName,

    @NotBlank(message = "Mối quan hệ không được để trống")
    @Size(max = 50, message = "Mối quan hệ tối đa 50 ký tự")
    String relationship,

    @NotBlank(message = "Số điện thoại không được để trống")
    @Pattern(regexp = "^(0|\\+84)[0-9]{9,10}$", message = "Số điện thoại không đúng định dạng")
    String phoneNumber,

    @Email(message = "Email không đúng định dạng")
    @Size(max = 100, message = "Email tối đa 100 ký tự")
    String email,

    Boolean isEmergency
) {}
