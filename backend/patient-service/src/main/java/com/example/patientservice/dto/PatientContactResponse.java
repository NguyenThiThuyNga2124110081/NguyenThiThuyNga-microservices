package com.example.patientservice.dto;

public record PatientContactResponse(
    Long id,
    Long patientId,
    String contactName,
    String relationship,
    String phoneNumber,
    String email,
    Boolean isEmergency
) {}
