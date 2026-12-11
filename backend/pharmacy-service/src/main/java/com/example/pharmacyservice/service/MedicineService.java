package com.example.pharmacyservice.service;

import com.example.pharmacyservice.dto.*;
import com.example.pharmacyservice.entity.Medicine;
import com.example.pharmacyservice.entity.MedicineCategory;
import com.example.pharmacyservice.exception.BusinessException;
import com.example.pharmacyservice.exception.DuplicateResourceException;
import com.example.pharmacyservice.exception.ResourceNotFoundException;
import com.example.pharmacyservice.repository.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@Service
@Transactional
public class MedicineService {

    private final MedicineRepository medicineRepository;
    private final MedicineCategoryRepository categoryRepository;
    private final MedicineBatchRepository batchRepository;
    private final MedicineImportRepository importRepository;
    private final MedicineDispenseItemRepository dispenseItemRepository;
    private final StockExportRepository stockExportRepository;
    private final InventoryTransactionRepository transactionRepository;
    private final MedicineBatchService batchService;

    public MedicineService(MedicineRepository medicineRepository,
                           MedicineCategoryRepository categoryRepository,
                           MedicineBatchRepository batchRepository,
                           MedicineImportRepository importRepository,
                           MedicineDispenseItemRepository dispenseItemRepository,
                           StockExportRepository stockExportRepository,
                           InventoryTransactionRepository transactionRepository,
                           MedicineBatchService batchService) {
        this.medicineRepository = medicineRepository;
        this.categoryRepository = categoryRepository;
        this.batchRepository = batchRepository;
        this.importRepository = importRepository;
        this.dispenseItemRepository = dispenseItemRepository;
        this.stockExportRepository = stockExportRepository;
        this.transactionRepository = transactionRepository;
        this.batchService = batchService;
    }

    public MedicineResponse toResponse(Medicine m) {
        return new MedicineResponse(
                m.getId(),
                m.getCode(),
                m.getName(),
                m.getCategory() != null ? m.getCategory().getId() : null,
                m.getCategory() != null ? m.getCategory().getName() : null,
                m.getActiveIngredient(),
                m.getUnit(),
                m.getManufacturer(),
                m.getPrice(),
                m.getStockQuantity(),
                m.getExpiryDate(),
                m.getPrescriptionRequired(),
                m.getDescription(),
                m.getIsActive(),
                m.getCreatedAt(),
                m.getUpdatedAt()
        );
    }

    @Transactional(readOnly = true)
    public List<MedicineResponse> getAll(Long categoryId) {
        List<Medicine> list = (categoryId != null)
                ? medicineRepository.findByCategoryId(categoryId)
                : medicineRepository.findAll();
        return list.stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public PageResponse<MedicineResponse> search(String keyword, Long categoryId, Boolean isActive,
                                                 int page, int size, String sortBy, String sortDir) {
        Sort sort = "asc".equalsIgnoreCase(sortDir)
                ? Sort.by(sortBy != null && !sortBy.isBlank() ? sortBy : "id").ascending()
                : Sort.by(sortBy != null && !sortBy.isBlank() ? sortBy : "id").descending();
        Pageable pageable = PageRequest.of(Math.max(0, page), Math.max(1, Math.min(size, 100)), sort);
        Page<Medicine> result = medicineRepository.searchMedicines(
                keyword != null ? keyword.trim() : null,
                categoryId,
                isActive,
                pageable
        );
        return new PageResponse<>(
                result.getContent().stream().map(this::toResponse).toList(),
                result.getNumber(),
                result.getSize(),
                result.getTotalElements(),
                result.getTotalPages(),
                result.isLast()
        );
    }

    @Transactional(readOnly = true)
    public MedicineResponse getById(Long id) {
        Medicine m = medicineRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy thuốc với ID: " + id));
        return toResponse(m);
    }

    @Transactional(readOnly = true)
    public Map<String, Object> checkAvailability(Long id, int requiredQuantity) {
        Medicine m = medicineRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy thuốc với ID: " + id));
        boolean notExpired = m.getExpiryDate() == null || !m.getExpiryDate().isBefore(LocalDate.now());
        int stock = m.getStockQuantity() != null ? m.getStockQuantity() : 0;
        boolean available = Boolean.TRUE.equals(m.getIsActive()) && notExpired && stock >= requiredQuantity;
        return Map.of(
                "medicineId", m.getId(),
                "code", m.getCode(),
                "name", m.getName(),
                "unit", m.getUnit(),
                "price", m.getPrice(),
                "isActive", m.getIsActive(),
                "notExpired", notExpired,
                "stockQuantity", stock,
                "requiredQuantity", requiredQuantity,
                "available", available
        );
    }

    @Transactional(readOnly = true)
    public StockAlertResponse getAlerts(int lowStockThreshold, int daysToExpiry) {
        LocalDate today = LocalDate.now();
        LocalDate cutoff = today.plusDays(daysToExpiry);

        List<MedicineResponse> lowStock = medicineRepository
                .findByStockQuantityLessThanEqualAndIsActiveTrue(lowStockThreshold)
                .stream().map(this::toResponse).toList();
        List<MedicineResponse> expiring = medicineRepository
                .findByExpiryDateLessThanEqualAndIsActiveTrue(cutoff)
                .stream()
                .filter(m -> m.getExpiryDate() == null || !m.getExpiryDate().isBefore(today))
                .map(this::toResponse).toList();
        List<MedicineResponse> expired = medicineRepository
                .findByExpiryDateBeforeAndIsActiveTrue(today)
                .stream().map(this::toResponse).toList();
        List<MedicineBatchResponse> expiringBatches = batchRepository
                .findByQuantityRemainingGreaterThanAndExpiryDateLessThanEqualOrderByExpiryDateAsc(0, cutoff)
                .stream().map(batchService::toResponse).toList();

        return new StockAlertResponse(lowStock, expiring, expired, expiringBatches);
    }

    public MedicineResponse create(MedicineRequest request) {
        if (medicineRepository.existsByCodeIgnoreCase(request.code().trim())) {
            throw new DuplicateResourceException("Mã thuốc '" + request.code() + "' đã tồn tại");
        }
        Medicine m = new Medicine();
        applyRequest(m, request);
        return toResponse(medicineRepository.save(m));
    }

    public MedicineResponse update(Long id, MedicineRequest request) {
        Medicine m = medicineRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy thuốc với ID: " + id));
        if (!m.getCode().equalsIgnoreCase(request.code().trim())
                && medicineRepository.existsByCodeIgnoreCase(request.code().trim())) {
            throw new DuplicateResourceException("Mã thuốc '" + request.code() + "' đã tồn tại");
        }
        applyRequest(m, request);
        return toResponse(medicineRepository.save(m));
    }

    public void delete(Long id) {
        Medicine m = medicineRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy thuốc với ID: " + id));
        boolean hasHistory = importRepository.existsByMedicineId(id)
                || dispenseItemRepository.existsByMedicineId(id)
                || stockExportRepository.existsByMedicineId(id)
                || transactionRepository.existsByMedicineId(id)
                || batchRepository.existsByMedicineId(id);
        if (hasHistory) {
            throw new BusinessException("Không thể xóa thuốc '" + m.getName() + "' vì đã phát sinh lịch sử nhập, xuất hoặc cấp phát");
        }
        medicineRepository.delete(m);
    }

    private void applyRequest(Medicine m, MedicineRequest req) {
        m.setCode(req.code().trim());
        m.setName(req.name().trim());
        if (req.categoryId() != null) {
            MedicineCategory cat = categoryRepository.findById(req.categoryId())
                    .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy danh mục thuốc ID: " + req.categoryId()));
            m.setCategory(cat);
        } else {
            m.setCategory(null);
        }
        m.setActiveIngredient(req.activeIngredient());
        m.setUnit(req.unit().trim());
        m.setManufacturer(req.manufacturer());
        m.setPrice(req.price());
        m.setStockQuantity(req.stockQuantity());
        m.setExpiryDate(req.expiryDate());
        m.setPrescriptionRequired(req.prescriptionRequired() != null ? req.prescriptionRequired() : false);
        m.setDescription(req.description());
        m.setIsActive(req.isActive() != null ? req.isActive() : true);
    }
}
