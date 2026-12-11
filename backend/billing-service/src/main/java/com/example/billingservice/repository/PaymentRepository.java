package com.example.billingservice.repository;

import com.example.billingservice.entity.Payment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PaymentRepository extends JpaRepository<Payment, Long> {
    List<Payment> findAllByOrderByPaidAtDesc();
    List<Payment> findByInvoiceIdOrderByPaidAtDesc(Long invoiceId);
    List<Payment> findByPatientIdOrderByPaidAtDesc(Long patientId);
    boolean existsByInvoiceIdAndStatus(Long invoiceId, String status);
}
