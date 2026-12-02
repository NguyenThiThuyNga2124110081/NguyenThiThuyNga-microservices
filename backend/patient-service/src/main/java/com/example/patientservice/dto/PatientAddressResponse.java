package com.example.patientservice.dto;

public record PatientAddressResponse(
    Long id,
    Long patientId,
    String addressLine,
    String ward,
    String district,
    String city,
    Boolean isDefault
) {}
