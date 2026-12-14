package com.example.billingservice.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

public record DailyRevenueSummaryEvent(
        LocalDate reportDate,
        long totalInvoices,
        long paidInvoices,
        long unpaidInvoices,
        BigDecimal clinicRevenue,
        BigDecimal pharmacyRevenue,
        BigDecimal totalRevenue,
        BigDecimal unpaidAmount,
        LocalDateTime generatedAt
) {}
