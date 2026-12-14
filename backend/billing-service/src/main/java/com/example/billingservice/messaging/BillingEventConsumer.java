package com.example.billingservice.messaging;

import com.example.billingservice.config.RabbitMQConfig;
import com.example.billingservice.dto.ExaminationCompletedEvent;
import com.example.billingservice.dto.MedicineDispensedEvent;
import com.example.billingservice.service.InvoiceService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.AmqpRejectAndDontRequeueException;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

@Component
public class BillingEventConsumer {

    private static final Logger log = LoggerFactory.getLogger(BillingEventConsumer.class);
    private final InvoiceService invoiceService;

    public BillingEventConsumer(InvoiceService invoiceService) {
        this.invoiceService = invoiceService;
    }

    @RabbitListener(queues = RabbitMQConfig.BILLING_EXAM_QUEUE)
    public void receiveExaminationCompleted(ExaminationCompletedEvent event) {
        if (event == null || event.examinationId() == null || event.examinationId() <= 0 || event.patientId() == null) {
            log.warn("Sự kiện examination.completed không hợp lệ -> chuyển sang DLQ ({})", RabbitMQConfig.BILLING_EXAM_DLQ);
            throw new AmqpRejectAndDontRequeueException("Sự kiện examination.completed không hợp lệ");
        }
        log.info("Consumer [BillingService] -> Nhận [examination.completed] cho phiếu khám #{} | Thread: {}",
                event.examinationId(), Thread.currentThread().getName());
        invoiceService.createDraftFromExaminationEvent(event);
    }

    @RabbitListener(queues = RabbitMQConfig.BILLING_PHARMACY_QUEUE)
    public void receiveMedicineDispensed(MedicineDispensedEvent event) {
        if (event == null || event.dispenseId() == null || event.dispenseId() <= 0) {
            log.warn("Sự kiện medicine.dispensed không hợp lệ -> chuyển sang DLQ ({})", RabbitMQConfig.BILLING_PHARMACY_DLQ);
            throw new AmqpRejectAndDontRequeueException("Sự kiện medicine.dispensed không hợp lệ");
        }
        log.info("Consumer [BillingService] -> Nhận [medicine.dispensed] cho phiếu xuất thuốc #{} | Thread: {}",
                event.dispenseId(), Thread.currentThread().getName());
        invoiceService.createDraftFromDispenseEvent(event);
    }
}
