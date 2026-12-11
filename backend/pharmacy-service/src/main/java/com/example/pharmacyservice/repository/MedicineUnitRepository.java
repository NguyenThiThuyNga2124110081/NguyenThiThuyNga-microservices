package com.example.pharmacyservice.repository;

import com.example.pharmacyservice.entity.MedicineUnit;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MedicineUnitRepository extends JpaRepository<MedicineUnit, Long> {
    boolean existsByNameIgnoreCase(String name);
}
