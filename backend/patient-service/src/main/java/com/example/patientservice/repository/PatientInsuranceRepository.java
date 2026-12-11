package com.example.patientservice.repository;

import com.example.patientservice.entity.PatientInsurance;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PatientInsuranceRepository extends JpaRepository<PatientInsurance, Long> {
    List<PatientInsurance> findByPatientIdOrderByCreatedAtDesc(Long patientId);
    Optional<PatientInsurance> findFirstByPatientIdAndIsActiveTrueOrderByValidToDesc(Long patientId);
    boolean existsByInsuranceNumberIgnoreCase(String insuranceNumber);
    boolean existsByPatientId(Long patientId);
}
