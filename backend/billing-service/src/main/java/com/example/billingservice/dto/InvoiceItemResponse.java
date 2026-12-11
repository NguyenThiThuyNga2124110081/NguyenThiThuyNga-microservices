package com.example.billingservice.dto;

import java.math.BigDecimal;

public record InvoiceItemResponse(
        Long id,
        String itemType,
        Long referenceId,
        String description,
        Integer quantity,
        BigDecimal unitPrice,
        BigDecimal lineTotal
) {}
