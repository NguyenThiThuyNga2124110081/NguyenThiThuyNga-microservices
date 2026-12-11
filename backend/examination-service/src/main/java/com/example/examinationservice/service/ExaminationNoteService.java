package com.example.examinationservice.service;

import com.example.examinationservice.dto.ExaminationNoteRequest;
import com.example.examinationservice.dto.ExaminationNoteResponse;
import com.example.examinationservice.entity.Examination;
import com.example.examinationservice.entity.ExaminationNote;
import com.example.examinationservice.exception.ResourceNotFoundException;
import com.example.examinationservice.repository.ExaminationNoteRepository;
import com.example.examinationservice.repository.ExaminationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class ExaminationNoteService {

    private final ExaminationNoteRepository repository;
    private final ExaminationRepository examinationRepository;

    public ExaminationNoteService(ExaminationNoteRepository repository, ExaminationRepository examinationRepository) {
        this.repository = repository;
        this.examinationRepository = examinationRepository;
    }

    public ExaminationNoteResponse toResponse(ExaminationNote n) {
        return new ExaminationNoteResponse(
                n.getId(),
                n.getExamination() != null ? n.getExamination().getId() : null,
                n.getAuthorName(),
                n.getNoteContent(),
                n.getCreatedAt()
        );
    }

    @Transactional(readOnly = true)
    public List<ExaminationNoteResponse> getByExaminationId(Long examinationId) {
        return repository.findByExamination_IdOrderByCreatedAtDesc(examinationId).stream().map(this::toResponse).toList();
    }

    public ExaminationNoteResponse create(ExaminationNoteRequest request) {
        Examination exam = examinationRepository.findById(request.examinationId())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy phiếu khám ID: " + request.examinationId()));
        ExaminationNote note = new ExaminationNote();
        note.setExamination(exam);
        note.setAuthorName(request.authorName().trim());
        note.setNoteContent(request.noteContent().trim());
        return toResponse(repository.save(note));
    }

    public void delete(Long id) {
        ExaminationNote n = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy ghi chú khám bệnh ID: " + id));
        repository.delete(n);
    }
}
