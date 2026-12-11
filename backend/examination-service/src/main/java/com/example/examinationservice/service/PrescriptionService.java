package com.example.examinationservice.service;

import com.example.examinationservice.client.PharmacyClient;
import com.example.examinationservice.dto.*;
import com.example.examinationservice.entity.Examination;
import com.example.examinationservice.entity.Prescription;
import com.example.examinationservice.entity.PrescriptionItem;
import com.example.examinationservice.exception.BusinessException;
import com.example.examinationservice.exception.ResourceNotFoundException;
import com.example.examinationservice.messaging.ExaminationEventProducer;
import com.example.examinationservice.repository.ExaminationRepository;
import com.example.examinationservice.repository.PrescriptionItemRepository;
import com.example.examinationservice.repository.PrescriptionRepository;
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
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
@Transactional
public class PrescriptionService {

    private final PrescriptionRepository repository;
    private final PrescriptionItemRepository itemRepository;
    private final ExaminationRepository examinationRepository;
    private final PharmacyClient pharmacyClient;
    private final ExaminationEventProducer eventProducer;

    public PrescriptionService(PrescriptionRepository repository,
                               PrescriptionItemRepository itemRepository,
                               ExaminationRepository examinationRepository,
                               PharmacyClient pharmacyClient,
                               ExaminationEventProducer eventProducer) {
        this.repository = repository;
        this.itemRepository = itemRepository;
        this.examinationRepository = examinationRepository;
        this.pharmacyClient = pharmacyClient;
        this.eventProducer = eventProducer;
    }

    public PrescriptionResponse toResponse(Prescription p) {
        List<PrescriptionItemResponse> itemResponses = itemRepository.findByPrescriptionId(p.getId())
                .stream()
                .map(i -> new PrescriptionItemResponse(
                        i.getId(), i.getMedicineId(), i.getMedicineName(), i.getUnit(),
                        i.getQuantity(), i.getDosage(), i.getUsageInstructions(),
                        i.getUnitPrice(), i.getUnitPrice().multiply(BigDecimal.valueOf(i.getQuantity()))
                ))
                .toList();
        BigDecimal total = itemResponses.stream()
                .map(PrescriptionItemResponse::lineTotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return new PrescriptionResponse(
                p.getId(), p.getExaminationId(), p.getPatientId(), p.getPatientName(),
                p.getDoctorId(), p.getDoctorName(), p.getFollowUpDate(), p.getNotes(),
                p.getStatus(), total, p.getCreatedAt(), p.getUpdatedAt(), itemResponses
        );
    }

    @Transactional(readOnly = true)
    public List<PrescriptionResponse> getAll() {
        return repository.findAllByOrderByCreatedAtDesc().stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public PageResponse<PrescriptionResponse> search(String keyword, String status, Long patientId, int page, int size) {
        Pageable pageable = PageRequest.of(Math.max(0, page), Math.max(1, Math.min(size, 100)), Sort.by("createdAt").descending());
        Page<Prescription> result = repository.searchPrescriptions(keyword, status, patientId, pageable);
        return new PageResponse<>(
                result.getContent().stream().map(this::toResponse).toList(),
                result.getNumber(), result.getSize(),
                result.getTotalElements(), result.getTotalPages(), result.isLast()
        );
    }

    @Transactional(readOnly = true)
    public PrescriptionResponse getById(Long id) {
        return toResponse(repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy đơn thuốc ID: " + id)));
    }

    @Transactional(readOnly = true)
    public List<PrescriptionResponse> getByPatientId(Long patientId) {
        return repository.findByPatientIdOrderByCreatedAtDesc(patientId).stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public List<PrescriptionResponse> getByExaminationId(Long examinationId) {
        return repository.findByExaminationIdOrderByCreatedAtDesc(examinationId).stream().map(this::toResponse).toList();
    }

    private List<PrescriptionItem> buildVerifiedItems(Long prescriptionId, List<PrescriptionItemRequest> reqItems) {
        List<PrescriptionItem> list = new ArrayList<>();
        for (PrescriptionItemRequest req : reqItems) {
            MedicineAvailabilityDTO med = pharmacyClient.checkAvailability(req.medicineId(), req.quantity());
            if (!Boolean.TRUE.equals(med.isActive())) {
                throw new BusinessException("Thuốc '" + med.name() + "' đã ngừng sử dụng tại quầy thuốc", HttpStatus.CONFLICT);
            }
            if (!Boolean.TRUE.equals(med.notExpired())) {
                throw new BusinessException("Thuốc '" + med.name() + "' đã hết hạn sử dụng", HttpStatus.CONFLICT);
            }
            if (!Boolean.TRUE.equals(med.available())) {
                throw new BusinessException("Thuốc '" + med.name() + "' chỉ còn " + med.stockQuantity() + " " + med.unit() + ", không đủ số lượng kê " + req.quantity(), HttpStatus.CONFLICT);
            }

            PrescriptionItem item = new PrescriptionItem();
            item.setPrescriptionId(prescriptionId);
            item.setMedicineId(med.medicineId());
            item.setMedicineName(med.name());
            item.setUnit(med.unit());
            item.setQuantity(req.quantity());
            item.setDosage(req.dosage().trim());
            item.setUsageInstructions(req.usageInstructions());
            item.setUnitPrice(med.price() != null ? med.price() : BigDecimal.ZERO);
            list.add(item);
        }
        return list;
    }

    public PrescriptionResponse create(PrescriptionRequest request) {
        Examination exam = examinationRepository.findById(request.examinationId())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy phiếu khám ID: " + request.examinationId()));
        if ("CANCELLED".equalsIgnoreCase(exam.getStatus())) {
            throw new BusinessException("Không thể kê đơn cho phiếu khám đã hủy", HttpStatus.CONFLICT);
        }

        List<PrescriptionItem> verifiedItems = buildVerifiedItems(null, request.items());

        Prescription prescription = new Prescription();
        prescription.setExaminationId(exam.getId());
        prescription.setPatientId(exam.getPatientId());
        prescription.setPatientName(exam.getPatientName());
        prescription.setDoctorId(exam.getDoctorId());
        prescription.setDoctorName(exam.getDoctorName());
        prescription.setFollowUpDate(request.followUpDate());
        prescription.setNotes(request.notes());
        prescription.setStatus("PENDING_DISPENSE");

        Prescription saved = repository.save(prescription);
        verifiedItems.forEach(i -> i.setPrescriptionId(saved.getId()));
        itemRepository.saveAll(verifiedItems);

        PrescriptionEvent event = new PrescriptionEvent(
                saved.getId(), saved.getExaminationId(), saved.getPatientId(),
                saved.getPatientName(), saved.getDoctorId(), saved.getDoctorName(),
                saved.getStatus(), LocalDateTime.now()
        );
        if (TransactionSynchronizationManager.isSynchronizationActive()) {
            TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
                @Override
                public void afterCommit() {
                    eventProducer.sendPrescriptionCreated(event);
                }
            });
        } else {
            eventProducer.sendPrescriptionCreated(event);
        }

        return toResponse(saved);
    }

    public PrescriptionResponse update(Long id, PrescriptionRequest request) {
        Prescription existing = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy đơn thuốc ID: " + id));
        if ("DISPENSED".equalsIgnoreCase(existing.getStatus())) {
            throw new BusinessException("Không thể chỉnh sửa đơn thuốc đã được cấp phát tại quầy thuốc", HttpStatus.CONFLICT);
        }

        List<PrescriptionItem> verifiedItems = buildVerifiedItems(existing.getId(), request.items());
        existing.setFollowUpDate(request.followUpDate());
        existing.setNotes(request.notes());
        Prescription saved = repository.save(existing);

        itemRepository.deleteByPrescriptionId(saved.getId());
        itemRepository.saveAll(verifiedItems);
        return toResponse(saved);
    }

    public PrescriptionResponse markDispensed(Long id) {
        Prescription existing = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy đơn thuốc ID: " + id));
        if ("CANCELLED".equalsIgnoreCase(existing.getStatus())) {
            throw new BusinessException("Đơn thuốc đã hủy, không thể cấp phát", HttpStatus.CONFLICT);
        }
        existing.setStatus("DISPENSED");
        return toResponse(repository.save(existing));
    }

    public void delete(Long id) {
        Prescription existing = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy đơn thuốc ID: " + id));
        if ("DISPENSED".equalsIgnoreCase(existing.getStatus())) {
            throw new BusinessException("Không thể xóa đơn thuốc đã cấp phát", HttpStatus.CONFLICT);
        }
        itemRepository.deleteByPrescriptionId(id);
        repository.delete(existing);
    }
}
