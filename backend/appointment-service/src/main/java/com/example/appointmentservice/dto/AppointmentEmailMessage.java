package com.example.appointmentservice.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record AppointmentEmailMessage(
        @NotBlank(message = "Tên bệnh nhân không được để trống")
        String patientName,
        @NotBlank(message = "Email không được để trống")
        @Email(message = "Email không đúng định dạng")
        String email,
        @NotBlank(message = "Tên bác sĩ không được để trống")
        String doctorName,
        @NotBlank(message = "Thời gian khám không được để trống")
        String appointmentTime,
        String note
) {}
