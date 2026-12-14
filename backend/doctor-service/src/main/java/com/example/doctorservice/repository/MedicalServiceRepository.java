package com.example.doctorservice.repository;

import com.example.doctorservice.entity.MedicalService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MedicalServiceRepository extends JpaRepository<MedicalService, Long> {
    List<MedicalService> findBySpecialty(String specialty);
    List<MedicalService> findByIsActiveTrue();

    @Query("""
            SELECT s FROM MedicalService s
            WHERE (:keyword IS NULL OR :keyword = ''
                OR LOWER(s.name) LIKE LOWER(CONCAT('%', :keyword, '%'))
                OR LOWER(s.specialty) LIKE LOWER(CONCAT('%', :keyword, '%'))
                OR (s.description IS NOT NULL AND LOWER(s.description) LIKE LOWER(CONCAT('%', :keyword, '%'))))
              AND (:specialty IS NULL OR :specialty = '' OR LOWER(s.specialty) = LOWER(:specialty))
              AND (:isActive IS NULL OR s.isActive = :isActive)
            """)
    Page<MedicalService> searchServices(@Param("keyword") String keyword,
                                        @Param("specialty") String specialty,
                                        @Param("isActive") Boolean isActive,
                                        Pageable pageable);
}
