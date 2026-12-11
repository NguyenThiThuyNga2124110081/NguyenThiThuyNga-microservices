package com.example.patientservice.service;

import com.example.patientservice.dto.PatientInsuranceRequest;
import com.example.patientservice.dto.PatientInsuranceResponse;
import com.example.patientservice.entity.Patient;
import com.example.patientservice.entity.PatientInsurance;
import com.example.patientservice.exception.BusinessException;
import com.example.patientservice.exception.DuplicateResourceException;
import com.example.patientservice.exception.ResourceNotFoundException;
import com.example.patientservice.repository.PatientInsuranceRepository;
import com.example.patientservice.repository.PatientRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@Transactional
public class PatientInsuranceService {

    private final PatientInsuranceRepository insuranceRepository;
    private final PatientRepository patientRepository;

    public PatientInsuranceService(PatientInsuranceRepository insuranceRepository,
                                   PatientRepository patientRepository) {
        this.insuranceRepository = insuranceRepository;
        this.patientRepository = patientRepository;
    }

    public PatientInsuranceResponse toResponse(PatientInsurance ins) {
        return new PatientInsuranceResponse(
                ins.getId(),
                ins.getPatient() != null ? ins.getPatient().getId() : null,
                ins.getPatient() != null ? ins.getPatient().getFullName() : null,
                ins.getInsuranceNumber(),
                ins.getProviderName(),
                ins.getCoveragePercent(),
                ins.getValidFrom(),
                ins.getValidTo(),
                ins.getIsActive(),
                ins.getCreatedAt(),
                ins.getUpdatedAt()
        );
    }

    @Transactional(readOnly = true)
    public List<PatientInsuranceResponse> getAll() {
        return insuranceRepository.findAll().stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public List<PatientInsuranceResponse> getByPatientId(Long patientId) {
        return insuranceRepository.findByPatientIdOrderByCreatedAtDesc(patientId)
                .stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public PatientInsuranceResponse getActiveByPatientId(Long patientId) {
        PatientInsurance active = insuranceRepository.findFirstByPatientIdAndIsActiveTrueOrderByValidToDesc(patientId)
                .orElseThrow(() -> new ResourceNotFoundException("Bệnh nhân #" + patientId + " chưa có thẻ bảo hiểm y tế còn hiệu lực"));
        if (active.getValidTo().isBefore(LocalDate.now())) {
            throw new BusinessException("Thẻ bảo hiểm y tế #" + active.getInsuranceNumber() + " đã hết hạn", HttpStatus.BAD_REQUEST);
        }
        return toResponse(active);
    }

    @Transactional(readOnly = true)
    public PatientInsuranceResponse getById(Long id) {
        return toResponse(insuranceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy thẻ bảo hiểm y tế với ID: " + id)));
    }

    public PatientInsuranceResponse create(PatientInsuranceRequest request) {
        if (request.validTo().isBefore(request.validFrom())) {
            throw new BusinessException("Ngày hết hạn thẻ bảo hiểm phải sau hoặc bằng ngày bắt đầu hiệu lực", HttpStatus.BAD_REQUEST);
        }
        if (insuranceRepository.existsByInsuranceNumberIgnoreCase(request.insuranceNumber().trim())) {
            throw new DuplicateResourceException("Số thẻ bảo hiểm y tế '" + request.insuranceNumber() + "' đã tồn tại");
        }
        Patient patient = patientRepository.findById(request.patientId())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy bệnh nhân với ID: " + request.patientId()));

        PatientInsurance insurance = new PatientInsurance();
        insurance.setPatient(patient);
        insurance.setInsuranceNumber(request.insuranceNumber().trim());
        insurance.setProviderName(request.providerName().trim());
        insurance.setCoveragePercent(request.coveragePercent());
        insurance.setValidFrom(request.validFrom());
        insurance.setValidTo(request.validTo());
        insurance.setIsActive(request.isActive() != null ? request.isActive() : true);
        return toResponse(insuranceRepository.save(insurance));
    }

    public PatientInsuranceResponse update(Long id, PatientInsuranceRequest request) {
        if (request.validTo().isBefore(request.validFrom())) {
            throw new BusinessException("Ngày hết hạn thẻ bảo hiểm phải sau hoặc bằng ngày bắt đầu hiệu lực", HttpStatus.BAD_REQUEST);
        }
        PatientInsurance existing = insuranceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy thẻ bảo hiểm y tế với ID: " + id));

        if (!existing.getInsuranceNumber().equalsIgnoreCase(request.insuranceNumber().trim())
                && insuranceRepository.existsByInsuranceNumberIgnoreCase(request.insuranceNumber().trim())) {
            throw new DuplicateResourceException("Số thẻ bảo hiểm y tế '" + request.insuranceNumber() + "' đã tồn tại");
        }
        Patient patient = patientRepository.findById(request.patientId())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy bệnh nhân với ID: " + request.patientId()));

        existing.setPatient(patient);
        existing.setInsuranceNumber(request.insuranceNumber().trim());
        existing.setProviderName(request.providerName().trim());
        existing.setCoveragePercent(request.coveragePercent());
        existing.setValidFrom(request.validFrom());
        existing.setValidTo(request.validTo());
        if (request.isActive() != null) {
            existing.setIsActive(request.isActive());
        }
        return toResponse(insuranceRepository.save(existing));
    }

    public void delete(Long id) {
        PatientInsurance existing = insuranceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy thẻ bảo hiểm y tế với ID: " + id));
        insuranceRepository.delete(existing);
    }
}
