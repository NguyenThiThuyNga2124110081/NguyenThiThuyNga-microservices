package com.example.patientservice.service;

import com.example.patientservice.dto.AppointmentHistoryEvent;
import com.example.patientservice.dto.PatientAppointmentHistoryResponse;
import com.example.patientservice.entity.Patient;
import com.example.patientservice.entity.PatientAppointmentHistory;
import com.example.patientservice.exception.ResourceNotFoundException;
import com.example.patientservice.repository.PatientAppointmentHistoryRepository;
import com.example.patientservice.repository.PatientRepository;
import org.springframework.amqp.AmqpRejectAndDontRequeueException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
@Transactional
public class PatientAppointmentHistoryService {

    private final PatientAppointmentHistoryRepository historyRepository;
    private final PatientRepository patientRepository;

    public PatientAppointmentHistoryService(PatientAppointmentHistoryRepository historyRepository,
                                            PatientRepository patientRepository) {
        this.historyRepository = historyRepository;
        this.patientRepository = patientRepository;
    }

    public PatientAppointmentHistoryResponse toResponse(PatientAppointmentHistory h) {
        return new PatientAppointmentHistoryResponse(
                h.getId(),
                h.getPatient() != null ? h.getPatient().getId() : null,
                h.getPatient() != null ? h.getPatient().getFullName() : null,
                h.getAppointmentId(),
                h.getDoctorId(),
                h.getDoctorName(),
                h.getDepartment(),
                h.getAppointmentDateTime(),
                h.getStatus(),
                h.getTotalFee(),
                h.getReason(),
                h.getEventType(),
                h.getRecordedAt()
        );
    }

    public PatientAppointmentHistoryResponse recordFromEvent(AppointmentHistoryEvent event) {
        if (event == null) {
            throw new AmqpRejectAndDontRequeueException("Message lịch sử đặt lịch rỗng (null)");
        }
        if (event.appointmentId() == null || event.appointmentId() <= 0) {
            throw new AmqpRejectAndDontRequeueException("Mã lịch hẹn (appointmentId) không hợp lệ: " + event.appointmentId());
        }
        if (event.patientId() == null || event.patientId() <= 0) {
            throw new AmqpRejectAndDontRequeueException("Mã bệnh nhân (patientId) không hợp lệ: " + event.patientId());
        }
        if (event.doctorName() == null || event.doctorName().isBlank()) {
            throw new AmqpRejectAndDontRequeueException("Tên bác sĩ trong Message không được để trống");
        }
        if (event.status() == null || event.status().isBlank()) {
            throw new AmqpRejectAndDontRequeueException("Trạng thái lịch hẹn trong Message không được để trống");
        }
        if (event.totalFee() != null && event.totalFee().compareTo(BigDecimal.ZERO) < 0) {
            throw new AmqpRejectAndDontRequeueException("Tổng chi phí lịch khám không được âm: " + event.totalFee());
        }

        Patient patient = patientRepository.findById(event.patientId())
                .orElseThrow(() -> new AmqpRejectAndDontRequeueException(
                        "Không tìm thấy bệnh nhân #" + event.patientId() + " trong patient_db để ghi nhận lịch sử đặt lịch"
                ));

        String eventType = (event.eventType() != null && !event.eventType().isBlank())
                ? event.eventType().trim()
                : "APPOINTMENT_CREATED";
        LocalDateTime recordedAt = event.occurredAt() != null ? event.occurredAt() : LocalDateTime.now();

        if ("APPOINTMENT_CREATED".equalsIgnoreCase(eventType)) {
            var existingCreated = historyRepository.findFirstByAppointmentIdAndEventTypeAndStatusOrderByRecordedAtDesc(
                    event.appointmentId(), "APPOINTMENT_CREATED", event.status());
            if (existingCreated.isPresent()) {
                return toResponse(existingCreated.get());
            }
        } else if (event.occurredAt() != null
                && historyRepository.existsByAppointmentIdAndEventTypeAndStatusAndRecordedAt(
                        event.appointmentId(), eventType, event.status(), recordedAt)) {
            return historyRepository.findFirstByAppointmentIdAndEventTypeAndStatusOrderByRecordedAtDesc(
                    event.appointmentId(), eventType, event.status())
                    .map(this::toResponse)
                    .orElseGet(() -> toResponse(historyRepository.findByAppointmentIdOrderByRecordedAtDesc(event.appointmentId()).get(0)));
        }

        PatientAppointmentHistory record = new PatientAppointmentHistory();
        record.setPatient(patient);
        record.setAppointmentId(event.appointmentId());
        record.setDoctorId(event.doctorId());
        record.setDoctorName(event.doctorName());
        record.setDepartment(event.department());
        record.setAppointmentDateTime(event.appointmentDateTime());
        record.setStatus(event.status());
        record.setTotalFee(event.totalFee() != null ? event.totalFee() : BigDecimal.ZERO);
        record.setReason(event.reason());
        record.setEventType(eventType);
        record.setRecordedAt(recordedAt);

        PatientAppointmentHistory saved = historyRepository.save(record);
        return toResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<PatientAppointmentHistoryResponse> getAll() {
        return historyRepository.findAllByOrderByRecordedAtDesc()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public PatientAppointmentHistoryResponse getById(Long id) {
        PatientAppointmentHistory history = historyRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy lịch sử đặt lịch với ID: " + id));
        return toResponse(history);
    }

    public void delete(Long id) {
        if (!historyRepository.existsById(id)) {
            throw new ResourceNotFoundException("Không tìm thấy lịch sử đặt lịch với ID: " + id);
        }
        historyRepository.deleteById(id);
    }

    @Transactional(readOnly = true)
    public List<PatientAppointmentHistoryResponse> getByPatientId(Long patientId) {
        if (!patientRepository.existsById(patientId)) {
            throw new ResourceNotFoundException("Không tìm thấy bệnh nhân với ID: " + patientId);
        }
        return historyRepository.findByPatientIdOrderByRecordedAtDesc(patientId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<PatientAppointmentHistoryResponse> getByAppointmentId(Long appointmentId) {
        return historyRepository.findByAppointmentIdOrderByRecordedAtDesc(appointmentId)
                .stream()
                .map(this::toResponse)
                .toList();
    }
}
