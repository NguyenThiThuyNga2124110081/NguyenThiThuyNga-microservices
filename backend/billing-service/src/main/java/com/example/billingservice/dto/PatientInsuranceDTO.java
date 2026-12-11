package com.example.billingservice.dto;

import java.time.LocalDate;

public record PatientInsuranceDTO(Long id, Long patientId, String insuranceNumber, String providerName,
                                  Integer coveragePercent, LocalDate validFrom, LocalDate validTo, Boolean isActive) {}
