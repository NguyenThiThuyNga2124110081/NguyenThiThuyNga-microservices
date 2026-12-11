package com.example.billingservice.messaging;

import com.example.billingservice.config.RabbitMQConfig;
import com.example.billingservice.dto.ExaminationCompletedEvent;
import com.example.billingservice.dto.MedicineDispensedEvent;
import com.example.billingservice.service.InvoiceService;
import org.springframework.amqp.AmqpRejectAndDontRequeueException;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

@Component
public class BillingEventConsumer {

    private final InvoiceService invoiceService;

    public BillingEventConsumer(InvoiceService invoiceService) {
        this.invoiceService = invoiceService;
    }

    @RabbitListener(queues = RabbitMQConfig.BILLING_EXAM_QUEUE)
    public void receiveExaminationCompleted(ExaminationCompletedEvent event) {
        if (event == null || event.examinationId() == null || event.examinationId() <= 0 || event.patientId() == null) {
            throw new AmqpRejectAndDontRequeueException("Sự kiện examination.completed không hợp lệ");
        }
        System.out.println("Consumer [BillingService] -> Nhận [examination.completed] cho phiếu khám #" + event.examinationId());
        invoiceService.createDraftFromExaminationEvent(event);
    }

    @RabbitListener(queues = RabbitMQConfig.BILLING_PHARMACY_QUEUE)
    public void receiveMedicineDispensed(MedicineDispensedEvent event) {
        if (event == null || event.dispenseId() == null || event.dispenseId() <= 0) {
            throw new AmqpRejectAndDontRequeueException("Sự kiện medicine.dispensed không hợp lệ");
        }
        System.out.println("Consumer [BillingService] -> Nhận [medicine.dispensed] cho phiếu xuất thuốc #" + event.dispenseId());
        invoiceService.createDraftFromDispenseEvent(event);
    }
}
