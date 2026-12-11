package com.example.pharmacyservice.repository;

import com.example.pharmacyservice.entity.StockExport;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface StockExportRepository extends JpaRepository<StockExport, Long> {
    List<StockExport> findAllByOrderByExportedAtDesc();
    boolean existsByMedicineId(Long medicineId);
}
