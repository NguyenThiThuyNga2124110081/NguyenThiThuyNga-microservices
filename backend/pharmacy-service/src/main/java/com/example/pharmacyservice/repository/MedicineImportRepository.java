package com.example.pharmacyservice.repository;

import com.example.pharmacyservice.entity.MedicineImport;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MedicineImportRepository extends JpaRepository<MedicineImport, Long> {
    List<MedicineImport> findAllByOrderByImportedAtDesc();
    List<MedicineImport> findByMedicineIdOrderByImportedAtDesc(Long medicineId);
    boolean existsByMedicineId(Long medicineId);
    boolean existsBySupplierNameIgnoreCase(String supplierName);
}
