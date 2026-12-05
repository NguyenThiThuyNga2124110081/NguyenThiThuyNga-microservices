package com.example.appointmentservice.service;

import com.example.appointmentservice.client.DoctorClient;
import com.example.appointmentservice.client.PatientClient;
import com.example.appointmentservice.dto.*;
import com.example.appointmentservice.entity.Appointment;
import com.example.appointmentservice.entity.AppointmentDetail;
import com.example.appointmentservice.entity.AppointmentStatusHistory;
import com.example.appointmentservice.exception.ResourceNotFoundException;
import com.example.appointmentservice.messaging.AppointmentHistoryProducer;
import com.example.appointmentservice.repository.AppointmentDetailRepository;
import com.example.appointmentservice.repository.AppointmentNoteRepository;
import com.example.appointmentservice.repository.AppointmentRepository;
import com.example.appointmentservice.repository.AppointmentStatusHistoryRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Service
@Transactional
public class AppointmentService {

    private final AppointmentRepository appointmentRepository;
    private final AppointmentDetailRepository appointmentDetailRepository;
    private final AppointmentNoteRepository appointmentNoteRepository;
    private final AppointmentStatusHistoryRepository statusHistoryRepository;
    private final PatientClient patientClient;
    private final DoctorClient doctorClient;
    private final AppointmentHistoryProducer appointmentHistoryProducer;

    public AppointmentService(AppointmentRepository appointmentRepository,
                              AppointmentDetailRepository appointmentDetailRepository,
                              AppointmentNoteRepository appointmentNoteRepository,
                              AppointmentStatusHistoryRepository statusHistoryRepository,
                              PatientClient patientClient,
                              DoctorClient doctorClient,
                              AppointmentHistoryProducer appointmentHistoryProducer) {
        this.appointmentRepository = appointmentRepository;
        this.appointmentDetailRepository = appointmentDetailRepository;
        this.appointmentNoteRepository = appointmentNoteRepository;
        this.statusHistoryRepository = statusHistoryRepository;
        this.patientClient = patientClient;
        this.doctorClient = doctorClient;
        this.appointmentHistoryProducer = appointmentHistoryProducer;
    }

    private AppointmentDetailResponse toDetailResponse(AppointmentDetail d) {
        return new AppointmentDetailResponse(
                d.getId(),
                d.getMedicalServiceId(),
                d.getConsultationType(),
                d.getQuantity(),
                d.getEstimatedDurationMinutes(),
                d.getSymptoms(),
                d.getFee() != null ? BigDecimal.valueOf(d.getFee()) : BigDecimal.ZERO
        );
    }

    public AppointmentResponse toResponse(Appointment appointment) {
        List<AppointmentDetailResponse> detailResponses = appointmentDetailRepository
                .findByAppointmentId(appointment.getId())
                .stream()
                .map(this::toDetailResponse)
                .toList();

        return new AppointmentResponse(
                appointment.getId(),
                appointment.getPatientId(),
                appointment.getDoctorId(),
                appointment.getDoctorScheduleId(),
                appointment.getDoctorName(),
                appointment.getDepartment(),
                appointment.getAppointmentDateTime(),
                appointment.getStatus(),
                appointment.getReason(),
                appointment.getTotalFee(),
                detailResponses,
                appointment.getCreatedAt(),
                appointment.getUpdatedAt()
        );
    }

    @Transactional(readOnly = true)
    public List<AppointmentResponse> getAll() {
        return appointmentRepository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public AppointmentResponse getById(Long id) {
        Appointment appointment = appointmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy lịch hẹn với ID: " + id));
        return toResponse(appointment);
    }

    @Transactional(readOnly = true)
    public Appointment getEntityById(Long id) {
        return appointmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy lịch hẹn với ID: " + id));
    }

    @Transactional(readOnly = true)
    public List<AppointmentResponse> getByPatientId(Long patientId) {
        return appointmentRepository.findByPatientId(patientId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public DoctorResponse getDoctor(Long doctorId) {
        return doctorClient.getById(doctorId);
    }

    @Transactional(readOnly = true)
    public AppointmentWithPatientResponse getWithPatient(Long id) {
        Appointment appointment = getEntityById(id);
        PatientDTO patient = patientClient.getById(appointment.getPatientId());
        return new AppointmentWithPatientResponse(
                appointment.getId(),
                appointment.getPatientId(),
                appointment.getDoctorName(),
                appointment.getDepartment(),
                appointment.getAppointmentDateTime(),
                appointment.getStatus(),
                appointment.getReason(),
                appointment.getCreatedAt(),
                appointment.getUpdatedAt(),
                patient
        );
    }

    @Transactional(readOnly = true)
    public AppointmentFullDetailsResponse getFullDetails(Long id) {
        Appointment app = getEntityById(id);
        PatientDTO patient = null;
        try {
            patient = patientClient.getById(app.getPatientId());
        } catch (Exception ignored) {}

        DoctorResponse doctor = null;
        if (app.getDoctorId() != null) {
            try {
                doctor = doctorClient.getById(app.getDoctorId());
            } catch (Exception ignored) {}
        }

        DoctorScheduleDTO schedule = null;
        if (app.getDoctorScheduleId() != null) {
            try {
                schedule = doctorClient.getScheduleById(app.getDoctorScheduleId());
            } catch (Exception ignored) {}
        }

        return new AppointmentFullDetailsResponse(
                app.getId(),
                app.getPatientId(),
                app.getDoctorId(),
                app.getDoctorScheduleId(),
                app.getDoctorName(),
                app.getDepartment(),
                app.getAppointmentDateTime(),
                app.getStatus(),
                app.getReason(),
                app.getCreatedAt(),
                app.getUpdatedAt(),
                patient,
                doctor,
                schedule
        );
    }

    @Transactional
    public AppointmentResponse createAppointment(AppointmentRequest request) {
        // 1. Gọi Patient Service kiểm tra thông tin bệnh nhân
        patientClient.getById(request.patientId());

        // 2. Gọi Doctor Service kiểm tra thông tin bác sĩ và trạng thái hoạt động
        DoctorResponse doctor = doctorClient.getById(request.doctorId());
        if (!Boolean.TRUE.equals(doctor.isActive())) {
            throw new IllegalArgumentException("Bác sĩ '" + doctor.fullName() + "' hiện không hoạt động, không thể đặt lịch khám");
        }

        String doctorName = (request.doctorName() == null || request.doctorName().isBlank())
                ? doctor.fullName()
                : request.doctorName();
        String department = (request.department() == null || request.department().isBlank())
                ? doctor.specialty()
                : request.department();

        // 3. Nếu có lịch trực (doctorScheduleId), kiểm tra lịch trống và chưa hết hạn
        if (request.doctorScheduleId() != null) {
            DoctorScheduleDTO schedule = doctorClient.getScheduleById(request.doctorScheduleId());
            if (schedule.doctorId() != null && !schedule.doctorId().equals(request.doctorId())) {
                throw new IllegalArgumentException("Ca trực #" + request.doctorScheduleId() + " không thuộc bác sĩ đã chọn");
            }
            if (schedule.workDate() != null && schedule.workDate().isBefore(java.time.LocalDate.now())) {
                throw new IllegalArgumentException("Lịch khám ngày " + schedule.workDate() + " đã hết hạn, không thể đặt lịch");
            }
            if (!"AVAILABLE".equalsIgnoreCase(schedule.status())) {
                throw new IllegalArgumentException("Lịch khám của bác sĩ không khả dụng (Trạng thái: " + schedule.status() + ")");
            }
        }

        // 4. Khởi tạo tổng chi phí = phí khám bác sĩ + tổng phí các dịch vụ khám
        BigDecimal totalFee = (doctor.consultationFee() != null) ? doctor.consultationFee() : BigDecimal.ZERO;
        String status = (request.status() == null || request.status().isBlank()) ? "PENDING" : request.status();

        Appointment appointment = new Appointment(
                null,
                request.patientId(),
                request.doctorId(),
                request.doctorScheduleId(),
                doctorName,
                department,
                request.appointmentDateTime(),
                status,
                request.reason(),
                BigDecimal.ZERO
        );

        List<AppointmentDetail> detailEntities = new ArrayList<>();

        // 5. Duyệt danh sách dịch vụ khám, gọi Doctor Service lấy thông tin & giá từng dịch vụ
        for (AppointmentServiceItemRequest item : request.items()) {
            MedicalServiceDTO medicalService = doctorClient.getMedicalServiceById(item.medicalServiceId());
            if (!Boolean.TRUE.equals(medicalService.isActive())) {
                throw new IllegalArgumentException("Dịch vụ khám '" + medicalService.name() + "' hiện tạm ngừng cung cấp");
            }

            BigDecimal amount = medicalService.price()
                    .multiply(BigDecimal.valueOf(item.quantity()));

            totalFee = totalFee.add(amount);

            int unitDuration = (medicalService.durationMinutes() != null) ? medicalService.durationMinutes() : 30;
            AppointmentDetail detail = new AppointmentDetail(
                    null,
                    appointment,
                    medicalService.id(),
                    item.quantity(),
                    item.symptoms(),
                    medicalService.name(),
                    unitDuration * item.quantity(),
                    amount.doubleValue()
            );
            detailEntities.add(detail);
        }

        // 6. Chỉ giữ chỗ trên Doctor Service sau khi toàn bộ dữ liệu dịch vụ khám hợp lệ
        if (request.doctorScheduleId() != null) {
            doctorClient.bookSlot(request.doctorScheduleId());
        }

        // 7. Cập nhật tổng chi phí và lưu Appointment + AppointmentDetails + StatusHistory vào SQL Server
        appointment.setTotalFee(totalFee);
        Appointment savedAppointment = appointmentRepository.save(appointment);
        List<AppointmentDetail> savedDetails = appointmentDetailRepository.saveAll(detailEntities);

        AppointmentStatusHistory history = new AppointmentStatusHistory(
                null,
                savedAppointment,
                null,
                savedAppointment.getStatus(),
                null,
                "Hệ thống",
                "Khởi tạo lịch khám mới qua quy trình liên Microservices"
        );
        statusHistoryRepository.save(history);

        // 8. Giao tiếp bất đồng bộ (Lab 04 - Câu D): Gửi sự kiện sang Patient Service ghi nhận lịch sử đặt lịch khám
        appointmentHistoryProducer.sendAppointmentHistoryEvent(new AppointmentHistoryEvent(
                savedAppointment.getId(),
                savedAppointment.getPatientId(),
                savedAppointment.getDoctorId(),
                savedAppointment.getDoctorName(),
                savedAppointment.getDepartment(),
                savedAppointment.getAppointmentDateTime(),
                savedAppointment.getStatus(),
                savedAppointment.getTotalFee(),
                savedAppointment.getReason(),
                "APPOINTMENT_CREATED",
                java.time.LocalDateTime.now()
        ));

        // 9. Chuyển đổi sang AppointmentResponse và trả về
        List<AppointmentDetailResponse> detailResponses = savedDetails.stream()
                .map(this::toDetailResponse)
                .toList();

        return new AppointmentResponse(
                savedAppointment.getId(),
                savedAppointment.getPatientId(),
                savedAppointment.getDoctorId(),
                savedAppointment.getDoctorScheduleId(),
                savedAppointment.getDoctorName(),
                savedAppointment.getDepartment(),
                savedAppointment.getAppointmentDateTime(),
                savedAppointment.getStatus(),
                savedAppointment.getReason(),
                savedAppointment.getTotalFee(),
                detailResponses,
                savedAppointment.getCreatedAt(),
                savedAppointment.getUpdatedAt()
        );
    }

    public AppointmentResponse update(Long id, AppointmentRequest request) {
        Appointment existing = getEntityById(id);

        if (request.patientId() != null && !request.patientId().equals(existing.getPatientId())) {
            patientClient.getById(request.patientId());
            existing.setPatientId(request.patientId());
        }

        DoctorResponse doctor = doctorClient.getById(request.doctorId());
        existing.setDoctorId(request.doctorId());
        existing.setDoctorName(doctor.fullName());
        existing.setDepartment(doctor.specialty());

        if (request.doctorScheduleId() != null) {
            existing.setDoctorScheduleId(request.doctorScheduleId());
        }

        existing.setAppointmentDateTime(request.appointmentDateTime());
        if (request.status() != null && !request.status().isBlank()) {
            existing.setStatus(request.status());
        }
        existing.setReason(request.reason());

        Appointment updated = appointmentRepository.save(existing);
        return toResponse(updated);
    }

    public AppointmentResponse updateStatus(Long id, AppointmentStatusRequest request) {
        Appointment existing = getEntityById(id);
        String oldStatus = existing.getStatus();
        existing.setStatus(request.status());
        Appointment saved = appointmentRepository.save(existing);

        AppointmentStatusHistory history = new AppointmentStatusHistory(
                null,
                saved,
                oldStatus,
                request.status(),
                null,
                (request.changedBy() != null && !request.changedBy().isBlank()) ? request.changedBy() : "Quản trị viên",
                (request.changeReason() != null && !request.changeReason().isBlank()) ? request.changeReason() : "Cập nhật trạng thái lịch hẹn"
        );
        statusHistoryRepository.save(history);

        appointmentHistoryProducer.sendAppointmentHistoryEvent(new AppointmentHistoryEvent(
                saved.getId(),
                saved.getPatientId(),
                saved.getDoctorId(),
                saved.getDoctorName(),
                saved.getDepartment(),
                saved.getAppointmentDateTime(),
                saved.getStatus(),
                saved.getTotalFee(),
                saved.getReason(),
                "APPOINTMENT_STATUS_UPDATED",
                java.time.LocalDateTime.now()
        ));

        return toResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<AppointmentStatusHistoryResponse> getStatusHistories(Long appointmentId) {
        getEntityById(appointmentId);
        return statusHistoryRepository.findByAppointmentId(appointmentId)
                .stream()
                .map(h -> new AppointmentStatusHistoryResponse(
                        h.getId(),
                        h.getAppointment() != null ? h.getAppointment().getId() : null,
                        h.getPreviousStatus(),
                        h.getNewStatus(),
                        h.getChangedAt(),
                        h.getChangedBy(),
                        h.getChangeReason()
                ))
                .toList();
    }

    public void delete(Long id) {
        Appointment existing = getEntityById(id);
        appointmentDetailRepository.deleteAll(appointmentDetailRepository.findByAppointmentId(id));
        appointmentNoteRepository.deleteAll(appointmentNoteRepository.findByAppointmentId(id));
        statusHistoryRepository.deleteAll(statusHistoryRepository.findByAppointmentId(id));
        appointmentRepository.delete(existing);
    }
}
