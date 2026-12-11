package com.example.examinationservice.repository;

import com.example.examinationservice.entity.ExaminationNote;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ExaminationNoteRepository extends JpaRepository<ExaminationNote, Long> {
    List<ExaminationNote> findByExamination_IdOrderByCreatedAtDesc(Long examinationId);
}
