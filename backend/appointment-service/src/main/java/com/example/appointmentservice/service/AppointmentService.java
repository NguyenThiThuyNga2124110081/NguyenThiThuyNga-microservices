package com.example.appointmentservice.service;

import com.example.appointmentservice.dto.AppointmentRequest;
import com.example.appointmentservice.dto.AppointmentResponse;
import com.example.appointmentservice.entity.Appointment;
import com.example.appointmentservice.exception.ResourceNotFoundException;
import com.example.appointmentservice.repository.AppointmentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class AppointmentService {

    private final AppointmentRepository appointmentRepository;

    public AppointmentService(AppointmentRepository appointmentRepository) {
        this.appointmentRepository = appointmentRepository;
    }

    public AppointmentResponse toResponse(Appointment appointment) {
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

    public AppointmentResponse create(AppointmentRequest request) {
        String doctorName = (request.doctorName() == null || request.doctorName().isBlank())
                ? "Bác sĩ chuyên khoa"
                : request.doctorName();
        String department = (request.department() == null || request.department().isBlank())
                ? "Khoa Khám bệnh"
                : request.department();
        String status = (request.status() == null || request.status().isBlank())
                ? "PENDING"
                : request.status();

        Appointment appointment = new Appointment(
                null,
                request.patientId(),
                request.doctorId(),
                request.doctorScheduleId(),
                doctorName,
                department,
                request.appointmentDateTime(),
                status,
                request.reason()
        );
        Appointment saved = appointmentRepository.save(appointment);
        return toResponse(saved);
    }

    public AppointmentResponse update(Long id, AppointmentRequest request) {
        Appointment existing = getEntityById(id);

        if (request.patientId() != null) {
            existing.setPatientId(request.patientId());
        }
        if (request.doctorId() != null) {
            existing.setDoctorId(request.doctorId());
        }
        if (request.doctorScheduleId() != null) {
            existing.setDoctorScheduleId(request.doctorScheduleId());
        }
        if (request.doctorName() != null && !request.doctorName().isBlank()) {
            existing.setDoctorName(request.doctorName());
        }
        if (request.department() != null) {
            existing.setDepartment(request.department());
        }
        existing.setAppointmentDateTime(request.appointmentDateTime());
        if (request.status() != null && !request.status().isBlank()) {
            existing.setStatus(request.status());
        }
        existing.setReason(request.reason());

        Appointment updated = appointmentRepository.save(existing);
        return toResponse(updated);
    }

    public void delete(Long id) {
        Appointment existing = getEntityById(id);
        appointmentRepository.delete(existing);
    }
}
