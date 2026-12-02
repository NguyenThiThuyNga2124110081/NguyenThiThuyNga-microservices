package com.example.patientservice.service;

import com.example.patientservice.dto.PatientAddressRequest;
import com.example.patientservice.dto.PatientAddressResponse;
import com.example.patientservice.entity.Patient;
import com.example.patientservice.entity.PatientAddress;
import com.example.patientservice.exception.ResourceNotFoundException;
import com.example.patientservice.repository.PatientAddressRepository;
import com.example.patientservice.repository.PatientRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class PatientAddressService {

    private final PatientAddressRepository patientAddressRepository;
    private final PatientRepository patientRepository;

    public PatientAddressService(PatientAddressRepository patientAddressRepository, PatientRepository patientRepository) {
        this.patientAddressRepository = patientAddressRepository;
        this.patientRepository = patientRepository;
    }

    public PatientAddressResponse toResponse(PatientAddress a) {
        return new PatientAddressResponse(
                a.getId(),
                a.getPatient() != null ? a.getPatient().getId() : null,
                a.getAddressLine(),
                a.getWard(),
                a.getDistrict(),
                a.getCity(),
                a.getIsDefault()
        );
    }

    @Transactional(readOnly = true)
    public List<PatientAddressResponse> getAll() {
        return patientAddressRepository.findAll().stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public PatientAddressResponse getById(Long id) {
        PatientAddress address = patientAddressRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy địa chỉ bệnh nhân với ID: " + id));
        return toResponse(address);
    }

    @Transactional(readOnly = true)
    public List<PatientAddressResponse> getByPatientId(Long patientId) {
        return patientAddressRepository.findByPatient_Id(patientId).stream().map(this::toResponse).toList();
    }

    public PatientAddressResponse create(PatientAddressRequest request) {
        Patient patient = patientRepository.findById(request.patientId())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy bệnh nhân với ID: " + request.patientId()));

        PatientAddress address = new PatientAddress(
                null,
                patient,
                request.addressLine(),
                request.ward(),
                request.district(),
                request.city(),
                request.isDefault() != null ? request.isDefault() : false
        );
        return toResponse(patientAddressRepository.save(address));
    }

    public PatientAddressResponse update(Long id, PatientAddressRequest request) {
        PatientAddress existing = patientAddressRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy địa chỉ bệnh nhân với ID: " + id));

        if (!request.patientId().equals(existing.getPatient().getId())) {
            Patient patient = patientRepository.findById(request.patientId())
                    .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy bệnh nhân với ID: " + request.patientId()));
            existing.setPatient(patient);
        }

        existing.setAddressLine(request.addressLine());
        existing.setWard(request.ward());
        existing.setDistrict(request.district());
        existing.setCity(request.city());
        if (request.isDefault() != null) {
            existing.setIsDefault(request.isDefault());
        }

        return toResponse(patientAddressRepository.save(existing));
    }

    public void delete(Long id) {
        PatientAddress existing = patientAddressRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy địa chỉ bệnh nhân với ID: " + id));
        patientAddressRepository.delete(existing);
    }
}
