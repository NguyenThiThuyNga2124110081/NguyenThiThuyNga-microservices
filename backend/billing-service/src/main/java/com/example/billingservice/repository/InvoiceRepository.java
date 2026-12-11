package com.example.billingservice.repository;

import com.example.billingservice.entity.Invoice;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

public interface InvoiceRepository extends JpaRepository<Invoice, Long> {
    List<Invoice> findAllByOrderByCreatedAtDesc();
    List<Invoice> findByPatientIdOrderByCreatedAtDesc(Long patientId);
    boolean existsByExaminationId(Long examinationId);
    boolean existsByDispenseId(Long dispenseId);

    @Query("""
            SELECT i FROM Invoice i
            WHERE (:keyword IS NULL OR :keyword = ''
                OR LOWER(i.invoiceCode) LIKE LOWER(CONCAT('%', :keyword, '%'))
                OR LOWER(i.patientName) LIKE LOWER(CONCAT('%', :keyword, '%')))
              AND (:invoiceType IS NULL OR :invoiceType = '' OR UPPER(i.invoiceType) = UPPER(:invoiceType))
              AND (:paymentStatus IS NULL OR :paymentStatus = '' OR UPPER(i.paymentStatus) = UPPER(:paymentStatus))
              AND (:patientId IS NULL OR i.patientId = :patientId)
              AND (:fromDate IS NULL OR i.createdAt >= :fromDate)
              AND (:toDate IS NULL OR i.createdAt <= :toDate)
            """)
    Page<Invoice> searchInvoices(@Param("keyword") String keyword,
                                 @Param("invoiceType") String invoiceType,
                                 @Param("paymentStatus") String paymentStatus,
                                 @Param("patientId") Long patientId,
                                 @Param("fromDate") LocalDateTime fromDate,
                                 @Param("toDate") LocalDateTime toDate,
                                 Pageable pageable);
}
