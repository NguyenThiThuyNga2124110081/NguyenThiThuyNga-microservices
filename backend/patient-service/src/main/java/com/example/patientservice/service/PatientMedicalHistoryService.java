package com.example.patientservice.service;

import com.example.patientservice.dto.PatientMedicalHistoryRequest;
import com.example.patientservice.dto.PatientMedicalHistoryResponse;
import com.example.patientservice.entity.Patient;
import com.example.patientservice.entity.PatientMedicalHistory;
import com.example.patientservice.exception.ResourceNotFoundException;
import com.example.patientservice.repository.PatientMedicalHistoryRepository;
import com.example.patientservice.repository.PatientRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class PatientMedicalHistoryService {

    private final PatientMedicalHistoryRepository patientMedicalHistoryRepository;
    private final PatientRepository patientRepository;

    public PatientMedicalHistoryService(PatientMedicalHistoryRepository patientMedicalHistoryRepository, PatientRepository patientRepository) {
        this.patientMedicalHistoryRepository = patientMedicalHistoryRepository;
        this.patientRepository = patientRepository;
    }

    public PatientMedicalHistoryResponse toResponse(PatientMedicalHistory h) {
        return new PatientMedicalHistoryResponse(
                h.getId(),
                h.getPatient() != null ? h.getPatient().getId() : null,
                h.getConditionName(),
                h.getDiagnosedDate(),
                h.getTreatment(),
                h.getNotes(),
                h.getRecordedAt()
        );
    }

    @Transactional(readOnly = true)
    public List<PatientMedicalHistoryResponse> getAll() {
        return patientMedicalHistoryRepository.findAll().stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public PatientMedicalHistoryResponse getById(Long id) {
        PatientMedicalHistory history = patientMedicalHistoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy tiền sử bệnh án với ID: " + id));
        return toResponse(history);
    }

    @Transactional(readOnly = true)
    public List<PatientMedicalHistoryResponse> getByPatientId(Long patientId) {
        return patientMedicalHistoryRepository.findByPatient_Id(patientId).stream().map(this::toResponse).toList();
    }

    public PatientMedicalHistoryResponse create(PatientMedicalHistoryRequest request) {
        Patient patient = patientRepository.findById(request.patientId())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy bệnh nhân với ID: " + request.patientId()));

        PatientMedicalHistory history = new PatientMedicalHistory(
                null,
                patient,
                request.conditionName(),
                request.diagnosedDate(),
                request.treatment(),
                request.notes()
        );
        return toResponse(patientMedicalHistoryRepository.save(history));
    }

    public PatientMedicalHistoryResponse update(Long id, PatientMedicalHistoryRequest request) {
        PatientMedicalHistory existing = patientMedicalHistoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy tiền sử bệnh án với ID: " + id));

        if (!request.patientId().equals(existing.getPatient().getId())) {
            Patient patient = patientRepository.findById(request.patientId())
                    .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy bệnh nhân với ID: " + request.patientId()));
            existing.setPatient(patient);
        }

        existing.setConditionName(request.conditionName());
        existing.setDiagnosedDate(request.diagnosedDate());
        existing.setTreatment(request.treatment());
        existing.setNotes(request.notes());

        return toResponse(patientMedicalHistoryRepository.save(existing));
    }

    public void delete(Long id) {
        PatientMedicalHistory existing = patientMedicalHistoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy tiền sử bệnh án với ID: " + id));
        patientMedicalHistoryRepository.delete(existing);
    }
}
