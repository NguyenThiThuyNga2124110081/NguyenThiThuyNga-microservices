package com.example.examinationservice.dto;

import java.time.LocalDateTime;

public record ExaminationNoteResponse(
        Long id,
        Long examinationId,
        String authorName,
        String noteContent,
        LocalDateTime createdAt
) {}
