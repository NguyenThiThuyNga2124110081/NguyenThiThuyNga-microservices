package com.example.patientservice.repository;

import com.example.patientservice.entity.Patient;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PatientRepository extends JpaRepository<Patient, Long> {
    Optional<Patient> findByIdentityCardNumber(String identityCardNumber);
    List<Patient> findByPhoneNumber(String phoneNumber);
    boolean existsByIdentityCardNumber(String identityCardNumber);
}
