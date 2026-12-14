package com.example.appointmentservice.repository;

import com.example.appointmentservice.entity.Appointment;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.Collection;
import java.util.List;

@Repository
public interface AppointmentRepository extends JpaRepository<Appointment, Long> {
    List<Appointment> findByPatientId(Long patientId);
    List<Appointment> findByStatus(String status);
    List<Appointment> findByStatusInAndAppointmentDateTimeBetween(Collection<String> statuses, LocalDateTime start, LocalDateTime end);
    boolean existsByDoctorIdAndAppointmentDateTimeAndStatusNot(Long doctorId, LocalDateTime appointmentDateTime, String cancelledStatus);
    boolean existsByDoctorIdAndAppointmentDateTimeAndIdNotAndStatusNot(Long doctorId, LocalDateTime appointmentDateTime, Long id, String cancelledStatus);

    @Query("""
            SELECT a FROM Appointment a
            WHERE (:keyword IS NULL OR :keyword = ''
                OR LOWER(a.doctorName) LIKE LOWER(CONCAT('%', :keyword, '%'))
                OR LOWER(a.department) LIKE LOWER(CONCAT('%', :keyword, '%'))
                OR (a.reason IS NOT NULL AND LOWER(a.reason) LIKE LOWER(CONCAT('%', :keyword, '%'))))
              AND (:status IS NULL OR :status = '' OR UPPER(a.status) = UPPER(:status))
              AND (:doctorId IS NULL OR a.doctorId = :doctorId)
              AND (:patientId IS NULL OR a.patientId = :patientId)
              AND (:fromDateTime IS NULL OR a.appointmentDateTime >= :fromDateTime)
              AND (:toDateTime IS NULL OR a.appointmentDateTime <= :toDateTime)
            """)
    Page<Appointment> searchAppointments(@Param("keyword") String keyword,
                                         @Param("status") String status,
                                         @Param("doctorId") Long doctorId,
                                         @Param("patientId") Long patientId,
                                         @Param("fromDateTime") LocalDateTime fromDateTime,
                                         @Param("toDateTime") LocalDateTime toDateTime,
                                         Pageable pageable);
}
