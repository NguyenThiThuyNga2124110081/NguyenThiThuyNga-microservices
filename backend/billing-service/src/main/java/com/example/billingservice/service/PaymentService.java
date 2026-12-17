package com.example.billingservice.service;

import com.example.billingservice.dto.PaymentRequest;
import com.example.billingservice.entity.*;
import com.example.billingservice.exception.BusinessException;
import com.example.billingservice.exception.DuplicateResourceException;
import com.example.billingservice.exception.ResourceNotFoundException;
import com.example.billingservice.messaging.BillingEventProducer;
import com.example.billingservice.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Service
@Transactional
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final PaymentTransactionRepository transactionRepository;
    private final PaymentMethodRepository methodRepository;
    private final InvoiceRepository invoiceRepository;
    private final InvoiceStatusHistoryRepository historyRepository;
    private final BillingEventProducer eventProducer;

    public PaymentService(PaymentRepository paymentRepository,
                          PaymentTransactionRepository transactionRepository,
                          PaymentMethodRepository methodRepository,
                          InvoiceRepository invoiceRepository,
                          InvoiceStatusHistoryRepository historyRepository,
                          BillingEventProducer eventProducer) {
        this.paymentRepository = paymentRepository;
        this.transactionRepository = transactionRepository;
        this.methodRepository = methodRepository;
        this.invoiceRepository = invoiceRepository;
        this.historyRepository = historyRepository;
        this.eventProducer = eventProducer;
    }

    @Transactional(readOnly = true)
    public List<Payment> getAll() {
        return paymentRepository.findAllByOrderByPaidAtDesc();
    }

    @Transactional(readOnly = true)
    public List<Payment> getByInvoiceId(Long invoiceId) {
        return paymentRepository.findByInvoiceIdOrderByPaidAtDesc(invoiceId);
    }

    @Transactional(readOnly = true)
    public List<Payment> getByPatientId(Long patientId) {
        return paymentRepository.findByPatientIdOrderByPaidAtDesc(patientId);
    }

    @Transactional(readOnly = true)
    public List<PaymentTransaction> getTransactions(Long invoiceId) {
        return invoiceId != null
                ? transactionRepository.findByInvoiceIdOrderByCreatedAtDesc(invoiceId)
                : transactionRepository.findAllByOrderByCreatedAtDesc();
    }

    public Payment confirmPayment(PaymentRequest request) {
        Invoice invoice = invoiceRepository.findById(request.invoiceId())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy hóa đơn ID: " + request.invoiceId()));

        if ("CANCELLED".equalsIgnoreCase(invoice.getPaymentStatus())) {
            throw new BusinessException("Hóa đơn đã bị hủy, không thể thanh toán", HttpStatus.CONFLICT);
        }
        if ("PAID".equalsIgnoreCase(invoice.getPaymentStatus())
                || paymentRepository.existsByInvoiceIdAndStatus(invoice.getId(), "SUCCESS")) {
            throw new DuplicateResourceException("Hóa đơn #" + invoice.getInvoiceCode() + " đã được thanh toán trước đó");
        }

        PaymentMethod method = methodRepository.findByCodeIgnoreCase(request.paymentMethodCode().trim())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy phương thức thanh toán mã: " + request.paymentMethodCode()));
        if (!Boolean.TRUE.equals(method.getIsActive())) {
            throw new BusinessException("Phương thức thanh toán '" + method.getName() + "' hiện tạm ngưng", HttpStatus.CONFLICT);
        }

        // Backend tự tính số tiền cần thanh toán theo hóa đơn nếu không truyền hoặc kiểm tra đủ số tiền
        BigDecimal requiredAmount = invoice.getTotalAmount();
        BigDecimal payAmount = (request.amount() != null && request.amount().compareTo(BigDecimal.ZERO) > 0)
                ? request.amount()
                : requiredAmount;
        if (payAmount.compareTo(requiredAmount) < 0) {
            throw new BusinessException("Số tiền thanh toán (" + payAmount + ") nhỏ hơn tổng tiền hóa đơn (" + requiredAmount + ")", HttpStatus.BAD_REQUEST);
        }

        String actor = (request.cashierName() != null && !request.cashierName().isBlank()) ? request.cashierName().trim() : "Thu ngân quầy";
        String codeSuffix = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMddHHmmss"));

        Payment payment = new Payment();
        payment.setPaymentCode("TT-" + codeSuffix + "-" + invoice.getId());
        payment.setInvoiceId(invoice.getId());
        payment.setPatientId(invoice.getPatientId());
        payment.setPaymentMethodCode(method.getCode());
        payment.setPaymentMethodName(method.getName());
        payment.setAmount(requiredAmount);
        payment.setStatus("SUCCESS");
        payment.setCashierName(actor);
        payment.setNote(request.note());
        Payment savedPayment = paymentRepository.save(payment);

        PaymentTransaction tx = new PaymentTransaction();
        tx.setPaymentId(savedPayment.getId());
        tx.setInvoiceId(invoice.getId());
        tx.setTransactionCode("TX-" + codeSuffix + "-" + savedPayment.getId());
        tx.setTransactionType("PAYMENT");
        tx.setAmount(requiredAmount);
        tx.setStatus("SUCCESS");
        tx.setDetails("Thanh toán hóa đơn " + invoice.getInvoiceCode() + " qua " + method.getName());
        transactionRepository.save(tx);

        String prev = invoice.getPaymentStatus();
        invoice.setPaidAmount(requiredAmount);
        invoice.setPaymentStatus("PAID");
        invoiceRepository.save(invoice);

        InvoiceStatusHistory history = new InvoiceStatusHistory();
        history.setInvoiceId(invoice.getId());
        history.setPreviousStatus(prev);
        history.setNewStatus("PAID");
        history.setChangedBy(actor);
        history.setReason("Xác nhận thanh toán thành công qua " + method.getName());
        historyRepository.save(history);

        Long invoiceId = invoice.getId();
        String invoiceCode = invoice.getInvoiceCode();
        Long patientId = invoice.getPatientId();
        if (TransactionSynchronizationManager.isSynchronizationActive()) {
            TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
                @Override
                public void afterCommit() {
                    eventProducer.sendPaymentCompleted(invoiceId, invoiceCode, patientId, requiredAmount);
                }
            });
        } else {
            eventProducer.sendPaymentCompleted(invoiceId, invoiceCode, patientId, requiredAmount);
        }
        return savedPayment;
    }
}
