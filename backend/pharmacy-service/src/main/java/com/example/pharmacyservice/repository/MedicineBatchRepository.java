package com.example.pharmacyservice.repository;

import com.example.pharmacyservice.entity.MedicineBatch;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface MedicineBatchRepository extends JpaRepository<MedicineBatch, Long> {
    List<MedicineBatch> findByMedicineIdOrderByExpiryDateAsc(Long medicineId);
    List<MedicineBatch> findAllByOrderByExpiryDateAsc();
    Optional<MedicineBatch> findFirstByMedicineIdAndBatchNumberIgnoreCase(Long medicineId, String batchNumber);
    List<MedicineBatch> findByMedicineIdAndQuantityRemainingGreaterThanAndExpiryDateGreaterThanEqualOrderByExpiryDateAsc(
            Long medicineId, int minQty, LocalDate today);
    List<MedicineBatch> findByQuantityRemainingGreaterThanAndExpiryDateLessThanEqualOrderByExpiryDateAsc(
            int minQty, LocalDate cutoffDate);
    boolean existsByMedicineId(Long medicineId);
    boolean existsBySupplierNameIgnoreCase(String supplierName);
}
