package com.example.examinationservice.repository;

import com.example.examinationservice.entity.MedicalRecord;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface MedicalRecordRepository extends JpaRepository<MedicalRecord, Long> {
    List<MedicalRecord> findAllByOrderByCreatedAtDesc();
    List<MedicalRecord> findByPatientIdOrderByCreatedAtDesc(Long patientId);
    boolean existsByExaminationId(Long examinationId);
    boolean existsByRecordCodeIgnoreCase(String recordCode);

    @Query("""
            SELECT r FROM MedicalRecord r
            WHERE (:keyword IS NULL OR :keyword = ''
                OR LOWER(r.recordCode) LIKE LOWER(CONCAT('%', :keyword, '%'))
                OR LOWER(r.patientName) LIKE LOWER(CONCAT('%', :keyword, '%'))
                OR LOWER(r.summary) LIKE LOWER(CONCAT('%', :keyword, '%')))
              AND (:patientId IS NULL OR r.patientId = :patientId)
            """)
    Page<MedicalRecord> searchRecords(@Param("keyword") String keyword,
                                      @Param("patientId") Long patientId,
                                      Pageable pageable);
}
