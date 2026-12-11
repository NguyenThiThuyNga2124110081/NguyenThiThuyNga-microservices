package com.example.pharmacyservice.service;

import com.example.pharmacyservice.dto.MedicineBatchResponse;
import com.example.pharmacyservice.entity.InventoryTransaction;
import com.example.pharmacyservice.entity.Medicine;
import com.example.pharmacyservice.entity.MedicineBatch;
import com.example.pharmacyservice.exception.BusinessException;
import com.example.pharmacyservice.exception.ResourceNotFoundException;
import com.example.pharmacyservice.repository.InventoryTransactionRepository;
import com.example.pharmacyservice.repository.MedicineBatchRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Service
@Transactional
public class MedicineBatchService {

    private final MedicineBatchRepository batchRepository;
    private final InventoryTransactionRepository transactionRepository;

    public MedicineBatchService(MedicineBatchRepository batchRepository,
                                InventoryTransactionRepository transactionRepository) {
        this.batchRepository = batchRepository;
        this.transactionRepository = transactionRepository;
    }

    public MedicineBatchResponse toResponse(MedicineBatch b) {
        Medicine med = b.getMedicine();
        String computedStatus = b.getStatus();
        if (b.getExpiryDate() != null && b.getExpiryDate().isBefore(LocalDate.now()) && b.getQuantityRemaining() > 0) {
            computedStatus = "EXPIRED";
        } else if (b.getQuantityRemaining() != null && b.getQuantityRemaining() <= 0) {
            computedStatus = "DEPLETED";
        }
        return new MedicineBatchResponse(
                b.getId(),
                med != null ? med.getId() : null,
                med != null ? med.getCode() : null,
                med != null ? med.getName() : null,
                med != null ? med.getUnit() : null,
                b.getBatchNumber(),
                b.getImportPrice(),
                b.getQuantityInitial(),
                b.getQuantityRemaining(),
                b.getExpiryDate(),
                b.getSupplierName(),
                computedStatus,
                b.getCreatedAt(),
                b.getUpdatedAt()
        );
    }

    @Transactional(readOnly = true)
    public List<MedicineBatchResponse> getAll() {
        return batchRepository.findAllByOrderByExpiryDateAsc().stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public List<MedicineBatchResponse> getByMedicineId(Long medicineId) {
        return batchRepository.findByMedicineIdOrderByExpiryDateAsc(medicineId).stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public MedicineBatchResponse getById(Long id) {
        return toResponse(batchRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy lô thuốc ID: " + id)));
    }

    public MedicineBatch registerImportBatch(Medicine med, String batchNumber, Integer qty, BigDecimal importPrice,
                                             LocalDate expiryDate, String supplierName) {
        MedicineBatch batch = batchRepository
                .findFirstByMedicineIdAndBatchNumberIgnoreCase(med.getId(), batchNumber.trim())
                .orElseGet(MedicineBatch::new);

        if (batch.getId() == null) {
            batch.setMedicine(med);
            batch.setBatchNumber(batchNumber.trim());
            batch.setImportPrice(importPrice);
            batch.setQuantityInitial(qty);
            batch.setQuantityRemaining(qty);
            batch.setExpiryDate(expiryDate);
            batch.setSupplierName(supplierName);
            batch.setStatus("ACTIVE");
        } else {
            batch.setQuantityInitial(batch.getQuantityInitial() + qty);
            batch.setQuantityRemaining(batch.getQuantityRemaining() + qty);
            batch.setImportPrice(importPrice);
            batch.setExpiryDate(expiryDate);
            if (supplierName != null) batch.setSupplierName(supplierName);
            batch.setStatus("ACTIVE");
        }
        return batchRepository.save(batch);
    }

    /**
     * FEFO (First Expired First Out): ưu tiên xuất lô có hạn sử dụng gần nhất nhưng chưa hết hạn.
     */
    public void deductFefoStock(Medicine med, int quantityNeeded, String referenceType, Long referenceId,
                                String note, String actor) {
        if (quantityNeeded <= 0) {
            throw new BusinessException("Số lượng xuất phải lớn hơn 0", HttpStatus.BAD_REQUEST);
        }
        int currentStock = med.getStockQuantity() != null ? med.getStockQuantity() : 0;
        if (currentStock < quantityNeeded) {
            throw new BusinessException("Thuốc '" + med.getName() + "' chỉ còn " + currentStock + " " + med.getUnit() + ", không đủ xuất " + quantityNeeded, HttpStatus.CONFLICT);
        }

        List<MedicineBatch> validBatches = batchRepository
                .findByMedicineIdAndQuantityRemainingGreaterThanAndExpiryDateGreaterThanEqualOrderByExpiryDateAsc(
                        med.getId(), 0, LocalDate.now());

        boolean hasAnyBatchHistory = batchRepository.existsByMedicineId(med.getId());
        if (hasAnyBatchHistory) {
            int totalValidBatchQty = validBatches.stream().mapToInt(MedicineBatch::getQuantityRemaining).sum();
            if (totalValidBatchQty < quantityNeeded) {
                throw new BusinessException("Thuốc '" + med.getName() + "' chỉ còn " + totalValidBatchQty + " " + med.getUnit() + " trong các lô còn hạn sử dụng", HttpStatus.CONFLICT);
            }
            int remaining = quantityNeeded;
            int runningBalance = currentStock;
            for (MedicineBatch batch : validBatches) {
                if (remaining <= 0) break;
                int deduct = Math.min(remaining, batch.getQuantityRemaining());
                batch.setQuantityRemaining(batch.getQuantityRemaining() - deduct);
                if (batch.getQuantityRemaining() == 0) {
                    batch.setStatus("DEPLETED");
                }
                batchRepository.save(batch);

                runningBalance -= deduct;
                remaining -= deduct;

                recordTransaction(med, batch.getId(), batch.getBatchNumber(), referenceType,
                        -deduct, runningBalance, referenceType, referenceId, note, actor);
            }
        } else {
            recordTransaction(med, null, null, referenceType,
                    -quantityNeeded, currentStock - quantityNeeded, referenceType, referenceId, note, actor);
        }
        med.setStockQuantity(currentStock - quantityNeeded);
    }

    public void recordTransaction(Medicine med, Long batchId, String batchNumber, String type,
                                  int qtyChange, int balanceAfter, String refType, Long refId,
                                  String note, String actor) {
        InventoryTransaction tx = new InventoryTransaction();
        tx.setMedicineId(med.getId());
        tx.setMedicineName(med.getName());
        tx.setBatchId(batchId);
        tx.setBatchNumber(batchNumber);
        tx.setTransactionType(type);
        tx.setQuantityChange(qtyChange);
        tx.setBalanceAfter(balanceAfter);
        tx.setReferenceType(refType);
        tx.setReferenceId(refId);
        tx.setNote(note);
        tx.setPerformedBy((actor != null && !actor.isBlank()) ? actor : "Dược sĩ");
        transactionRepository.save(tx);
    }
}
