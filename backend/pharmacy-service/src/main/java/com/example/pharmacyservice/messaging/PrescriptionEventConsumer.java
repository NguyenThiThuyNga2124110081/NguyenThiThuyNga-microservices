package com.example.pharmacyservice.messaging;

import com.example.pharmacyservice.config.RabbitMQConfig;
import com.example.pharmacyservice.dto.PrescriptionEvent;
import com.example.pharmacyservice.repository.MedicineDispenseRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.AmqpRejectAndDontRequeueException;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;

@Component
public class PrescriptionEventConsumer {

    private static final Logger log = LoggerFactory.getLogger(PrescriptionEventConsumer.class);
    private final MedicineDispenseRepository dispenseRepository;
    private final Set<Long> processedPrescriptionIds = ConcurrentHashMap.newKeySet();

    public PrescriptionEventConsumer(MedicineDispenseRepository dispenseRepository) {
        this.dispenseRepository = dispenseRepository;
    }

    @RabbitListener(queues = RabbitMQConfig.PRESCRIPTION_QUEUE)
    public void receivePrescriptionCreated(PrescriptionEvent event) {
        if (event == null || event.prescriptionId() == null || event.prescriptionId() <= 0) {
            log.warn("Nhận sự kiện đơn thuốc không hợp lệ -> chuyển sang DLQ ({})", RabbitMQConfig.PRESCRIPTION_DLQ);
            throw new AmqpRejectAndDontRequeueException("Sự kiện đơn thuốc từ Examination Service không hợp lệ");
        }
        if (dispenseRepository.existsByPrescriptionId(event.prescriptionId())
                || !processedPrescriptionIds.add(event.prescriptionId())) {
            log.info("Bỏ qua xử lý trùng sự kiện [prescription.created] cho đơn thuốc #{}", event.prescriptionId());
            return;
        }
        log.info("Consumer [PharmacyService] -> Tiếp nhận yêu cầu chuẩn bị đơn thuốc #{} | Bệnh nhân: {} | Bác sĩ: {} | Trạng thái: {}",
                event.prescriptionId(), event.patientName(), event.doctorName(), event.status());
    }
}
