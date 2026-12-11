package com.example.doctorservice.repository;

import com.example.doctorservice.entity.Doctor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DoctorRepository extends JpaRepository<Doctor, Long> {
    List<Doctor> findBySpecialty(String specialty);
    List<Doctor> findBySpecialtyIgnoreCase(String specialty);
    List<Doctor> findByIsActiveTrue();
    boolean existsBySpecialtyIgnoreCase(String specialty);

    @Query("""
            SELECT d FROM Doctor d
            WHERE (:keyword IS NULL OR :keyword = ''
                OR LOWER(d.fullName) LIKE LOWER(CONCAT('%', :keyword, '%'))
                OR LOWER(d.specialty) LIKE LOWER(CONCAT('%', :keyword, '%'))
                OR (d.phoneNumber IS NOT NULL AND d.phoneNumber LIKE CONCAT('%', :keyword, '%'))
                OR (d.email IS NOT NULL AND LOWER(d.email) LIKE LOWER(CONCAT('%', :keyword, '%'))))
              AND (:specialty IS NULL OR :specialty = '' OR LOWER(d.specialty) = LOWER(:specialty))
              AND (:isActive IS NULL OR d.isActive = :isActive)
            """)
    Page<Doctor> searchDoctors(@Param("keyword") String keyword,
                               @Param("specialty") String specialty,
                               @Param("isActive") Boolean isActive,
                               Pageable pageable);
}
