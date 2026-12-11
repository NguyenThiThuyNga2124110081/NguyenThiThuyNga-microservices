package com.example.examinationservice.repository;

import com.example.examinationservice.entity.Examination;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ExaminationRepository extends JpaRepository<Examination, Long> {
    List<Examination> findAllByOrderByExaminationDateDesc();
    List<Examination> findByPatientIdOrderByExaminationDateDesc(Long patientId);
    boolean existsByAppointmentId(Long appointmentId);

    @Query("""
            SELECT e FROM Examination e
            WHERE (:keyword IS NULL OR :keyword = ''
                OR LOWER(e.patientName) LIKE LOWER(CONCAT('%', :keyword, '%'))
                OR LOWER(e.doctorName) LIKE LOWER(CONCAT('%', :keyword, '%'))
                OR (e.diagnosis IS NOT NULL AND LOWER(e.diagnosis) LIKE LOWER(CONCAT('%', :keyword, '%'))))
              AND (:status IS NULL OR :status = '' OR UPPER(e.status) = UPPER(:status))
              AND (:patientId IS NULL OR e.patientId = :patientId)
              AND (:doctorId IS NULL OR e.doctorId = :doctorId)
            """)
    Page<Examination> searchExaminations(@Param("keyword") String keyword,
                                         @Param("status") String status,
                                         @Param("patientId") Long patientId,
                                         @Param("doctorId") Long doctorId,
                                         Pageable pageable);
}
