package com.example.examinationservice.dto;

import java.time.LocalDate;

public record PatientDTO(Long id, String fullName, LocalDate dateOfBirth, String gender, String phoneNumber, String email) {}
