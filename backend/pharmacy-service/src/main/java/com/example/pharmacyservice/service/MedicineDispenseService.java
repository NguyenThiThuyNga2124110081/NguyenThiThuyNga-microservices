package com.example.pharmacyservice.service;

import com.example.pharmacyservice.client.ExaminationClient;
import com.example.pharmacyservice.dto.*;
import com.example.pharmacyservice.entity.Medicine;
import com.example.pharmacyservice.entity.MedicineDispense;
import com.example.pharmacyservice.entity.MedicineDispenseItem;
import com.example.pharmacyservice.exception.BusinessException;
import com.example.pharmacyservice.exception.DuplicateResourceException;
import com.example.pharmacyservice.exception.ResourceNotFoundException;
import com.example.pharmacyservice.messaging.PharmacyEventProducer;
import com.example.pharmacyservice.repository.MedicineDispenseItemRepository;
import com.example.pharmacyservice.repository.MedicineDispenseRepository;
import com.example.pharmacyservice.repository.MedicineRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
@Transactional
public class MedicineDispenseService {

    private final MedicineDispenseRepository dispenseRepository;
    private final MedicineDispenseItemRepository itemRepository;
    private final MedicineRepository medicineRepository;
    private final MedicineBatchService batchService;
    private final ExaminationClient examinationClient;
    private final PharmacyEventProducer pharmacyEventProducer;

    public MedicineDispenseService(MedicineDispenseRepository dispenseRepository,
                                   MedicineDispenseItemRepository itemRepository,
                                   MedicineRepository medicineRepository,
                                   MedicineBatchService batchService,
                                   ExaminationClient examinationClient,
                                   PharmacyEventProducer pharmacyEventProducer) {
        this.dispenseRepository = dispenseRepository;
        this.itemRepository = itemRepository;
        this.medicineRepository = medicineRepository;
        this.batchService = batchService;
        this.examinationClient = examinationClient;
        this.pharmacyEventProducer = pharmacyEventProducer;
    }

    public MedicineDispenseResponse toResponse(MedicineDispense d) {
        List<MedicineDispenseItemResponse> items = itemRepository.findByDispenseId(d.getId())
                .stream()
                .map(i -> new MedicineDispenseItemResponse(
                        i.getId(), i.getMedicineId(), i.getMedicineName(), i.getUnit(),
                        i.getQuantity(), i.getUnitPrice(), i.getLineTotal()
                )).toList();

        return new MedicineDispenseResponse(
                d.getId(), d.getPrescriptionId(), d.getExaminationId(), d.getPatientId(),
                d.getPatientName(), d.getPharmacistName(), d.getTotalAmount(),
                d.getStatus(), d.getNotes(), d.getDispensedAt(), items
        );
    }

    @Transactional(readOnly = true)
    public List<MedicineDispenseResponse> getAll() {
        return dispenseRepository.findAllByOrderByDispensedAtDesc().stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public PageResponse<MedicineDispenseResponse> search(String keyword, String status, Long patientId, int page, int size) {
        Pageable pageable = PageRequest.of(Math.max(0, page), Math.max(1, Math.min(size, 100)), Sort.by("dispensedAt").descending());
        Page<MedicineDispense> result = dispenseRepository.searchDispenses(keyword != null ? keyword.trim() : null, status, patientId, pageable);
        return new PageResponse<>(
                result.getContent().stream().map(this::toResponse).toList(),
                result.getNumber(), result.getSize(),
                result.getTotalElements(), result.getTotalPages(), result.isLast()
        );
    }

    @Transactional(readOnly = true)
    public MedicineDispenseResponse getById(Long id) {
        MedicineDispense d = dispenseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy phiếu xuất thuốc ID: " + id));
        return toResponse(d);
    }

    public MedicineDispenseResponse dispense(MedicineDispenseRequest request) {
        if (request.prescriptionId() != null) {
            if (dispenseRepository.existsByPrescriptionId(request.prescriptionId())) {
                throw new DuplicateResourceException("Đơn thuốc #" + request.prescriptionId() + " đã được cấp phát trước đó, không thể cấp phát trùng");
            }
            PrescriptionDTO remotePrescription = examinationClient.getPrescriptionById(request.prescriptionId());
            if ("DISPENSED".equalsIgnoreCase(remotePrescription.status())
                    || "CANCELLED".equalsIgnoreCase(remotePrescription.status())) {
                throw new BusinessException("Đơn thuốc #" + request.prescriptionId() + " có trạng thái '" + remotePrescription.status() + "', không thể cấp phát", HttpStatus.CONFLICT);
            }
        }

        MedicineDispense dispense = new MedicineDispense();
        dispense.setPrescriptionId(request.prescriptionId());
        dispense.setExaminationId(request.examinationId());
        dispense.setPatientId(request.patientId());
        dispense.setPatientName(request.patientName().trim());
        dispense.setPharmacistName(request.pharmacistName().trim());
        dispense.setNotes(request.notes());
        dispense.setStatus("DISPENSED");

        BigDecimal totalAmount = BigDecimal.ZERO;
        List<MedicineDispenseItem> itemsToSave = new ArrayList<>();

        MedicineDispense savedDispense = dispenseRepository.save(dispense);

        for (MedicineDispenseItemRequest itemReq : request.items()) {
            Medicine med = medicineRepository.findById(itemReq.medicineId())
                    .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy thuốc ID: " + itemReq.medicineId()));

            if (!Boolean.TRUE.equals(med.getIsActive())) {
                throw new BusinessException("Thuốc '" + med.getName() + "' hiện tạm ngưng kinh doanh", HttpStatus.CONFLICT);
            }
            if (med.getExpiryDate() != null && med.getExpiryDate().isBefore(LocalDate.now())) {
                throw new BusinessException("Thuốc '" + med.getName() + "' đã hết hạn sử dụng (" + med.getExpiryDate() + ")", HttpStatus.CONFLICT);
            }

            // FEFO deduction + InventoryTransaction audit trail
            batchService.deductFefoStock(
                    med,
                    itemReq.quantity(),
                    "DISPENSE",
                    savedDispense.getId(),
                    "Cấp phát thuốc cho bệnh nhân " + request.patientName().trim(),
                    request.pharmacistName().trim()
            );
            medicineRepository.save(med);

            BigDecimal lineTotal = med.getPrice().multiply(BigDecimal.valueOf(itemReq.quantity()));
            totalAmount = totalAmount.add(lineTotal);

            MedicineDispenseItem item = new MedicineDispenseItem();
            item.setDispense(savedDispense);
            item.setMedicineId(med.getId());
            item.setMedicineName(med.getName());
            item.setUnit(med.getUnit());
            item.setQuantity(itemReq.quantity());
            item.setUnitPrice(med.getPrice());
            item.setLineTotal(lineTotal);
            itemsToSave.add(item);
        }

        savedDispense.setTotalAmount(totalAmount);
        savedDispense = dispenseRepository.save(savedDispense);
        itemRepository.saveAll(itemsToSave);

        if (request.prescriptionId() != null) {
            examinationClient.markPrescriptionDispensed(request.prescriptionId());
        }

        MedicineDispensedEvent event = new MedicineDispensedEvent(
                savedDispense.getId(),
                savedDispense.getPrescriptionId(),
                savedDispense.getExaminationId(),
                savedDispense.getPatientId(),
                savedDispense.getPatientName(),
                savedDispense.getPharmacistName(),
                savedDispense.getTotalAmount(),
                savedDispense.getStatus(),
                LocalDateTime.now()
        );
        if (TransactionSynchronizationManager.isSynchronizationActive()) {
            TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
                @Override
                public void afterCommit() {
                    pharmacyEventProducer.sendMedicineDispensedEvent(event);
                }
            });
        } else {
            pharmacyEventProducer.sendMedicineDispensedEvent(event);
        }

        return toResponse(savedDispense);
    }

    public void delete(Long id) {
        MedicineDispense existing = dispenseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy phiếu xuất thuốc ID: " + id));
        if ("DISPENSED".equalsIgnoreCase(existing.getStatus())) {
            throw new BusinessException("Không thể xóa phiếu cấp phát thuốc đã xuất kho", HttpStatus.CONFLICT);
        }
        itemRepository.deleteAll(itemRepository.findByDispenseId(id));
        dispenseRepository.delete(existing);
    }
}
