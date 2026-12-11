package com.example.doctorservice.service;

import com.example.doctorservice.dto.SpecialtyRequest;
import com.example.doctorservice.dto.SpecialtyResponse;
import com.example.doctorservice.entity.Specialty;
import com.example.doctorservice.exception.BusinessException;
import com.example.doctorservice.exception.DuplicateResourceException;
import com.example.doctorservice.exception.ResourceNotFoundException;
import com.example.doctorservice.repository.DoctorRepository;
import com.example.doctorservice.repository.MedicalServiceRepository;
import com.example.doctorservice.repository.SpecialtyRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class SpecialtyService {

    private final SpecialtyRepository specialtyRepository;
    private final DoctorRepository doctorRepository;
    private final MedicalServiceRepository medicalServiceRepository;

    public SpecialtyService(SpecialtyRepository specialtyRepository,
                            DoctorRepository doctorRepository,
                            MedicalServiceRepository medicalServiceRepository) {
        this.specialtyRepository = specialtyRepository;
        this.doctorRepository = doctorRepository;
        this.medicalServiceRepository = medicalServiceRepository;
    }

    public SpecialtyResponse toResponse(Specialty s) {
        return new SpecialtyResponse(
                s.getId(),
                s.getName(),
                s.getDescription(),
                s.getIconName(),
                s.getIsActive(),
                s.getCreatedAt(),
                s.getUpdatedAt()
        );
    }

    @Transactional(readOnly = true)
    public List<SpecialtyResponse> getAll() {
        return specialtyRepository.findAll().stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public SpecialtyResponse getById(Long id) {
        Specialty specialty = specialtyRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy chuyên khoa với ID: " + id));
        return toResponse(specialty);
    }

    public SpecialtyResponse create(SpecialtyRequest request) {
        if (specialtyRepository.existsByNameIgnoreCase(request.name().trim())) {
            throw new DuplicateResourceException("Chuyên khoa '" + request.name() + "' đã tồn tại");
        }
        Specialty specialty = new Specialty(
                null,
                request.name().trim(),
                request.description(),
                request.iconName(),
                request.isActive()
        );
        return toResponse(specialtyRepository.save(specialty));
    }

    public SpecialtyResponse update(Long id, SpecialtyRequest request) {
        Specialty existing = specialtyRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy chuyên khoa với ID: " + id));

        if (!existing.getName().equalsIgnoreCase(request.name().trim())
                && specialtyRepository.existsByNameIgnoreCase(request.name().trim())) {
            throw new DuplicateResourceException("Chuyên khoa '" + request.name() + "' đã tồn tại");
        }

        existing.setName(request.name().trim());
        existing.setDescription(request.description());
        existing.setIconName(request.iconName());
        if (request.isActive() != null) {
            existing.setIsActive(request.isActive());
        }
        return toResponse(specialtyRepository.save(existing));
    }

    public void delete(Long id) {
        Specialty existing = specialtyRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy chuyên khoa với ID: " + id));
        boolean hasDoctors = doctorRepository.existsBySpecialtyIgnoreCase(existing.getName());
        boolean hasServices = !medicalServiceRepository.findBySpecialty(existing.getName()).isEmpty();
        if (hasDoctors || hasServices) {
            throw new BusinessException("Không thể xóa chuyên khoa '" + existing.getName() + "' vì đang có bác sĩ hoặc dịch vụ y tế thuộc chuyên khoa này");
        }
        specialtyRepository.delete(existing);
    }
}
