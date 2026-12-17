package com.example.examinationservice.service;

import com.example.examinationservice.client.AppointmentClient;
import com.example.examinationservice.client.DoctorClient;
import com.example.examinationservice.client.PatientClient;
import com.example.examinationservice.dto.*;
import com.example.examinationservice.entity.Examination;
import com.example.examinationservice.exception.BusinessException;
import com.example.examinationservice.exception.DuplicateResourceException;
import com.example.examinationservice.exception.ResourceNotFoundException;
import com.example.examinationservice.messaging.ExaminationEventProducer;
import com.example.examinationservice.repository.DiagnosisRepository;
import com.example.examinationservice.repository.ExaminationRepository;
import com.example.examinationservice.repository.MedicalRecordRepository;
import com.example.examinationservice.repository.PrescriptionRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
@Transactional
public class ExaminationService {

    private final ExaminationRepository repository;
    private final PrescriptionRepository prescriptionRepository;
    private final MedicalRecordRepository medicalRecordRepository;
    private final DiagnosisRepository diagnosisRepository;
    private final PatientClient patientClient;
    private final DoctorClient doctorClient;
    private final AppointmentClient appointmentClient;
    private final ExaminationEventProducer eventProducer;

    public ExaminationService(ExaminationRepository repository,
                              PrescriptionRepository prescriptionRepository,
                              MedicalRecordRepository medicalRecordRepository,
                              DiagnosisRepository diagnosisRepository,
                              PatientClient patientClient,
                              DoctorClient doctorClient,
                              AppointmentClient appointmentClient,
                              ExaminationEventProducer eventProducer) {
        this.repository = repository;
        this.prescriptionRepository = prescriptionRepository;
        this.medicalRecordRepository = medicalRecordRepository;
        this.diagnosisRepository = diagnosisRepository;
        this.patientClient = patientClient;
        this.doctorClient = doctorClient;
        this.appointmentClient = appointmentClient;
        this.eventProducer = eventProducer;
    }

    public ExaminationResponse toResponse(Examination e) {
        return new ExaminationResponse(
                e.getId(), e.getAppointmentId(), e.getPatientId(), e.getPatientName(),
                e.getDoctorId(), e.getDoctorName(), e.getDepartment(), e.getExaminationDate(),
                e.getSymptoms(), e.getDiagnosis(), e.getConclusion(), e.getTreatmentPlan(),
                e.getConsultationFee(), e.getStatus(), e.getCreatedAt(), e.getUpdatedAt()
        );
    }

    private void publishCompletedAfterCommit(Examination e) {
        ExaminationCompletedEvent event = new ExaminationCompletedEvent(
                e.getId(), e.getAppointmentId(), e.getPatientId(), e.getPatientName(),
                e.getDoctorId(), e.getDoctorName(), e.getDepartment(),
                e.getConsultationFee(), e.getStatus(), LocalDateTime.now()
        );
        if (TransactionSynchronizationManager.isSynchronizationActive()) {
            TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
                @Override
                public void afterCommit() {
                    eventProducer.sendExaminationCompleted(event);
                }
            });
        } else {
            eventProducer.sendExaminationCompleted(event);
        }
    }

    @Transactional(readOnly = true)
    public List<ExaminationResponse> getAll() {
        return repository.findAllByOrderByExaminationDateDesc().stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public PageResponse<ExaminationResponse> search(String keyword, String status, Long patientId, Long doctorId,
                                                    int page, int size, String sortBy, String sortDir) {
        Sort sort = "asc".equalsIgnoreCase(sortDir)
                ? Sort.by(sortBy != null && !sortBy.isBlank() ? sortBy : "examinationDate").ascending()
                : Sort.by(sortBy != null && !sortBy.isBlank() ? sortBy : "examinationDate").descending();
        Pageable pageable = PageRequest.of(Math.max(0, page), Math.max(1, Math.min(size, 100)), sort);
        Page<Examination> result = repository.searchExaminations(keyword, status, patientId, doctorId, pageable);
        return new PageResponse<>(
                result.getContent().stream().map(this::toResponse).toList(),
                result.getNumber(), result.getSize(),
                result.getTotalElements(), result.getTotalPages(), result.isLast()
        );
    }

    @Transactional(readOnly = true)
    public ExaminationResponse getById(Long id) {
        return toResponse(repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy phiếu khám với ID: " + id)));
    }

    @Transactional(readOnly = true)
    public List<ExaminationResponse> getByPatientId(Long patientId) {
        return repository.findByPatientIdOrderByExaminationDateDesc(patientId).stream().map(this::toResponse).toList();
    }

    public ExaminationResponse create(ExaminationRequest request) {
        PatientDTO patient = patientClient.getById(request.patientId());
        DoctorDTO doctor = doctorClient.getById(request.doctorId());
        if (!Boolean.TRUE.equals(doctor.isActive())) {
            throw new BusinessException("Bác sĩ '" + doctor.fullName() + "' hiện không hoạt động", HttpStatus.CONFLICT);
        }

        AppointmentDTO linkedAppointment = null;
        if (request.appointmentId() != null) {
            if (repository.existsByAppointmentId(request.appointmentId())) {
                throw new DuplicateResourceException("Lịch hẹn #" + request.appointmentId() + " đã được lập phiếu khám trước đó");
            }
            linkedAppointment = appointmentClient.getById(request.appointmentId());
            if ("CANCELLED".equalsIgnoreCase(linkedAppointment.status())) {
                throw new BusinessException("Không thể lập phiếu khám cho lịch hẹn đã hủy", HttpStatus.CONFLICT);
            }
            if ("COMPLETED".equalsIgnoreCase(linkedAppointment.status())) {
                throw new BusinessException("Lịch hẹn #" + request.appointmentId() + " đã hoàn thành khám trước đó", HttpStatus.CONFLICT);
            }
            if (!linkedAppointment.patientId().equals(request.patientId())) {
                throw new BusinessException("Mã bệnh nhân không khớp với lịch hẹn #" + request.appointmentId(), HttpStatus.BAD_REQUEST);
            }
        }

        Examination exam = new Examination();
        exam.setAppointmentId(request.appointmentId());
        exam.setPatientId(patient.id());
        exam.setPatientName(patient.fullName());
        exam.setDoctorId(doctor.id());
        exam.setDoctorName(doctor.fullName());
        exam.setDepartment(doctor.specialty());
        exam.setExaminationDate(request.examinationDate() != null ? request.examinationDate() : LocalDateTime.now());
        exam.setSymptoms(request.symptoms().trim());
        exam.setDiagnosis(request.diagnosis());
        exam.setConclusion(request.conclusion());
        exam.setTreatmentPlan(request.treatmentPlan());
        exam.setConsultationFee(request.consultationFee() != null
                ? request.consultationFee()
                : (doctor.consultationFee() != null ? doctor.consultationFee() : BigDecimal.ZERO));
        exam.setStatus(request.status() != null ? request.status() : "IN_PROGRESS");

        Examination saved = repository.save(exam);
        if ("COMPLETED".equalsIgnoreCase(saved.getStatus())) {
            if (saved.getAppointmentId() != null) {
                appointmentClient.updateStatus(saved.getAppointmentId(), "COMPLETED", doctor.fullName(), "Hoàn thành khám bệnh");
            }
            publishCompletedAfterCommit(saved);
        } else if (saved.getAppointmentId() != null && linkedAppointment != null
                && !"CHECKED_IN".equalsIgnoreCase(linkedAppointment.status())) {
            appointmentClient.updateStatus(saved.getAppointmentId(), "CHECKED_IN", doctor.fullName(), "Bắt đầu tiếp nhận khám bệnh");
        }
        return toResponse(saved);
    }

    public ExaminationResponse update(Long id, ExaminationRequest request) {
        Examination existing = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy phiếu khám với ID: " + id));
        if ("CANCELLED".equalsIgnoreCase(existing.getStatus())) {
            throw new BusinessException("Không thể chỉnh sửa phiếu khám đã hủy", HttpStatus.CONFLICT);
        }

        existing.setSymptoms(request.symptoms().trim());
        existing.setDiagnosis(request.diagnosis());
        existing.setConclusion(request.conclusion());
        existing.setTreatmentPlan(request.treatmentPlan());
        if (request.consultationFee() != null) existing.setConsultationFee(request.consultationFee());

        String previousStatus = existing.getStatus();
        if (request.status() != null && !request.status().isBlank()) {
            existing.setStatus(request.status().toUpperCase());
        }

        Examination saved = repository.save(existing);
        if (!"COMPLETED".equalsIgnoreCase(previousStatus) && "COMPLETED".equalsIgnoreCase(saved.getStatus())) {
            if (saved.getAppointmentId() != null) {
                appointmentClient.updateStatus(saved.getAppointmentId(), "COMPLETED", saved.getDoctorName(), "Hoàn thành khám bệnh");
            }
            publishCompletedAfterCommit(saved);
        }
        return toResponse(saved);
    }

    public ExaminationResponse complete(Long id) {
        Examination existing = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy phiếu khám với ID: " + id));
        if ("COMPLETED".equalsIgnoreCase(existing.getStatus())) {
            return toResponse(existing);
        }
        if ("CANCELLED".equalsIgnoreCase(existing.getStatus())) {
            throw new BusinessException("Không thể hoàn thành phiếu khám đã hủy", HttpStatus.CONFLICT);
        }
        if (existing.getDiagnosis() == null || existing.getDiagnosis().isBlank()) {
            throw new BusinessException("Vui lòng nhập chẩn đoán trước khi hoàn thành phiếu khám", HttpStatus.BAD_REQUEST);
        }
        existing.setStatus("COMPLETED");
        Examination saved = repository.save(existing);
        if (saved.getAppointmentId() != null) {
            appointmentClient.updateStatus(saved.getAppointmentId(), "COMPLETED", saved.getDoctorName(), "Hoàn thành khám bệnh");
        }
        publishCompletedAfterCommit(saved);
        return toResponse(saved);
    }

    public void delete(Long id) {
        Examination existing = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy phiếu khám với ID: " + id));
        boolean hasLinked = prescriptionRepository.existsByExaminationId(id)
                || medicalRecordRepository.existsByExaminationId(id)
                || !diagnosisRepository.findByExamination_Id(id).isEmpty();
        if ("COMPLETED".equalsIgnoreCase(existing.getStatus()) && hasLinked) {
            throw new BusinessException("Không thể xóa phiếu khám đã hoàn thành vì đang có chẩn đoán, hồ sơ bệnh án hoặc đơn thuốc liên quan", HttpStatus.CONFLICT);
        }
        repository.delete(existing);
    }
}
