package com.example.pharmacyservice.messaging;

import com.example.pharmacyservice.config.RabbitMQConfig;
import com.example.pharmacyservice.dto.PrescriptionEvent;
import org.springframework.amqp.AmqpRejectAndDontRequeueException;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

@Component
public class PrescriptionEventConsumer {

    @RabbitListener(queues = RabbitMQConfig.PRESCRIPTION_QUEUE)
    public void receivePrescriptionCreated(PrescriptionEvent event) {
        if (event == null || event.prescriptionId() == null || event.prescriptionId() <= 0) {
            throw new AmqpRejectAndDontRequeueException("Sự kiện đơn thuốc từ Examination Service không hợp lệ");
        }
        System.out.println("Consumer [PharmacyService] -> Nhận thông báo đơn thuốc mới #"
                + event.prescriptionId() + " | Bệnh nhân: " + event.patientName()
                + " | Bác sĩ: " + event.doctorName() + " | Trạng thái: " + event.status());
    }
}
