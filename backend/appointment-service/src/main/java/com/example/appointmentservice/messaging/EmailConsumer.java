package com.example.appointmentservice.messaging;

import com.example.appointmentservice.config.RabbitMQConfig;
import com.example.appointmentservice.dto.AppointmentEmailMessage;
import com.example.appointmentservice.service.EmailService;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

@Component
public class EmailConsumer {

    private final EmailService emailService;

    public EmailConsumer(EmailService emailService) {
        this.emailService = emailService;
    }

    @RabbitListener(queues = RabbitMQConfig.QUEUE_NAME)
    public void receiveMessage(AppointmentEmailMessage message) throws InterruptedException {
        System.out.println("Consumer - Nhận Message JSON: " + message);
        System.out.println("Consumer Thread: " + Thread.currentThread().getName());
        emailService.sendEmail(message);
    }
}
