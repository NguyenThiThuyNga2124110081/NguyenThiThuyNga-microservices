package com.example.appointmentservice.service;

import com.example.appointmentservice.dto.AppointmentNoteRequest;
import com.example.appointmentservice.dto.AppointmentNoteResponse;
import com.example.appointmentservice.entity.Appointment;
import com.example.appointmentservice.entity.AppointmentNote;
import com.example.appointmentservice.exception.ResourceNotFoundException;
import com.example.appointmentservice.repository.AppointmentNoteRepository;
import com.example.appointmentservice.repository.AppointmentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class AppointmentNoteService {

    private final AppointmentNoteRepository noteRepository;
    private final AppointmentRepository appointmentRepository;

    public AppointmentNoteService(AppointmentNoteRepository noteRepository, AppointmentRepository appointmentRepository) {
        this.noteRepository = noteRepository;
        this.appointmentRepository = appointmentRepository;
    }

    public AppointmentNoteResponse toResponse(AppointmentNote n) {
        return new AppointmentNoteResponse(
                n.getId(),
                n.getAppointment() != null ? n.getAppointment().getId() : null,
                n.getNote(),
                n.getCreatedBy(),
                n.getCreatedAt()
        );
    }

    @Transactional(readOnly = true)
    public List<AppointmentNoteResponse> getAll() {
        return noteRepository.findAll().stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public AppointmentNoteResponse getById(Long id) {
        AppointmentNote note = noteRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy ghi chú với ID: " + id));
        return toResponse(note);
    }

    @Transactional(readOnly = true)
    public List<AppointmentNoteResponse> getByAppointmentId(Long appointmentId) {
        return noteRepository.findByAppointmentId(appointmentId).stream().map(this::toResponse).toList();
    }

    public AppointmentNoteResponse create(AppointmentNoteRequest request) {
        Appointment appointment = appointmentRepository.findById(request.appointmentId())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy lịch hẹn với ID: " + request.appointmentId()));

        AppointmentNote note = new AppointmentNote(
                null,
                appointment,
                request.note(),
                request.createdBy(),
                null
        );
        return toResponse(noteRepository.save(note));
    }

    public AppointmentNoteResponse update(Long id, AppointmentNoteRequest request) {
        AppointmentNote existing = noteRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy ghi chú với ID: " + id));

        existing.setNote(request.note());
        if (request.createdBy() != null) {
            existing.setCreatedBy(request.createdBy());
        }
        return toResponse(noteRepository.save(existing));
    }

    public void delete(Long id) {
        AppointmentNote existing = noteRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy ghi chú với ID: " + id));
        noteRepository.delete(existing);
    }
}
