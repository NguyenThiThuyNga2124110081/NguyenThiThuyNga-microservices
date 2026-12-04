package com.example.appointmentservice.service;

import com.example.appointmentservice.dto.AppointmentDetailRequest;
import com.example.appointmentservice.dto.AppointmentDetailResponse;
import com.example.appointmentservice.entity.Appointment;
import com.example.appointmentservice.entity.AppointmentDetail;
import com.example.appointmentservice.exception.ResourceNotFoundException;
import com.example.appointmentservice.repository.AppointmentDetailRepository;
import com.example.appointmentservice.repository.AppointmentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@Transactional
public class AppointmentDetailService {

    private final AppointmentDetailRepository detailRepository;
    private final AppointmentRepository appointmentRepository;

    public AppointmentDetailService(AppointmentDetailRepository detailRepository, AppointmentRepository appointmentRepository) {
        this.detailRepository = detailRepository;
        this.appointmentRepository = appointmentRepository;
    }

    public AppointmentDetailResponse toResponse(AppointmentDetail d) {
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

    @Transactional(readOnly = true)
    public List<AppointmentDetailResponse> getAll() {
        return detailRepository.findAll().stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public AppointmentDetailResponse getById(Long id) {
        AppointmentDetail detail = detailRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy chi tiết lịch hẹn với ID: " + id));
        return toResponse(detail);
    }

    @Transactional(readOnly = true)
    public List<AppointmentDetailResponse> getByAppointmentId(Long appointmentId) {
        return detailRepository.findByAppointmentId(appointmentId).stream().map(this::toResponse).toList();
    }

    public AppointmentDetailResponse create(AppointmentDetailRequest request) {
        Appointment appointment = appointmentRepository.findById(request.appointmentId())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy lịch hẹn với ID: " + request.appointmentId()));

        AppointmentDetail detail = new AppointmentDetail(
                null,
                appointment,
                request.medicalServiceId(),
                request.quantity() != null ? request.quantity() : 1,
                request.symptoms(),
                request.consultationType(),
                request.estimatedDurationMinutes() != null ? request.estimatedDurationMinutes() : 30,
                request.fee().doubleValue()
        );
        return toResponse(detailRepository.save(detail));
    }

    public AppointmentDetailResponse update(Long id, AppointmentDetailRequest request) {
        AppointmentDetail existing = detailRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy chi tiết lịch hẹn với ID: " + id));

        existing.setMedicalServiceId(request.medicalServiceId());
        existing.setConsultationType(request.consultationType());
        if (request.quantity() != null) existing.setQuantity(request.quantity());
        if (request.estimatedDurationMinutes() != null) existing.setEstimatedDurationMinutes(request.estimatedDurationMinutes());
        existing.setSymptoms(request.symptoms());
        existing.setFee(request.fee().doubleValue());

        return toResponse(detailRepository.save(existing));
    }

    public void delete(Long id) {
        AppointmentDetail existing = detailRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy chi tiết lịch hẹn với ID: " + id));
        detailRepository.delete(existing);
    }
}
