package com.example.patientservice.repository;

import com.example.patientservice.entity.PatientAppointmentHistory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PatientAppointmentHistoryRepository extends JpaRepository<PatientAppointmentHistory, Long> {
    List<PatientAppointmentHistory> findAllByOrderByRecordedAtDesc();
    List<PatientAppointmentHistory> findByPatientIdOrderByRecordedAtDesc(Long patientId);
    List<PatientAppointmentHistory> findByAppointmentIdOrderByRecordedAtDesc(Long appointmentId);
}
