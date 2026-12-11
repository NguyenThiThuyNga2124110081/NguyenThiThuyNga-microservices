package com.example.billingservice.dto;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

public record RevenueStatisticsResponse(
        BigDecimal totalRevenue,
        BigDecimal clinicRevenue,
        BigDecimal pharmacyRevenue,
        BigDecimal unpaidAmount,
        long totalInvoices,
        long paidInvoices,
        long unpaidInvoices,
        List<Map<String, Object>> timelineBreakdown
) {}
