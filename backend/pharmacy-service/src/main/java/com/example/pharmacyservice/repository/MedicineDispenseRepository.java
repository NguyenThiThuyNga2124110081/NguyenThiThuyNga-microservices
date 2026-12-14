package com.example.pharmacyservice.repository;

import com.example.pharmacyservice.entity.MedicineDispense;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface MedicineDispenseRepository extends JpaRepository<MedicineDispense, Long> {
    List<MedicineDispense> findAllByOrderByDispensedAtDesc();
    List<MedicineDispense> findByPatientIdOrderByDispensedAtDesc(Long patientId);
    boolean existsByPrescriptionId(Long prescriptionId);

    @Query("""
            SELECT d FROM MedicineDispense d
            WHERE (:keyword IS NULL OR :keyword = ''
                OR LOWER(d.patientName) LIKE LOWER(CONCAT('%', :keyword, '%'))
                OR LOWER(d.pharmacistName) LIKE LOWER(CONCAT('%', :keyword, '%')))
              AND (:status IS NULL OR :status = '' OR UPPER(d.status) = UPPER(:status))
              AND (:patientId IS NULL OR d.patientId = :patientId)
            """)
    Page<MedicineDispense> searchDispenses(@Param("keyword") String keyword,
                                           @Param("status") String status,
                                           @Param("patientId") Long patientId,
                                           Pageable pageable);
}
