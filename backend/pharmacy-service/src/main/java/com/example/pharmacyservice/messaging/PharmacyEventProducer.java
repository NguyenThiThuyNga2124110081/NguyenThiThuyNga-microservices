package com.example.pharmacyservice.messaging;

import com.example.pharmacyservice.config.RabbitMQConfig;
import com.example.pharmacyservice.dto.MedicineDispensedEvent;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.stereotype.Component;

@Component
public class PharmacyEventProducer {

    private final RabbitTemplate rabbitTemplate;

    public PharmacyEventProducer(RabbitTemplate rabbitTemplate) {
        this.rabbitTemplate = rabbitTemplate;
    }

    public void sendMedicineDispensedEvent(MedicineDispensedEvent event) {
        rabbitTemplate.convertAndSend(
                RabbitMQConfig.PHARMACY_EXCHANGE,
                RabbitMQConfig.MEDICINE_DISPENSED_ROUTING_KEY,
                event
        );
        System.out.println("Producer [PharmacyService] -> Gửi sự kiện [medicine.dispensed] cho phiếu xuất #"
                + event.dispenseId() + ", bệnh nhân " + event.patientName());
    }
}
