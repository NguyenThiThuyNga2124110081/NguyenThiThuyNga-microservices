package com.example.appointmentservice.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

public record AppointmentNoteRequest(
    @NotNull(message = "Mã lịch hẹn không được để trống")
    @Positive(message = "Mã lịch hẹn phải là số nguyên dương")
    Long appointmentId,

    @NotBlank(message = "Nội dung ghi chú không được để trống")
    @Size(max = 1000, message = "Ghi chú tối đa 1000 ký tự")
    String note,

    @Size(max = 100, message = "Tên người tạo tối đa 100 ký tự")
    String createdBy
) {}
