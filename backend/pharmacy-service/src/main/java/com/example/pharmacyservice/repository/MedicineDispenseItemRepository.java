package com.example.pharmacyservice.repository;

import com.example.pharmacyservice.entity.MedicineDispenseItem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MedicineDispenseItemRepository extends JpaRepository<MedicineDispenseItem, Long> {
    List<MedicineDispenseItem> findByDispenseId(Long dispenseId);
    boolean existsByMedicineId(Long medicineId);
}
