package com.example.doctorservice.dto;

import java.time.LocalDateTime;

public record EmployeeResponse(
        Long id,
        String employeeCode,
        String fullName,
        String role,
        String department,
        String phoneNumber,
        String email,
        String username,
        String accountStatus,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {}
