package com.example.examinationservice.dto;

import java.math.BigDecimal;

public record DoctorDTO(Long id, String fullName, String specialty, String phoneNumber, String email, BigDecimal consultationFee, Boolean isActive) {}
