package com.example.pharmacyservice.repository;

import com.example.pharmacyservice.entity.MedicineCategory;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MedicineCategoryRepository extends JpaRepository<MedicineCategory, Long> {
    boolean existsByNameIgnoreCase(String name);
}
