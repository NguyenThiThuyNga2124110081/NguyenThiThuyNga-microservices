package com.example.appointmentservice.dto;

import java.time.LocalDateTime;

public record AppointmentReminderEvent(
        Long appointmentId,
        Long patientId,
        String doctorName,
        String department,
        LocalDateTime appointmentDateTime,
        String status,
        String reminderMessage,
        LocalDateTime sentAt
) {}
