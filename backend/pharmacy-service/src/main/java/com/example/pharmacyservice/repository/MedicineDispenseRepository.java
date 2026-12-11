package com.example.pharmacyservice.repository;

import com.example.pharmacyservice.entity.MedicineDispense;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MedicineDispenseRepository extends JpaRepository<MedicineDispense, Long> {
    List<MedicineDispense> findAllByOrderByDispensedAtDesc();
    List<MedicineDispense> findByPatientIdOrderByDispensedAtDesc(Long patientId);
    boolean existsByPrescriptionId(Long prescriptionId);
}
