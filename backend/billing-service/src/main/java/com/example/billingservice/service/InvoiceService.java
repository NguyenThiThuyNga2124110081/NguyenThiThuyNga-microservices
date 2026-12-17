package com.example.billingservice.service;

import com.example.billingservice.client.ExaminationClient;
import com.example.billingservice.client.PatientClient;
import com.example.billingservice.client.PharmacyClient;
import com.example.billingservice.dto.*;
import com.example.billingservice.entity.Invoice;
import com.example.billingservice.entity.InvoiceItem;
import com.example.billingservice.entity.InvoiceStatusHistory;
import com.example.billingservice.exception.BusinessException;
import com.example.billingservice.exception.DuplicateResourceException;
import com.example.billingservice.exception.ResourceNotFoundException;
import com.example.billingservice.repository.InvoiceItemRepository;
import com.example.billingservice.repository.InvoiceRepository;
import com.example.billingservice.repository.InvoiceStatusHistoryRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
@Transactional
public class InvoiceService {

    private final InvoiceRepository invoiceRepository;
    private final InvoiceItemRepository itemRepository;
    private final InvoiceStatusHistoryRepository historyRepository;
    private final PatientClient patientClient;
    private final ExaminationClient examinationClient;
    private final PharmacyClient pharmacyClient;

    public InvoiceService(InvoiceRepository invoiceRepository,
                          InvoiceItemRepository itemRepository,
                          InvoiceStatusHistoryRepository historyRepository,
                          PatientClient patientClient,
                          ExaminationClient examinationClient,
                          PharmacyClient pharmacyClient) {
        this.invoiceRepository = invoiceRepository;
        this.itemRepository = itemRepository;
        this.historyRepository = historyRepository;
        this.patientClient = patientClient;
        this.examinationClient = examinationClient;
        this.pharmacyClient = pharmacyClient;
    }

    public InvoiceResponse toResponse(Invoice inv) {
        List<InvoiceItemResponse> items = itemRepository.findByInvoiceId(inv.getId())
                .stream()
                .map(i -> new InvoiceItemResponse(
                        i.getId(), i.getItemType(), i.getReferenceId(),
                        i.getDescription(), i.getQuantity(), i.getUnitPrice(), i.getLineTotal()
                )).toList();

        return new InvoiceResponse(
                inv.getId(), inv.getInvoiceCode(), inv.getInvoiceType(),
                inv.getPatientId(), inv.getPatientName(),
                inv.getExaminationId(), inv.getDispenseId(),
                inv.getSubtotalAmount(), inv.getInsuranceDiscount(), inv.getAdditionalDiscount(),
                inv.getTotalAmount(), inv.getPaidAmount(), inv.getPaymentStatus(),
                inv.getNotes(), inv.getCreatedAt(), inv.getUpdatedAt(), items
        );
    }

    private void recordStatusHistory(Long invoiceId, String prev, String next, String by, String reason) {
        InvoiceStatusHistory h = new InvoiceStatusHistory();
        h.setInvoiceId(invoiceId);
        h.setPreviousStatus(prev);
        h.setNewStatus(next);
        h.setChangedBy(by != null && !by.isBlank() ? by : "Hệ thống");
        h.setReason(reason);
        historyRepository.save(h);
    }

    private BigDecimal computeInsuranceDiscount(Long patientId, BigDecimal subtotal, boolean applyInsurance) {
        if (!applyInsurance || subtotal.compareTo(BigDecimal.ZERO) <= 0) return BigDecimal.ZERO;
        try {
            PatientInsuranceDTO ins = patientClient.getActiveInsurance(patientId);
            if (ins != null && Boolean.TRUE.equals(ins.isActive()) && ins.coveragePercent() != null && ins.coveragePercent() > 0) {
                return subtotal.multiply(BigDecimal.valueOf(ins.coveragePercent()))
                        .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
            }
        } catch (Exception ignored) {}
        return BigDecimal.ZERO;
    }

    @Transactional(readOnly = true)
    public List<InvoiceResponse> getAll() {
        return invoiceRepository.findAllByOrderByCreatedAtDesc().stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public PageResponse<InvoiceResponse> search(String keyword, String invoiceType, String paymentStatus, Long patientId,
                                                LocalDate fromDate, LocalDate toDate, int page, int size) {
        Pageable pageable = PageRequest.of(Math.max(0, page), Math.max(1, Math.min(size, 100)), Sort.by("createdAt").descending());
        Page<Invoice> result = invoiceRepository.searchInvoices(
                keyword, invoiceType, paymentStatus, patientId,
                fromDate != null ? fromDate.atStartOfDay() : null,
                toDate != null ? toDate.atTime(LocalTime.MAX) : null,
                pageable
        );
        return new PageResponse<>(
                result.getContent().stream().map(this::toResponse).toList(),
                result.getNumber(), result.getSize(),
                result.getTotalElements(), result.getTotalPages(), result.isLast()
        );
    }

    @Transactional(readOnly = true)
    public InvoiceResponse getById(Long id) {
        return toResponse(invoiceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy hóa đơn ID: " + id)));
    }

    @Transactional(readOnly = true)
    public List<InvoiceResponse> getByPatientId(Long patientId) {
        return invoiceRepository.findByPatientIdOrderByCreatedAtDesc(patientId).stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public List<InvoiceStatusHistory> getStatusHistories(Long invoiceId) {
        if (!invoiceRepository.existsById(invoiceId)) {
            throw new ResourceNotFoundException("Không tìm thấy hóa đơn ID: " + invoiceId);
        }
        return historyRepository.findByInvoiceIdOrderByChangedAtDesc(invoiceId);
    }

    public InvoiceResponse createClinicInvoice(ClinicInvoiceCreateRequest request) {
        if (invoiceRepository.existsByExaminationId(request.examinationId())) {
            throw new DuplicateResourceException("Phiếu khám #" + request.examinationId() + " đã được lập hóa đơn trước đó");
        }
        ExaminationDTO exam = examinationClient.getById(request.examinationId());
        if (!"COMPLETED".equalsIgnoreCase(exam.status())) {
            throw new BusinessException("Chỉ được lập hóa đơn khi phiếu khám #" + request.examinationId() + " đã hoàn thành (COMPLETED)", HttpStatus.CONFLICT);
        }
        PatientDTO patient = patientClient.getById(exam.patientId());

        BigDecimal consultationFee = exam.consultationFee() != null && exam.consultationFee().compareTo(BigDecimal.ZERO) > 0
                ? exam.consultationFee()
                : BigDecimal.valueOf(250000);
        BigDecimal insuranceDiscount = computeInsuranceDiscount(patient.id(), consultationFee, Boolean.TRUE.equals(request.applyInsurance()));
        BigDecimal extraDiscount = request.additionalDiscount() != null ? request.additionalDiscount() : BigDecimal.ZERO;
        BigDecimal total = consultationFee.subtract(insuranceDiscount).subtract(extraDiscount);
        if (total.compareTo(BigDecimal.ZERO) < 0) total = BigDecimal.ZERO;

        Invoice inv = new Invoice();
        inv.setInvoiceCode("HDK-" + LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMddHHmmss")) + "-" + exam.id());
        inv.setInvoiceType("CLINIC");
        inv.setPatientId(patient.id());
        inv.setPatientName(patient.fullName());
        inv.setExaminationId(exam.id());
        inv.setSubtotalAmount(consultationFee);
        inv.setInsuranceDiscount(insuranceDiscount);
        inv.setAdditionalDiscount(extraDiscount);
        inv.setTotalAmount(total);
        inv.setPaidAmount(BigDecimal.ZERO);
        inv.setPaymentStatus("UNPAID");
        inv.setNotes(request.notes() != null ? request.notes() : ("Hóa đơn khám bệnh - BS " + exam.doctorName()));
        Invoice saved = invoiceRepository.save(inv);

        InvoiceItem item = new InvoiceItem();
        item.setInvoiceId(saved.getId());
        item.setItemType("CONSULTATION");
        item.setReferenceId(exam.id());
        item.setDescription("Phí khám chuyên khoa (" + exam.department() + ") - " + exam.doctorName());
        item.setQuantity(1);
        item.setUnitPrice(consultationFee);
        item.setLineTotal(consultationFee);
        itemRepository.save(item);

        recordStatusHistory(saved.getId(), null, "UNPAID", "Thu ngân", "Khởi tạo hóa đơn khám bệnh từ phiếu khám #" + exam.id());
        return toResponse(saved);
    }

    public InvoiceResponse createPharmacyInvoice(PharmacyInvoiceCreateRequest request) {
        if (invoiceRepository.existsByDispenseId(request.dispenseId())) {
            throw new DuplicateResourceException("Phiếu cấp phát thuốc #" + request.dispenseId() + " đã được lập hóa đơn trước đó");
        }
        MedicineDispenseDTO dispense = pharmacyClient.getDispenseById(request.dispenseId());
        if (dispense.patientId() != null) {
            patientClient.getById(dispense.patientId());
        }

        BigDecimal subtotal = dispense.totalAmount() != null ? dispense.totalAmount() : BigDecimal.ZERO;
        BigDecimal insuranceDiscount = dispense.patientId() != null
                ? computeInsuranceDiscount(dispense.patientId(), subtotal, Boolean.TRUE.equals(request.applyInsurance()))
                : BigDecimal.ZERO;
        BigDecimal extraDiscount = request.additionalDiscount() != null ? request.additionalDiscount() : BigDecimal.ZERO;
        BigDecimal total = subtotal.subtract(insuranceDiscount).subtract(extraDiscount);
        if (total.compareTo(BigDecimal.ZERO) < 0) total = BigDecimal.ZERO;

        Invoice inv = new Invoice();
        inv.setInvoiceCode("HDT-" + LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMddHHmmss")) + "-" + dispense.id());
        inv.setInvoiceType("PHARMACY");
        inv.setPatientId(dispense.patientId() != null ? dispense.patientId() : 10L);
        inv.setPatientName(dispense.patientName());
        inv.setDispenseId(dispense.id());
        inv.setSubtotalAmount(subtotal);
        inv.setInsuranceDiscount(insuranceDiscount);
        inv.setAdditionalDiscount(extraDiscount);
        inv.setTotalAmount(total);
        inv.setPaidAmount(BigDecimal.ZERO);
        inv.setPaymentStatus("UNPAID");
        inv.setNotes(request.notes() != null ? request.notes() : ("Hóa đơn quầy thuốc - Phiếu xuất #" + dispense.id()));
        Invoice saved = invoiceRepository.save(inv);

        if (dispense.items() != null) {
            List<InvoiceItem> items = dispense.items().stream().map(di -> {
                InvoiceItem item = new InvoiceItem();
                item.setInvoiceId(saved.getId());
                item.setItemType("MEDICINE");
                item.setReferenceId(di.medicineId());
                item.setDescription(di.medicineName() + " (" + di.unit() + ")");
                item.setQuantity(di.quantity());
                item.setUnitPrice(di.unitPrice());
                item.setLineTotal(di.lineTotal());
                return item;
            }).toList();
            itemRepository.saveAll(items);
        }

        recordStatusHistory(saved.getId(), null, "UNPAID", "Thu ngân", "Khởi tạo hóa đơn thuốc từ phiếu xuất #" + dispense.id());
        return toResponse(saved);
    }

    public void createDraftFromExaminationEvent(ExaminationCompletedEvent event) {
        if (invoiceRepository.existsByExaminationId(event.examinationId())) return;
        BigDecimal fee = event.consultationFee() != null && event.consultationFee().compareTo(BigDecimal.ZERO) > 0
                ? event.consultationFee()
                : BigDecimal.valueOf(250000);

        BigDecimal insuranceDiscount = BigDecimal.ZERO;
        try {
            insuranceDiscount = computeInsuranceDiscount(event.patientId(), fee, true);
        } catch (Exception ignored) {
            // Không chặn consumer tạo hóa đơn tự động nếu Patient Service tạm gián đoạn
        }
        BigDecimal total = fee.subtract(insuranceDiscount);
        if (total.compareTo(BigDecimal.ZERO) < 0) total = BigDecimal.ZERO;

        Invoice inv = new Invoice();
        inv.setInvoiceCode("HDK-AUTO-" + event.examinationId());
        inv.setInvoiceType("CLINIC");
        inv.setPatientId(event.patientId());
        inv.setPatientName(event.patientName());
        inv.setExaminationId(event.examinationId());
        inv.setSubtotalAmount(fee);
        inv.setInsuranceDiscount(insuranceDiscount);
        inv.setAdditionalDiscount(BigDecimal.ZERO);
        inv.setTotalAmount(total);
        inv.setPaidAmount(BigDecimal.ZERO);
        inv.setPaymentStatus("UNPAID");
        inv.setNotes("Tạo tự động từ sự kiện hoàn thành khám #" + event.examinationId());
        Invoice saved = invoiceRepository.save(inv);

        InvoiceItem item = new InvoiceItem();
        item.setInvoiceId(saved.getId());
        item.setItemType("CONSULTATION");
        item.setReferenceId(event.examinationId());
        item.setDescription("Phí khám chuyên khoa (" + event.department() + ") - " + event.doctorName());
        item.setQuantity(1);
        item.setUnitPrice(fee);
        item.setLineTotal(fee);
        itemRepository.save(item);

        recordStatusHistory(saved.getId(), null, "UNPAID", "Hệ thống RabbitMQ", "Tự động lập hóa đơn từ examination.completed");
    }

    public void createDraftFromDispenseEvent(MedicineDispensedEvent event) {
        if (invoiceRepository.existsByDispenseId(event.dispenseId())) return;
        BigDecimal total = event.totalAmount() != null ? event.totalAmount() : BigDecimal.ZERO;

        Invoice inv = new Invoice();
        inv.setInvoiceCode("HDT-AUTO-" + event.dispenseId());
        inv.setInvoiceType("PHARMACY");
        inv.setPatientId(event.patientId() != null ? event.patientId() : 10L);
        inv.setPatientName(event.patientName());
        inv.setDispenseId(event.dispenseId());
        inv.setSubtotalAmount(total);
        inv.setInsuranceDiscount(BigDecimal.ZERO);
        inv.setAdditionalDiscount(BigDecimal.ZERO);
        inv.setTotalAmount(total);
        inv.setPaidAmount(BigDecimal.ZERO);
        inv.setPaymentStatus("UNPAID");
        inv.setNotes("Tạo tự động từ sự kiện cấp phát thuốc #" + event.dispenseId());
        Invoice saved = invoiceRepository.save(inv);

        InvoiceItem item = new InvoiceItem();
        item.setInvoiceId(saved.getId());
        item.setItemType("MEDICINE");
        item.setReferenceId(event.dispenseId());
        item.setDescription("Đơn thuốc cấp phát #" + event.dispenseId() + " (" + event.pharmacistName() + ")");
        item.setQuantity(1);
        item.setUnitPrice(total);
        item.setLineTotal(total);
        itemRepository.save(item);

        recordStatusHistory(saved.getId(), null, "UNPAID", "Hệ thống RabbitMQ", "Tự động lập hóa đơn từ medicine.dispensed");
    }

    public InvoiceResponse cancelInvoice(Long id, String reason) {
        Invoice inv = invoiceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy hóa đơn ID: " + id));
        if ("PAID".equalsIgnoreCase(inv.getPaymentStatus())) {
            throw new BusinessException("Không thể hủy hóa đơn đã thanh toán", HttpStatus.CONFLICT);
        }
        String prev = inv.getPaymentStatus();
        inv.setPaymentStatus("CANCELLED");
        Invoice saved = invoiceRepository.save(inv);
        recordStatusHistory(saved.getId(), prev, "CANCELLED", "Thu ngân", reason != null ? reason : "Hủy hóa đơn");
        return toResponse(saved);
    }

    public void delete(Long id) {
        Invoice inv = invoiceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy hóa đơn ID: " + id));
        if ("PAID".equalsIgnoreCase(inv.getPaymentStatus())) {
            throw new BusinessException("Không thể xóa hóa đơn đã thanh toán để đảm bảo tính minh bạch tài chính", HttpStatus.CONFLICT);
        }
        itemRepository.deleteByInvoiceId(id);
        invoiceRepository.delete(inv);
    }

    @Transactional(readOnly = true)
    public RevenueStatisticsResponse getStatistics(String period, LocalDate fromDate, LocalDate toDate) {
        List<Invoice> all = invoiceRepository.findAllByOrderByCreatedAtDesc().stream()
                .filter(i -> fromDate == null || (i.getCreatedAt() != null && !i.getCreatedAt().toLocalDate().isBefore(fromDate)))
                .filter(i -> toDate == null || (i.getCreatedAt() != null && !i.getCreatedAt().toLocalDate().isAfter(toDate)))
                .toList();

        BigDecimal totalRevenue = BigDecimal.ZERO;
        BigDecimal clinicRevenue = BigDecimal.ZERO;
        BigDecimal pharmacyRevenue = BigDecimal.ZERO;
        BigDecimal unpaidAmount = BigDecimal.ZERO;
        long paidCount = 0;
        long unpaidCount = 0;

        DateTimeFormatter fmt = switch (period != null ? period.toUpperCase() : "DAY") {
            case "YEAR" -> DateTimeFormatter.ofPattern("yyyy");
            case "MONTH" -> DateTimeFormatter.ofPattern("MM/yyyy");
            default -> DateTimeFormatter.ofPattern("dd/MM/yyyy");
        };

        Map<String, BigDecimal> grouped = new LinkedHashMap<>();

        for (Invoice inv : all) {
            if ("PAID".equalsIgnoreCase(inv.getPaymentStatus())) {
                paidCount++;
                totalRevenue = totalRevenue.add(inv.getTotalAmount());
                if ("CLINIC".equalsIgnoreCase(inv.getInvoiceType())) {
                    clinicRevenue = clinicRevenue.add(inv.getTotalAmount());
                } else {
                    pharmacyRevenue = pharmacyRevenue.add(inv.getTotalAmount());
                }
                if (inv.getCreatedAt() != null) {
                    String key = inv.getCreatedAt().format(fmt);
                    grouped.merge(key, inv.getTotalAmount(), BigDecimal::add);
                }
            } else if ("UNPAID".equalsIgnoreCase(inv.getPaymentStatus())) {
                unpaidCount++;
                unpaidAmount = unpaidAmount.add(inv.getTotalAmount());
            }
        }

        List<Map<String, Object>> breakdown = grouped.entrySet().stream()
                .map(e -> Map.<String, Object>of("label", e.getKey(), "revenue", e.getValue()))
                .toList();

        return new RevenueStatisticsResponse(
                totalRevenue, clinicRevenue, pharmacyRevenue, unpaidAmount,
                all.size(), paidCount, unpaidCount, breakdown
        );
    }
}
