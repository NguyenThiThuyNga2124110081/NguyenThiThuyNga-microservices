package com.example.pharmacyservice.dto;

public record PrescriptionDTO(
        Long id,
        Long examinationId,
        Long patientId,
        String patientName,
        String status
) {}
