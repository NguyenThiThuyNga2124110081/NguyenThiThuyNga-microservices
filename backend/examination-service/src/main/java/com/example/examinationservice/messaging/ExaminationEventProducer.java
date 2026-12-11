package com.example.examinationservice.messaging;

import com.example.examinationservice.config.RabbitMQConfig;
import com.example.examinationservice.dto.ExaminationCompletedEvent;
import com.example.examinationservice.dto.PrescriptionEvent;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.stereotype.Component;

@Component
public class ExaminationEventProducer {

    private final RabbitTemplate rabbitTemplate;

    public ExaminationEventProducer(RabbitTemplate rabbitTemplate) {
        this.rabbitTemplate = rabbitTemplate;
    }

    public void sendExaminationCompleted(ExaminationCompletedEvent event) {
        rabbitTemplate.convertAndSend(
                RabbitMQConfig.EXAMINATION_EXCHANGE,
                RabbitMQConfig.EXAM_COMPLETED_ROUTING_KEY,
                event
        );
        System.out.println("Producer [ExaminationService] -> Gửi sự kiện [examination.completed] cho phiếu khám #"
                + event.examinationId());
    }

    public void sendPrescriptionCreated(PrescriptionEvent event) {
        rabbitTemplate.convertAndSend(
                RabbitMQConfig.EXAMINATION_EXCHANGE,
                RabbitMQConfig.PRESCRIPTION_ROUTING_KEY,
                event
        );
        System.out.println("Producer [ExaminationService] -> Gửi sự kiện [prescription.created] cho đơn thuốc #"
                + event.prescriptionId());
    }
}
