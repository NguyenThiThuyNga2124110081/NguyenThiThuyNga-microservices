package com.example.doctorservice.service;

import com.example.doctorservice.dto.MedicalServiceRequest;
import com.example.doctorservice.dto.MedicalServiceResponse;
import com.example.doctorservice.dto.PageResponse;
import com.example.doctorservice.entity.MedicalService;
import com.example.doctorservice.exception.ResourceNotFoundException;
import com.example.doctorservice.repository.MedicalServiceRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class MedicalServiceManager {

    private final MedicalServiceRepository medicalServiceRepository;

    public MedicalServiceManager(MedicalServiceRepository medicalServiceRepository) {
        this.medicalServiceRepository = medicalServiceRepository;
    }

    public MedicalServiceResponse toResponse(MedicalService s) {
        return new MedicalServiceResponse(
                s.getId(),
                s.getName(),
                s.getSpecialty(),
                s.getPrice(),
                s.getDurationMinutes(),
                s.getDescription(),
                s.getIsActive(),
                s.getCreatedAt(),
                s.getUpdatedAt()
        );
    }

    @Transactional(readOnly = true)
    public List<MedicalServiceResponse> getAll() {
        return medicalServiceRepository.findAll().stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public PageResponse<MedicalServiceResponse> search(String keyword, String specialty, Boolean isActive,
                                                       int page, int size, String sortBy, String sortDir) {
        Sort sort = "desc".equalsIgnoreCase(sortDir)
                ? Sort.by(sortBy != null && !sortBy.isBlank() ? sortBy : "id").descending()
                : Sort.by(sortBy != null && !sortBy.isBlank() ? sortBy : "id").ascending();
        Pageable pageable = PageRequest.of(Math.max(0, page), Math.max(1, Math.min(size, 100)), sort);
        Page<MedicalService> result = medicalServiceRepository.searchServices(
                keyword != null ? keyword.trim() : null,
                specialty != null ? specialty.trim() : null,
                isActive,
                pageable
        );
        return new PageResponse<>(
                result.getContent().stream().map(this::toResponse).toList(),
                result.getNumber(), result.getSize(),
                result.getTotalElements(), result.getTotalPages(), result.isLast()
        );
    }

    @Transactional(readOnly = true)
    public MedicalServiceResponse getById(Long id) {
        MedicalService service = medicalServiceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy dịch vụ khám với ID: " + id));
        return toResponse(service);
    }

    @Transactional(readOnly = true)
    public List<MedicalServiceResponse> getBySpecialty(String specialty) {
        return medicalServiceRepository.findBySpecialty(specialty).stream().map(this::toResponse).toList();
    }

    public MedicalServiceResponse create(MedicalServiceRequest request) {
        MedicalService service = new MedicalService(
                null,
                request.name(),
                request.specialty(),
                request.price(),
                request.durationMinutes(),
                request.description(),
                request.isActive()
        );
        return toResponse(medicalServiceRepository.save(service));
    }

    public MedicalServiceResponse update(Long id, MedicalServiceRequest request) {
        MedicalService existing = medicalServiceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy dịch vụ khám với ID: " + id));

        existing.setName(request.name());
        existing.setSpecialty(request.specialty());
        existing.setPrice(request.price());
        if (request.durationMinutes() != null) {
            existing.setDurationMinutes(request.durationMinutes());
        }
        existing.setDescription(request.description());
        if (request.isActive() != null) {
            existing.setIsActive(request.isActive());
        }

        return toResponse(medicalServiceRepository.save(existing));
    }

    public void delete(Long id) {
        MedicalService existing = medicalServiceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy dịch vụ khám với ID: " + id));
        medicalServiceRepository.delete(existing);
    }
}
