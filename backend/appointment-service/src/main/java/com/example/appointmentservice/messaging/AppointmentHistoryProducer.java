package com.example.appointmentservice.messaging;

import com.example.appointmentservice.config.RabbitMQConfig;
import com.example.appointmentservice.dto.AppointmentHistoryEvent;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.stereotype.Component;

@Component
public class AppointmentHistoryProducer {

    private final RabbitTemplate rabbitTemplate;

    public AppointmentHistoryProducer(RabbitTemplate rabbitTemplate) {
        this.rabbitTemplate = rabbitTemplate;
    }

    public void sendAppointmentHistoryEvent(AppointmentHistoryEvent event) {
        rabbitTemplate.convertAndSend(
                RabbitMQConfig.APPOINTMENT_EXCHANGE,
                RabbitMQConfig.APPOINTMENT_ROUTING_KEY,
                event
        );
        System.out.println("Producer [AppointmentService] -> Đã gửi sự kiện [" + event.eventType()
                + "] cho lịch hẹn #" + event.appointmentId()
                + ", bệnh nhân #" + event.patientId()
                + " (Exchange: " + RabbitMQConfig.APPOINTMENT_EXCHANGE
                + ", RoutingKey: " + RabbitMQConfig.APPOINTMENT_ROUTING_KEY + ")");
    }
}
