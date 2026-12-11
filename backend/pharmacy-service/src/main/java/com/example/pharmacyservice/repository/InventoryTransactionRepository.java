package com.example.pharmacyservice.repository;

import com.example.pharmacyservice.entity.InventoryTransaction;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface InventoryTransactionRepository extends JpaRepository<InventoryTransaction, Long> {
    List<InventoryTransaction> findAllByOrderByCreatedAtDesc();
    List<InventoryTransaction> findByMedicineIdOrderByCreatedAtDesc(Long medicineId);
    boolean existsByMedicineId(Long medicineId);

    @Query("""
            SELECT t FROM InventoryTransaction t
            WHERE (:medicineId IS NULL OR t.medicineId = :medicineId)
              AND (:transactionType IS NULL OR :transactionType = '' OR UPPER(t.transactionType) = UPPER(:transactionType))
              AND (:keyword IS NULL OR :keyword = ''
                   OR LOWER(t.medicineName) LIKE LOWER(CONCAT('%', :keyword, '%'))
                   OR (t.batchNumber IS NOT NULL AND LOWER(t.batchNumber) LIKE LOWER(CONCAT('%', :keyword, '%'))))
            """)
    Page<InventoryTransaction> searchTransactions(@Param("medicineId") Long medicineId,
                                                  @Param("transactionType") String transactionType,
                                                  @Param("keyword") String keyword,
                                                  Pageable pageable);
}
