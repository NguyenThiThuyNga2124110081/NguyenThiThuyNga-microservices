package com.example.pharmacyservice.service;

import com.example.pharmacyservice.dto.MedicineImportRequest;
import com.example.pharmacyservice.dto.MedicineImportResponse;
import com.example.pharmacyservice.entity.Medicine;
import com.example.pharmacyservice.entity.MedicineBatch;
import com.example.pharmacyservice.entity.MedicineImport;
import com.example.pharmacyservice.exception.BusinessException;
import com.example.pharmacyservice.exception.ResourceNotFoundException;
import com.example.pharmacyservice.repository.MedicineImportRepository;
import com.example.pharmacyservice.repository.MedicineRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@Transactional
public class MedicineImportService {

    private final MedicineImportRepository importRepository;
    private final MedicineRepository medicineRepository;
    private final MedicineBatchService batchService;

    public MedicineImportService(MedicineImportRepository importRepository,
                                 MedicineRepository medicineRepository,
                                 MedicineBatchService batchService) {
        this.importRepository = importRepository;
        this.medicineRepository = medicineRepository;
        this.batchService = batchService;
    }

    private MedicineImportResponse toResponse(MedicineImport imp) {
        return new MedicineImportResponse(
                imp.getId(),
                imp.getMedicine() != null ? imp.getMedicine().getId() : null,
                imp.getMedicine() != null ? imp.getMedicine().getName() : null,
                imp.getBatchNumber(),
                imp.getQuantityImported(),
                imp.getImportPrice(),
                imp.getExpiryDate(),
                imp.getSupplierName(),
                imp.getImportedBy(),
                imp.getImportedAt()
        );
    }

    @Transactional(readOnly = true)
    public List<MedicineImportResponse> getAll() {
        return importRepository.findAllByOrderByImportedAtDesc().stream().map(this::toResponse).toList();
    }

    public MedicineImportResponse importStock(MedicineImportRequest request) {
        if (request.expiryDate() != null && request.expiryDate().isBefore(LocalDate.now())) {
            throw new BusinessException("Không thể nhập lô thuốc đã hết hạn sử dụng", HttpStatus.BAD_REQUEST);
        }
        Medicine med = medicineRepository.findById(request.medicineId())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy thuốc ID: " + request.medicineId()));

        int currentStock = med.getStockQuantity() != null ? med.getStockQuantity() : 0;
        int newStock = currentStock + request.quantityImported();
        med.setStockQuantity(newStock);
        if (med.getExpiryDate() == null || request.expiryDate().isAfter(med.getExpiryDate())) {
            med.setExpiryDate(request.expiryDate());
        }
        medicineRepository.save(med);

        MedicineBatch batch = batchService.registerImportBatch(
                med,
                request.batchNumber(),
                request.quantityImported(),
                request.importPrice(),
                request.expiryDate(),
                request.supplierName()
        );

        MedicineImport imp = new MedicineImport();
        imp.setMedicine(med);
        imp.setBatchNumber(request.batchNumber().trim());
        imp.setQuantityImported(request.quantityImported());
        imp.setImportPrice(request.importPrice());
        imp.setExpiryDate(request.expiryDate());
        imp.setSupplierName(request.supplierName());
        imp.setImportedBy((request.importedBy() == null || request.importedBy().isBlank()) ? "Dược sĩ kho" : request.importedBy());
        MedicineImport saved = importRepository.save(imp);

        batchService.recordTransaction(
                med,
                batch.getId(),
                batch.getBatchNumber(),
                "IMPORT",
                request.quantityImported(),
                newStock,
                "MEDICINE_IMPORT",
                saved.getId(),
                "Nhập kho từ " + (request.supplierName() != null ? request.supplierName() : "nhà cung cấp"),
                imp.getImportedBy()
        );

        return toResponse(saved);
    }

    public void delete(Long id) {
        if (!importRepository.existsById(id)) {
            throw new ResourceNotFoundException("Không tìm thấy phiếu nhập kho ID: " + id);
        }
        throw new BusinessException("Không thể xóa phiếu nhập kho đã ghi sổ nhằm đảm bảo lịch sử tồn kho", HttpStatus.CONFLICT);
    }
}
