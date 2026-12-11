package com.example.patientservice.repository;

import com.example.patientservice.entity.Patient;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PatientRepository extends JpaRepository<Patient, Long> {
    Optional<Patient> findByIdentityCardNumber(String identityCardNumber);
    List<Patient> findByPhoneNumber(String phoneNumber);
    boolean existsByIdentityCardNumber(String identityCardNumber);

    @Query("""
            SELECT p FROM Patient p
            WHERE (:keyword IS NULL OR :keyword = ''
                OR LOWER(p.fullName) LIKE LOWER(CONCAT('%', :keyword, '%'))
                OR p.phoneNumber LIKE CONCAT('%', :keyword, '%')
                OR p.identityCardNumber LIKE CONCAT('%', :keyword, '%')
                OR LOWER(CONCAT('BN-', p.id)) LIKE LOWER(CONCAT('%', :keyword, '%'))
                OR CAST(p.id AS string) = :keyword)
              AND (:gender IS NULL OR :gender = '' OR LOWER(p.gender) = LOWER(:gender))
            """)
    Page<Patient> searchPatients(@Param("keyword") String keyword,
                                 @Param("gender") String gender,
                                 Pageable pageable);
}
