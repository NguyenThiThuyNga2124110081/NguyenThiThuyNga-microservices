package com.example.examinationservice.repository;

import com.example.examinationservice.entity.MedicalRecord;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MedicalRecordRepository extends JpaRepository<MedicalRecord, Long> {
    List<MedicalRecord> findAllByOrderByCreatedAtDesc();
    List<MedicalRecord> findByPatientIdOrderByCreatedAtDesc(Long patientId);
    boolean existsByExaminationId(Long examinationId);
    boolean existsByRecordCodeIgnoreCase(String recordCode);
}
