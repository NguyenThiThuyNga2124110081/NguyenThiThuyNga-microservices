package com.example.doctorservice.service;

import com.example.doctorservice.dto.DoctorRequest;
import com.example.doctorservice.dto.DoctorResponse;
import com.example.doctorservice.dto.PageResponse;
import com.example.doctorservice.entity.Doctor;
import com.example.doctorservice.exception.BusinessException;
import com.example.doctorservice.exception.ResourceNotFoundException;
import com.example.doctorservice.repository.DoctorRepository;
import com.example.doctorservice.repository.DoctorScheduleRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

@Service
@Transactional
public class DoctorService {

    private final DoctorRepository doctorRepository;
    private final DoctorScheduleRepository scheduleRepository;

    public DoctorService(DoctorRepository doctorRepository, DoctorScheduleRepository scheduleRepository) {
        this.doctorRepository = doctorRepository;
        this.scheduleRepository = scheduleRepository;
    }

    public DoctorResponse toResponse(Doctor doctor) {
        return new DoctorResponse(
                doctor.getId(),
                doctor.getFullName(),
                doctor.getSpecialty(),
                doctor.getPhoneNumber(),
                doctor.getEmail(),
                doctor.getConsultationFee(),
                doctor.getIsActive(),
                doctor.getCreatedAt(),
                doctor.getUpdatedAt()
        );
    }

    @Transactional(readOnly = true)
    public List<DoctorResponse> getAll() {
        return doctorRepository.findAll().stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public PageResponse<DoctorResponse> search(String keyword, String specialty, Boolean isActive,
                                               int page, int size, String sortBy, String sortDir) {
        Sort sort = "asc".equalsIgnoreCase(sortDir)
                ? Sort.by(sortBy != null && !sortBy.isBlank() ? sortBy : "id").ascending()
                : Sort.by(sortBy != null && !sortBy.isBlank() ? sortBy : "id").descending();
        Pageable pageable = PageRequest.of(Math.max(0, page), Math.max(1, Math.min(size, 100)), sort);
        Page<Doctor> result = doctorRepository.searchDoctors(
                keyword != null ? keyword.trim() : null,
                specialty != null ? specialty.trim() : null,
                isActive,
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
    public DoctorResponse getById(Long id) {
        Doctor doctor = doctorRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy bác sĩ với ID: " + id));
        return toResponse(doctor);
    }

    @Transactional(readOnly = true)
    public Map<String, Object> checkStatus(Long id) {
        return doctorRepository.findById(id)
                .map(d -> Map.<String, Object>of(
                        "exists", true,
                        "doctorId", d.getId(),
                        "fullName", d.getFullName(),
                        "specialty", d.getSpecialty(),
                        "isActive", Boolean.TRUE.equals(d.getIsActive())
                ))
                .orElseGet(() -> Map.of("exists", false, "doctorId", id, "isActive", false));
    }

    @Transactional(readOnly = true)
    public Doctor getEntityById(Long id) {
        return doctorRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy bác sĩ với ID: " + id));
    }

    @Transactional(readOnly = true)
    public List<DoctorResponse> getBySpecialty(String specialty) {
        return doctorRepository.findBySpecialtyIgnoreCase(specialty).stream().map(this::toResponse).toList();
    }

    public DoctorResponse create(DoctorRequest request) {
        Doctor doctor = new Doctor(
                null,
                request.fullName(),
                request.specialty(),
                request.phoneNumber(),
                request.email(),
                request.consultationFee(),
                request.isActive()
        );
        Doctor saved = doctorRepository.save(doctor);
        return toResponse(saved);
    }

    public DoctorResponse update(Long id, DoctorRequest request) {
        Doctor existing = getEntityById(id);
        existing.setFullName(request.fullName());
        existing.setSpecialty(request.specialty());
        existing.setPhoneNumber(request.phoneNumber());
        existing.setEmail(request.email());
        if (request.consultationFee() != null) {
            existing.setConsultationFee(request.consultationFee());
        }
        if (request.isActive() != null) {
            existing.setIsActive(request.isActive());
        }
        Doctor updated = doctorRepository.save(existing);
        return toResponse(updated);
    }

    public void delete(Long id) {
        Doctor existing = getEntityById(id);
        if (!scheduleRepository.findByDoctorId(id).isEmpty()) {
            throw new BusinessException("Không thể xóa bác sĩ '" + existing.getFullName() + "' vì đang có lịch làm việc liên quan. Vui lòng chuyển trạng thái ngừng hoạt động");
        }
        doctorRepository.delete(existing);
    }
}
