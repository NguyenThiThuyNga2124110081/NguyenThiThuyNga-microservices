package com.example.examinationservice.service;

import com.example.examinationservice.dto.DiagnosisRequest;
import com.example.examinationservice.dto.DiagnosisResponse;
import com.example.examinationservice.entity.Diagnosis;
import com.example.examinationservice.entity.Examination;
import com.example.examinationservice.exception.ResourceNotFoundException;
import com.example.examinationservice.repository.DiagnosisRepository;
import com.example.examinationservice.repository.ExaminationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class DiagnosisService {

    private final DiagnosisRepository repository;
    private final ExaminationRepository examinationRepository;

    public DiagnosisService(DiagnosisRepository repository, ExaminationRepository examinationRepository) {
        this.repository = repository;
        this.examinationRepository = examinationRepository;
    }

    public DiagnosisResponse toResponse(Diagnosis d) {
        return new DiagnosisResponse(
                d.getId(),
                d.getExamination() != null ? d.getExamination().getId() : null,
                d.getIcdCode(),
                d.getDiseaseName(),
                d.getDiagnosisType(),
                d.getNotes(),
                d.getCreatedAt()
        );
    }

    @Transactional(readOnly = true)
    public List<DiagnosisResponse> getByExaminationId(Long examinationId) {
        return repository.findByExamination_Id(examinationId).stream().map(this::toResponse).toList();
    }

    public DiagnosisResponse create(DiagnosisRequest request) {
        Examination exam = examinationRepository.findById(request.examinationId())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy phiếu khám ID: " + request.examinationId()));
        Diagnosis d = new Diagnosis();
        d.setExamination(exam);
        d.setIcdCode(request.icdCode());
        d.setDiseaseName(request.diseaseName().trim());
        d.setDiagnosisType(request.diagnosisType() != null ? request.diagnosisType() : "PRIMARY");
        d.setNotes(request.notes());
        return toResponse(repository.save(d));
    }

    public void delete(Long id) {
        Diagnosis d = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy chẩn đoán ID: " + id));
        repository.delete(d);
    }
}
