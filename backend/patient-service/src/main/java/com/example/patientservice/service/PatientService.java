package com.example.patientservice.service;

import com.example.patientservice.dto.PageResponse;
import com.example.patientservice.dto.PatientRequest;
import com.example.patientservice.dto.PatientResponse;
import com.example.patientservice.entity.Patient;
import com.example.patientservice.exception.BusinessException;
import com.example.patientservice.exception.DuplicateResourceException;
import com.example.patientservice.exception.ResourceNotFoundException;
import com.example.patientservice.repository.*;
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
public class PatientService {

    private final PatientRepository patientRepository;
    private final PatientContactRepository contactRepository;
    private final PatientAddressRepository addressRepository;
    private final PatientMedicalHistoryRepository medicalHistoryRepository;
    private final PatientInsuranceRepository insuranceRepository;
    private final PatientAppointmentHistoryRepository appointmentHistoryRepository;

    public PatientService(PatientRepository patientRepository,
                          PatientContactRepository contactRepository,
                          PatientAddressRepository addressRepository,
                          PatientMedicalHistoryRepository medicalHistoryRepository,
                          PatientInsuranceRepository insuranceRepository,
                          PatientAppointmentHistoryRepository appointmentHistoryRepository) {
        this.patientRepository = patientRepository;
        this.contactRepository = contactRepository;
        this.addressRepository = addressRepository;
        this.medicalHistoryRepository = medicalHistoryRepository;
        this.insuranceRepository = insuranceRepository;
        this.appointmentHistoryRepository = appointmentHistoryRepository;
    }

    public PatientResponse toResponse(Patient patient) {
        return new PatientResponse(
                patient.getId(),
                patient.getFullName(),
                patient.getDateOfBirth(),
                patient.getGender(),
                patient.getIdentityCardNumber(),
                patient.getPhoneNumber(),
                patient.getEmail(),
                patient.getCreatedAt(),
                patient.getUpdatedAt()
        );
    }

    @Transactional(readOnly = true)
    public List<PatientResponse> getAll() {
        return patientRepository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public PageResponse<PatientResponse> search(String keyword, String gender, int page, int size, String sortBy, String sortDir) {
        Sort sort = "asc".equalsIgnoreCase(sortDir)
                ? Sort.by(sortBy != null && !sortBy.isBlank() ? sortBy : "id").ascending()
                : Sort.by(sortBy != null && !sortBy.isBlank() ? sortBy : "id").descending();
        Pageable pageable = PageRequest.of(Math.max(0, page), Math.max(1, Math.min(size, 100)), sort);
        Page<Patient> result = patientRepository.searchPatients(
                keyword != null ? keyword.trim() : null,
                gender != null ? gender.trim() : null,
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
    public PatientResponse getById(Long id) {
        Patient patient = patientRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy bệnh nhân với ID: " + id));
        return toResponse(patient);
    }

    @Transactional(readOnly = true)
    public Map<String, Object> checkExists(Long id) {
        return patientRepository.findById(id)
                .map(p -> Map.<String, Object>of("exists", true, "patientId", p.getId(), "fullName", p.getFullName()))
                .orElseGet(() -> Map.of("exists", false, "patientId", id));
    }

    @Transactional(readOnly = true)
    public List<PatientResponse> lookupByPhoneOrIdentity(String phoneNumber, String identityCardNumber) {
        if (identityCardNumber != null && !identityCardNumber.isBlank()) {
            return patientRepository.findByIdentityCardNumber(identityCardNumber.trim())
                    .map(p -> List.of(toResponse(p)))
                    .orElse(List.of());
        }
        if (phoneNumber != null && !phoneNumber.isBlank()) {
            return patientRepository.findByPhoneNumber(phoneNumber.trim())
                    .stream()
                    .map(this::toResponse)
                    .toList();
        }
        return List.of();
    }

    @Transactional(readOnly = true)
    public Patient getEntityById(Long id) {
        return patientRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy bệnh nhân với ID: " + id));
    }

    public PatientResponse create(PatientRequest request) {
        if (request.identityCardNumber() != null && patientRepository.existsByIdentityCardNumber(request.identityCardNumber().trim())) {
            throw new DuplicateResourceException("CCCD/CMND '" + request.identityCardNumber() + "' đã tồn tại trong hệ thống");
        }
        Patient patient = new Patient(
                null,
                request.fullName().trim(),
                request.dateOfBirth(),
                request.gender().trim(),
                request.identityCardNumber().trim(),
                request.phoneNumber().trim(),
                request.email() != null ? request.email().trim() : null
        );
        Patient saved = patientRepository.save(patient);
        return toResponse(saved);
    }

    public PatientResponse update(Long id, PatientRequest request) {
        Patient existing = getEntityById(id);

        if (request.identityCardNumber() != null
                && !request.identityCardNumber().trim().equals(existing.getIdentityCardNumber())
                && patientRepository.existsByIdentityCardNumber(request.identityCardNumber().trim())) {
            throw new DuplicateResourceException("CCCD/CMND '" + request.identityCardNumber() + "' đã tồn tại trong hệ thống");
        }

        existing.setFullName(request.fullName().trim());
        existing.setDateOfBirth(request.dateOfBirth());
        existing.setGender(request.gender().trim());
        existing.setIdentityCardNumber(request.identityCardNumber().trim());
        existing.setPhoneNumber(request.phoneNumber().trim());
        existing.setEmail(request.email() != null ? request.email().trim() : null);

        Patient updated = patientRepository.save(existing);
        return toResponse(updated);
    }

    public void delete(Long id) {
        Patient existing = getEntityById(id);
        boolean hasRelated = !contactRepository.findByPatient_Id(id).isEmpty()
                || !addressRepository.findByPatient_Id(id).isEmpty()
                || !medicalHistoryRepository.findByPatient_Id(id).isEmpty()
                || insuranceRepository.existsByPatientId(id)
                || appointmentHistoryRepository.existsByPatientId(id);
        if (hasRelated) {
            throw new BusinessException("Không thể xóa bệnh nhân #" + id + " vì đang có thông tin liên hệ, địa chỉ, bảo hiểm, tiền sử bệnh hoặc lịch sử đặt lịch liên quan");
        }
        patientRepository.delete(existing);
    }
}
