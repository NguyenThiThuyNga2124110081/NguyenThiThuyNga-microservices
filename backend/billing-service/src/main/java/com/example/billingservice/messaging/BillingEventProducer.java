package com.example.billingservice.messaging;

import com.example.billingservice.config.RabbitMQConfig;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Map;

@Component
public class BillingEventProducer {

    private final RabbitTemplate rabbitTemplate;

    public BillingEventProducer(RabbitTemplate rabbitTemplate) {
        this.rabbitTemplate = rabbitTemplate;
    }

    public void sendPaymentCompleted(Long invoiceId, String invoiceCode, Long patientId, BigDecimal amount) {
        rabbitTemplate.convertAndSend(
                RabbitMQConfig.BILLING_EXCHANGE,
                RabbitMQConfig.PAYMENT_COMPLETED_ROUTING_KEY,
                Map.of(
                        "invoiceId", invoiceId,
                        "invoiceCode", invoiceCode,
                        "patientId", patientId,
                        "amount", amount,
                        "status", "PAID",
                        "occurredAt", LocalDateTime.now().toString()
                )
        );
    }
}
