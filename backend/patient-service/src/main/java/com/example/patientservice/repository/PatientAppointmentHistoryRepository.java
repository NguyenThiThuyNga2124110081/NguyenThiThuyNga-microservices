package com.example.patientservice.repository;

import com.example.patientservice.entity.PatientAppointmentHistory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface PatientAppointmentHistoryRepository extends JpaRepository<PatientAppointmentHistory, Long> {
    List<PatientAppointmentHistory> findAllByOrderByRecordedAtDesc();
    List<PatientAppointmentHistory> findByPatientIdOrderByRecordedAtDesc(Long patientId);
    List<PatientAppointmentHistory> findByAppointmentIdOrderByRecordedAtDesc(Long appointmentId);
    boolean existsByPatientId(Long patientId);
    Optional<PatientAppointmentHistory> findFirstByAppointmentIdAndEventTypeAndStatusOrderByRecordedAtDesc(
            Long appointmentId, String eventType, String status);
    boolean existsByAppointmentIdAndEventTypeAndStatusAndRecordedAt(
            Long appointmentId, String eventType, String status, LocalDateTime recordedAt);
}
