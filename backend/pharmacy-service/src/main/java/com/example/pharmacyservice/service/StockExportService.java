package com.example.pharmacyservice.service;

import com.example.pharmacyservice.dto.StockExportRequest;
import com.example.pharmacyservice.entity.Medicine;
import com.example.pharmacyservice.entity.MedicineBatch;
import com.example.pharmacyservice.entity.StockExport;
import com.example.pharmacyservice.exception.BusinessException;
import com.example.pharmacyservice.exception.ResourceNotFoundException;
import com.example.pharmacyservice.repository.MedicineBatchRepository;
import com.example.pharmacyservice.repository.MedicineRepository;
import com.example.pharmacyservice.repository.StockExportRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Service
@Transactional
public class StockExportService {

    private final StockExportRepository exportRepository;
    private final MedicineRepository medicineRepository;
    private final MedicineBatchRepository batchRepository;
    private final MedicineBatchService batchService;

    public StockExportService(StockExportRepository exportRepository,
                              MedicineRepository medicineRepository,
                              MedicineBatchRepository batchRepository,
                              MedicineBatchService batchService) {
        this.exportRepository = exportRepository;
        this.medicineRepository = medicineRepository;
        this.batchRepository = batchRepository;
        this.batchService = batchService;
    }

    @Transactional(readOnly = true)
    public List<StockExport> getAll() {
        return exportRepository.findAllByOrderByExportedAtDesc();
    }

    @Transactional(readOnly = true)
    public StockExport getById(Long id) {
        return exportRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy phiếu xuất kho ID: " + id));
    }

    public StockExport createExport(StockExportRequest request) {
        Medicine med = medicineRepository.findById(request.medicineId())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy thuốc ID: " + request.medicineId()));

        int currentStock = med.getStockQuantity() != null ? med.getStockQuantity() : 0;
        if (currentStock < request.quantity()) {
            throw new BusinessException("Tồn kho thuốc '" + med.getName() + "' chỉ còn " + currentStock + ", không đủ xuất " + request.quantity(), HttpStatus.CONFLICT);
        }

        String actor = (request.exportedBy() != null && !request.exportedBy().isBlank()) ? request.exportedBy().trim() : "Dược sĩ kho";
        StockExport export = new StockExport();
        export.setExportCode("XK-" + LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMddHHmmss")));
        export.setExportType(request.exportType());
        export.setMedicineId(med.getId());
        export.setMedicineName(med.getName());
        export.setQuantity(request.quantity());
        export.setReason(request.reason().trim());
        export.setExportedBy(actor);

        if (request.batchId() != null) {
            MedicineBatch batch = batchRepository.findById(request.batchId())
                    .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy lô thuốc ID: " + request.batchId()));
            if (!batch.getMedicine().getId().equals(med.getId())) {
                throw new BusinessException("Lô thuốc #" + request.batchId() + " không thuộc thuốc " + med.getName(), HttpStatus.BAD_REQUEST);
            }
            if (batch.getQuantityRemaining() < request.quantity()) {
                throw new BusinessException("Lô #" + batch.getBatchNumber() + " chỉ còn " + batch.getQuantityRemaining(), HttpStatus.CONFLICT);
            }
            batch.setQuantityRemaining(batch.getQuantityRemaining() - request.quantity());
            if (batch.getQuantityRemaining() == 0) batch.setStatus("DEPLETED");
            batchRepository.save(batch);

            med.setStockQuantity(currentStock - request.quantity());
            medicineRepository.save(med);

            export.setBatchId(batch.getId());
            export.setBatchNumber(batch.getBatchNumber());
            StockExport saved = exportRepository.save(export);

            batchService.recordTransaction(med, batch.getId(), batch.getBatchNumber(), "EXPORT",
                    -request.quantity(), med.getStockQuantity(), "STOCK_EXPORT", saved.getId(),
                    request.reason(), actor);
            return saved;
        } else {
            StockExport saved = exportRepository.save(export);
            batchService.deductFefoStock(med, request.quantity(), "EXPORT", saved.getId(), request.reason(), actor);
            medicineRepository.save(med);
            return saved;
        }
    }
}
