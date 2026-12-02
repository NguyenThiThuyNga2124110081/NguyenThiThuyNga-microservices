package com.example.patientservice.service;

import com.example.patientservice.dto.PatientContactRequest;
import com.example.patientservice.dto.PatientContactResponse;
import com.example.patientservice.entity.Patient;
import com.example.patientservice.entity.PatientContact;
import com.example.patientservice.exception.ResourceNotFoundException;
import com.example.patientservice.repository.PatientContactRepository;
import com.example.patientservice.repository.PatientRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class PatientContactService {

    private final PatientContactRepository patientContactRepository;
    private final PatientRepository patientRepository;

    public PatientContactService(PatientContactRepository patientContactRepository, PatientRepository patientRepository) {
        this.patientContactRepository = patientContactRepository;
        this.patientRepository = patientRepository;
    }

    public PatientContactResponse toResponse(PatientContact c) {
        return new PatientContactResponse(
                c.getId(),
                c.getPatient() != null ? c.getPatient().getId() : null,
                c.getContactName(),
                c.getRelationship(),
                c.getPhoneNumber(),
                c.getEmail(),
                c.getIsEmergency()
        );
    }

    @Transactional(readOnly = true)
    public List<PatientContactResponse> getAll() {
        return patientContactRepository.findAll().stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public PatientContactResponse getById(Long id) {
        PatientContact contact = patientContactRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy người liên hệ với ID: " + id));
        return toResponse(contact);
    }

    @Transactional(readOnly = true)
    public List<PatientContactResponse> getByPatientId(Long patientId) {
        return patientContactRepository.findByPatient_Id(patientId).stream().map(this::toResponse).toList();
    }

    public PatientContactResponse create(PatientContactRequest request) {
        Patient patient = patientRepository.findById(request.patientId())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy bệnh nhân với ID: " + request.patientId()));

        PatientContact contact = new PatientContact(
                null,
                patient,
                request.contactName(),
                request.relationship(),
                request.phoneNumber(),
                request.email(),
                request.isEmergency() != null ? request.isEmergency() : false
        );
        return toResponse(patientContactRepository.save(contact));
    }

    public PatientContactResponse update(Long id, PatientContactRequest request) {
        PatientContact existing = patientContactRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy người liên hệ với ID: " + id));

        if (!request.patientId().equals(existing.getPatient().getId())) {
            Patient patient = patientRepository.findById(request.patientId())
                    .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy bệnh nhân với ID: " + request.patientId()));
            existing.setPatient(patient);
        }

        existing.setContactName(request.contactName());
        existing.setRelationship(request.relationship());
        existing.setPhoneNumber(request.phoneNumber());
        existing.setEmail(request.email());
        if (request.isEmergency() != null) {
            existing.setIsEmergency(request.isEmergency());
        }

        return toResponse(patientContactRepository.save(existing));
    }

    public void delete(Long id) {
        PatientContact existing = patientContactRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy người liên hệ với ID: " + id));
        patientContactRepository.delete(existing);
    }
}
