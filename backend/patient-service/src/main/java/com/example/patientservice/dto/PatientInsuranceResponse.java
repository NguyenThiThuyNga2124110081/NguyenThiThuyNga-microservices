package com.example.patientservice.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;

public record PatientInsuranceResponse(
        Long id,
        Long patientId,
        String patientName,
        String insuranceNumber,
        String providerName,
        Integer coveragePercent,
        LocalDate validFrom,
        LocalDate validTo,
        Boolean isActive,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {}
