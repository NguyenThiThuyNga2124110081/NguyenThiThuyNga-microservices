package com.example.examinationservice.dto;

import jakarta.validation.constraints.*;

public record ExaminationNoteRequest(
        @NotNull(message = "Mã phiếu khám không được để trống")
        @Positive(message = "Mã phiếu khám phải là số dương")
        Long examinationId,

        @NotBlank(message = "Người ghi chú không được để trống")
        @Size(max = 120) String authorName,

        @NotBlank(message = "Nội dung ghi chú không được để trống")
        @Size(max = 600) String noteContent
) {}
