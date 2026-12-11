package com.example.examinationservice.repository;

import com.example.examinationservice.entity.Prescription;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface PrescriptionRepository extends JpaRepository<Prescription, Long> {
    List<Prescription> findAllByOrderByCreatedAtDesc();
    List<Prescription> findByPatientIdOrderByCreatedAtDesc(Long patientId);
    List<Prescription> findByExaminationIdOrderByCreatedAtDesc(Long examinationId);
    boolean existsByExaminationId(Long examinationId);

    @Query("""
            SELECT p FROM Prescription p
            WHERE (:keyword IS NULL OR :keyword = ''
                OR LOWER(p.patientName) LIKE LOWER(CONCAT('%', :keyword, '%'))
                OR LOWER(p.doctorName) LIKE LOWER(CONCAT('%', :keyword, '%')))
              AND (:status IS NULL OR :status = '' OR UPPER(p.status) = UPPER(:status))
              AND (:patientId IS NULL OR p.patientId = :patientId)
            """)
    Page<Prescription> searchPrescriptions(@Param("keyword") String keyword,
                                           @Param("status") String status,
                                           @Param("patientId") Long patientId,
                                           Pageable pageable);
}
