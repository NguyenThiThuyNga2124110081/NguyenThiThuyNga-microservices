package com.example.pharmacyservice.repository;

import com.example.pharmacyservice.entity.Medicine;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface MedicineRepository extends JpaRepository<Medicine, Long> {
    List<Medicine> findByCategoryId(Long categoryId);
    List<Medicine> findByStockQuantityLessThanEqualAndIsActiveTrue(Integer threshold);
    List<Medicine> findByExpiryDateLessThanEqualAndIsActiveTrue(LocalDate date);
    List<Medicine> findByExpiryDateBeforeAndIsActiveTrue(LocalDate date);
    boolean existsByCodeIgnoreCase(String code);
    boolean existsByCategoryId(Long categoryId);

    @Query("""
            SELECT m FROM Medicine m
            WHERE (:keyword IS NULL OR :keyword = ''
                OR LOWER(m.name) LIKE LOWER(CONCAT('%', :keyword, '%'))
                OR LOWER(m.code) LIKE LOWER(CONCAT('%', :keyword, '%'))
                OR (m.activeIngredient IS NOT NULL AND LOWER(m.activeIngredient) LIKE LOWER(CONCAT('%', :keyword, '%'))))
              AND (:categoryId IS NULL OR m.category.id = :categoryId)
              AND (:isActive IS NULL OR m.isActive = :isActive)
            """)
    Page<Medicine> searchMedicines(@Param("keyword") String keyword,
                                   @Param("categoryId") Long categoryId,
                                   @Param("isActive") Boolean isActive,
                                   Pageable pageable);
}
