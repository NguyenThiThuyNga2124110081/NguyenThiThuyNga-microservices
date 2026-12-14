package com.example.examinationservice.service;

import com.example.examinationservice.client.PatientClient;
import com.example.examinationservice.dto.MedicalRecordRequest;
import com.example.examinationservice.dto.MedicalRecordResponse;
import com.example.examinationservice.dto.PageResponse;
import com.example.examinationservice.dto.PatientDTO;
import com.example.examinationservice.entity.MedicalRecord;
import com.example.examinationservice.exception.ResourceNotFoundException;
import com.example.examinationservice.repository.ExaminationRepository;
import com.example.examinationservice.repository.MedicalRecordRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Service
@Transactional
public class MedicalRecordService {

    private final MedicalRecordRepository repository;
    private final ExaminationRepository examinationRepository;
    private final PatientClient patientClient;

    public MedicalRecordService(MedicalRecordRepository repository,
                                ExaminationRepository examinationRepository,
                                PatientClient patientClient) {
        this.repository = repository;
        this.examinationRepository = examinationRepository;
        this.patientClient = patientClient;
    }

    public MedicalRecordResponse toResponse(MedicalRecord r) {
        return new MedicalRecordResponse(
                r.getId(), r.getRecordCode(), r.getPatientId(), r.getPatientName(),
                r.getExaminationId(), r.getChiefComplaint(), r.getVitalSigns(),
                r.getSummary(), r.getRecommendations(), r.getFollowUpDate(),
                r.getCreatedAt(), r.getUpdatedAt()
        );
    }

    @Transactional(readOnly = true)
    public List<MedicalRecordResponse> getAll() {
        return repository.findAllByOrderByCreatedAtDesc().stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public PageResponse<MedicalRecordResponse> search(String keyword, Long patientId, int page, int size) {
        Pageable pageable = PageRequest.of(Math.max(0, page), Math.max(1, Math.min(size, 100)), Sort.by("createdAt").descending());
        Page<MedicalRecord> result = repository.searchRecords(keyword != null ? keyword.trim() : null, patientId, pageable);
        return new PageResponse<>(
                result.getContent().stream().map(this::toResponse).toList(),
                result.getNumber(), result.getSize(),
                result.getTotalElements(), result.getTotalPages(), result.isLast()
        );
    }

    @Transactional(readOnly = true)
    public MedicalRecordResponse getById(Long id) {
        return toResponse(repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy hồ sơ bệnh án ID: " + id)));
    }

    @Transactional(readOnly = true)
    public List<MedicalRecordResponse> getByPatientId(Long patientId) {
        return repository.findByPatientIdOrderByCreatedAtDesc(patientId).stream().map(this::toResponse).toList();
    }

    public MedicalRecordResponse create(MedicalRecordRequest request) {
        PatientDTO patient = patientClient.getById(request.patientId());
        if (request.examinationId() != null && !examinationRepository.existsById(request.examinationId())) {
            throw new ResourceNotFoundException("Không tìm thấy phiếu khám ID: " + request.examinationId());
        }
        MedicalRecord record = new MedicalRecord();
        record.setRecordCode("HSBA-" + LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMddHHmmss")) + "-" + patient.id());
        record.setPatientId(patient.id());
        record.setPatientName(patient.fullName());
        record.setExaminationId(request.examinationId());
        record.setChiefComplaint(request.chiefComplaint());
        record.setVitalSigns(request.vitalSigns());
        record.setSummary(request.summary().trim());
        record.setRecommendations(request.recommendations());
        record.setFollowUpDate(request.followUpDate());
        return toResponse(repository.save(record));
    }

    public MedicalRecordResponse update(Long id, MedicalRecordRequest request) {
        MedicalRecord record = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy hồ sơ bệnh án ID: " + id));
        record.setChiefComplaint(request.chiefComplaint());
        record.setVitalSigns(request.vitalSigns());
        record.setSummary(request.summary().trim());
        record.setRecommendations(request.recommendations());
        record.setFollowUpDate(request.followUpDate());
        return toResponse(repository.save(record));
    }

    public void delete(Long id) {
        MedicalRecord record = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy hồ sơ bệnh án ID: " + id));
        repository.delete(record);
    }
}
