package com.example.examinationservice.repository;

import com.example.examinationservice.entity.Diagnosis;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface DiagnosisRepository extends JpaRepository<Diagnosis, Long> {
    List<Diagnosis> findByExamination_Id(Long examinationId);
}
