package com.example.pharmacyservice.dto;

import java.util.List;

public record StockAlertResponse(
        List<MedicineResponse> lowStockMedicines,
        List<MedicineResponse> expiringMedicines,
        List<MedicineResponse> expiredMedicines,
        List<MedicineBatchResponse> expiringBatches
) {}
