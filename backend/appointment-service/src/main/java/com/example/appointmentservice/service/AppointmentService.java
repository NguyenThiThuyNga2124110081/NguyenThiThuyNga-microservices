package com.example.appointmentservice.service;

import com.example.appointmentservice.client.DoctorClient;
import com.example.appointmentservice.client.PatientClient;
import com.example.appointmentservice.dto.*;
import com.example.appointmentservice.entity.Appointment;
import com.example.appointmentservice.entity.AppointmentDetail;
import com.example.appointmentservice.entity.AppointmentStatusHistory;
import com.example.appointmentservice.exception.BusinessException;
import com.example.appointmentservice.exception.DuplicateResourceException;
import com.example.appointmentservice.exception.ResourceNotFoundException;
import com.example.appointmentservice.messaging.AppointmentHistoryProducer;
import com.example.appointmentservice.repository.AppointmentDetailRepository;
import com.example.appointmentservice.repository.AppointmentNoteRepository;
import com.example.appointmentservice.repository.AppointmentRepository;
import com.example.appointmentservice.repository.AppointmentStatusHistoryRepository;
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
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Service
@Transactional
public class AppointmentService {

    private static final LocalTime CLINIC_OPEN = LocalTime.of(7, 0);
    private static final LocalTime CLINIC_CLOSE = LocalTime.of(21, 0);

    private static final Map<String, Set<String>> ALLOWED_TRANSITIONS = Map.of(
            "PENDING", Set.of("CONFIRMED", "CHECKED_IN", "CANCELLED"),
            "CONFIRMED", Set.of("CHECKED_IN", "COMPLETED", "CANCELLED"),
            "CHECKED_IN", Set.of("COMPLETED", "CANCELLED"),
            "COMPLETED", Set.of(),
            "CANCELLED", Set.of()
    );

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

    private void publishAfterCommit(AppointmentHistoryEvent event) {
        if (TransactionSynchronizationManager.isSynchronizationActive()) {
            TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
                @Override
                public void afterCommit() {
                    appointmentHistoryProducer.sendAppointmentHistoryEvent(event);
                }
            });
        } else {
            appointmentHistoryProducer.sendAppointmentHistoryEvent(event);
        }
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
    public PageResponse<AppointmentResponse> search(String keyword, String status, Long doctorId, Long patientId,
                                                    LocalDate date, int page, int size, String sortBy, String sortDir) {
        Sort sort = "asc".equalsIgnoreCase(sortDir)
                ? Sort.by(sortBy != null && !sortBy.isBlank() ? sortBy : "appointmentDateTime").ascending()
                : Sort.by(sortBy != null && !sortBy.isBlank() ? sortBy : "appointmentDateTime").descending();
        Pageable pageable = PageRequest.of(Math.max(0, page), Math.max(1, Math.min(size, 100)), sort);
        LocalDateTime fromDateTime = date != null ? date.atStartOfDay() : null;
        LocalDateTime toDateTime = date != null ? date.atTime(LocalTime.MAX) : null;

        Page<Appointment> result = appointmentRepository.searchAppointments(
                keyword != null ? keyword.trim() : null,
                status != null ? status.trim() : null,
                doctorId,
                patientId,
                fromDateTime,
                toDateTime,
                pageable
        );
        return new PageResponse<>(
                result.getContent().stream().map(this::toResponse).toList(),
                result.getNumber(),
                result.getSize(),
                result.getTotalElements(),
                result.getTotalPages(),
                result.isLast()
        );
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

    private void validateAppointmentTiming(Long doctorId, Long scheduleId, LocalDateTime dateTime, Long excludeAppointmentId) {
        if (dateTime.isBefore(LocalDateTime.now().minusMinutes(5))) {
            throw new BusinessException("Không thể đặt lịch khám vào thời gian trong quá khứ", HttpStatus.BAD_REQUEST);
        }
        LocalTime time = dateTime.toLocalTime();
        if (scheduleId != null) {
            DoctorScheduleDTO schedule = doctorClient.getScheduleById(scheduleId);
            if (schedule.doctorId() != null && !schedule.doctorId().equals(doctorId)) {
                throw new BusinessException("Ca trực #" + scheduleId + " không thuộc bác sĩ đã chọn", HttpStatus.BAD_REQUEST);
            }
            if (schedule.workDate() != null && schedule.workDate().isBefore(LocalDate.now())) {
                throw new BusinessException("Lịch khám ngày " + schedule.workDate() + " đã hết hạn, không thể đặt lịch", HttpStatus.BAD_REQUEST);
            }
            if (schedule.workDate() != null && !schedule.workDate().equals(dateTime.toLocalDate())) {
                throw new BusinessException("Ngày hẹn (" + dateTime.toLocalDate() + ") không khớp với ngày làm việc của ca trực (" + schedule.workDate() + ")", HttpStatus.BAD_REQUEST);
            }
            if (schedule.startTime() != null && schedule.endTime() != null
                    && (time.isBefore(schedule.startTime()) || time.isAfter(schedule.endTime()))) {
                throw new BusinessException("Giờ hẹn " + time + " nằm ngoài khung giờ ca trực (" + schedule.startTime() + " - " + schedule.endTime() + ")", HttpStatus.BAD_REQUEST);
            }
            if (!"AVAILABLE".equalsIgnoreCase(schedule.status())) {
                throw new BusinessException("Lịch khám của bác sĩ không khả dụng (Trạng thái: " + schedule.status() + ")", HttpStatus.CONFLICT);
            }
        } else if (time.isBefore(CLINIC_OPEN) || time.isAfter(CLINIC_CLOSE)) {
            throw new BusinessException("Không thể đặt lịch ngoài giờ làm việc phòng khám (07:00 - 21:00)", HttpStatus.BAD_REQUEST);
        }

        boolean slotConflict = excludeAppointmentId == null
                ? appointmentRepository.existsByDoctorIdAndAppointmentDateTimeAndStatusNot(doctorId, dateTime, "CANCELLED")
                : appointmentRepository.existsByDoctorIdAndAppointmentDateTimeAndIdNotAndStatusNot(doctorId, dateTime, excludeAppointmentId, "CANCELLED");
        if (slotConflict) {
            throw new DuplicateResourceException("Bác sĩ đã có lịch hẹn vào khung giờ " + dateTime + ", vui lòng chọn giờ khác");
        }
    }

    @Transactional
    public AppointmentResponse createAppointment(AppointmentRequest request) {
        // 1. Gọi Patient Service kiểm tra thông tin bệnh nhân
        patientClient.getById(request.patientId());

        // 2. Gọi Doctor Service kiểm tra thông tin bác sĩ và trạng thái hoạt động
        DoctorResponse doctor = doctorClient.getById(request.doctorId());
        if (!Boolean.TRUE.equals(doctor.isActive())) {
            throw new BusinessException("Bác sĩ '" + doctor.fullName() + "' hiện không hoạt động, không thể đặt lịch khám", HttpStatus.CONFLICT);
        }

        String doctorName = (request.doctorName() == null || request.doctorName().isBlank())
                ? doctor.fullName()
                : request.doctorName();
        String department = (request.department() == null || request.department().isBlank())
                ? doctor.specialty()
                : request.department();

        // 3. Kiểm tra thời gian trong quá khứ, giờ làm việc ca trực và trùng khung giờ bác sĩ
        validateAppointmentTiming(request.doctorId(), request.doctorScheduleId(), request.appointmentDateTime(), null);

        // 4. Khởi tạo tổng chi phí = phí khám bác sĩ + tổng phí các dịch vụ khám
        BigDecimal totalFee = (doctor.consultationFee() != null) ? doctor.consultationFee() : BigDecimal.ZERO;
        String status = (request.status() == null || request.status().isBlank()) ? "PENDING" : request.status().toUpperCase();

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
                throw new BusinessException("Dịch vụ khám '" + medicalService.name() + "' hiện tạm ngừng cung cấp", HttpStatus.CONFLICT);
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

        // 6. Giữ chỗ trên Doctor Service sau khi toàn bộ dữ liệu hợp lệ
        if (request.doctorScheduleId() != null) {
            doctorClient.bookSlot(request.doctorScheduleId());
        }

        // 7. Lưu Appointment + AppointmentDetails + StatusHistory vào SQL Server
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

        // 8. Giao tiếp bất đồng bộ qua RabbitMQ chỉ sau khi transaction SQL Server commit thành công
        publishAfterCommit(new AppointmentHistoryEvent(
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
                LocalDateTime.now()
        ));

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
        if ("COMPLETED".equalsIgnoreCase(existing.getStatus()) || "CANCELLED".equalsIgnoreCase(existing.getStatus())) {
            throw new BusinessException("Không thể chỉnh sửa lịch hẹn đã hoàn thành hoặc đã hủy", HttpStatus.CONFLICT);
        }

        if (request.patientId() != null && !request.patientId().equals(existing.getPatientId())) {
            patientClient.getById(request.patientId());
            existing.setPatientId(request.patientId());
        }

        DoctorResponse doctor = doctorClient.getById(request.doctorId());
        if (!Boolean.TRUE.equals(doctor.isActive())) {
            throw new BusinessException("Bác sĩ '" + doctor.fullName() + "' hiện không hoạt động", HttpStatus.CONFLICT);
        }

        if (!request.appointmentDateTime().equals(existing.getAppointmentDateTime())
                || !request.doctorId().equals(existing.getDoctorId())) {
            validateAppointmentTiming(request.doctorId(), request.doctorScheduleId(), request.appointmentDateTime(), id);
        }

        existing.setDoctorId(request.doctorId());
        existing.setDoctorName(doctor.fullName());
        existing.setDepartment(doctor.specialty());

        if (request.doctorScheduleId() != null) {
            existing.setDoctorScheduleId(request.doctorScheduleId());
        }

        existing.setAppointmentDateTime(request.appointmentDateTime());
        if (request.status() != null && !request.status().isBlank()) {
            existing.setStatus(request.status().toUpperCase());
        }
        existing.setReason(request.reason());

        Appointment updated = appointmentRepository.save(existing);
        return toResponse(updated);
    }

    public AppointmentResponse updateStatus(Long id, AppointmentStatusRequest request) {
        Appointment existing = getEntityById(id);
        String oldStatus = existing.getStatus() != null ? existing.getStatus().toUpperCase() : "PENDING";
        String newStatus = request.status().toUpperCase();

        if (oldStatus.equals(newStatus)) {
            return toResponse(existing);
        }
        Set<String> allowed = ALLOWED_TRANSITIONS.getOrDefault(oldStatus, Set.of());
        if (!allowed.contains(newStatus)) {
            throw new BusinessException("Không thể chuyển trạng thái lịch hẹn từ '" + oldStatus + "' sang '" + newStatus + "'", HttpStatus.CONFLICT);
        }

        if ("CANCELLED".equals(newStatus) && existing.getDoctorScheduleId() != null) {
            try {
                doctorClient.releaseSlot(existing.getDoctorScheduleId());
            } catch (Exception ignored) {}
        }

        existing.setStatus(newStatus);
        Appointment saved = appointmentRepository.save(existing);

        AppointmentStatusHistory history = new AppointmentStatusHistory(
                null,
                saved,
                oldStatus,
                newStatus,
                null,
                (request.changedBy() != null && !request.changedBy().isBlank()) ? request.changedBy() : "Quản trị viên",
                (request.changeReason() != null && !request.changeReason().isBlank()) ? request.changeReason() : "Cập nhật trạng thái lịch hẹn"
        );
        statusHistoryRepository.save(history);

        publishAfterCommit(new AppointmentHistoryEvent(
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
                LocalDateTime.now()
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
        if ("COMPLETED".equalsIgnoreCase(existing.getStatus()) || "CHECKED_IN".equalsIgnoreCase(existing.getStatus())) {
            throw new BusinessException("Không thể xóa lịch hẹn đã tiếp nhận hoặc đã hoàn thành khám để bảo toàn lịch sử", HttpStatus.CONFLICT);
        }
        if (!"CANCELLED".equalsIgnoreCase(existing.getStatus()) && existing.getDoctorScheduleId() != null) {
            try {
                doctorClient.releaseSlot(existing.getDoctorScheduleId());
            } catch (Exception ignored) {}
        }
        appointmentDetailRepository.deleteAll(appointmentDetailRepository.findByAppointmentId(id));
        appointmentNoteRepository.deleteAll(appointmentNoteRepository.findByAppointmentId(id));
        statusHistoryRepository.deleteAll(statusHistoryRepository.findByAppointmentId(id));
        appointmentRepository.delete(existing);
    }
}
