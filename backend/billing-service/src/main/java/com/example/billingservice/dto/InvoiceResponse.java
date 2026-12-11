package com.example.billingservice.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record InvoiceResponse(
        Long id,
        String invoiceCode,
        String invoiceType,
        Long patientId,
        String patientName,
        Long examinationId,
        Long dispenseId,
        BigDecimal subtotalAmount,
        BigDecimal insuranceDiscount,
        BigDecimal additionalDiscount,
        BigDecimal totalAmount,
        BigDecimal paidAmount,
        String paymentStatus,
        String notes,
        LocalDateTime createdAt,
        LocalDateTime updatedAt,
        List<InvoiceItemResponse> items
) {}
