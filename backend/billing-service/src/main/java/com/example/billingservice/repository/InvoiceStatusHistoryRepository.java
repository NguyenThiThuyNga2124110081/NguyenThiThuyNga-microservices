package com.example.billingservice.repository;

import com.example.billingservice.entity.InvoiceStatusHistory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface InvoiceStatusHistoryRepository extends JpaRepository<InvoiceStatusHistory, Long> {
    List<InvoiceStatusHistory> findByInvoiceIdOrderByChangedAtDesc(Long invoiceId);
}
