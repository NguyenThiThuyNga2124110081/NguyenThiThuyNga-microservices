package com.example.doctorservice.repository;

import com.example.doctorservice.entity.MedicalService;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MedicalServiceRepository extends JpaRepository<MedicalService, Long> {
    List<MedicalService> findBySpecialty(String specialty);
    List<MedicalService> findByIsActiveTrue();
}
