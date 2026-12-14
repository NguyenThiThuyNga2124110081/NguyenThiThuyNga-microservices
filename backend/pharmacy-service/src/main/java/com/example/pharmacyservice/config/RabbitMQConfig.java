package com.example.pharmacyservice.config;

import org.springframework.amqp.core.*;
import org.springframework.amqp.support.converter.DefaultJacksonJavaTypeMapper;
import org.springframework.amqp.support.converter.JacksonJavaTypeMapper;
import org.springframework.amqp.support.converter.JacksonJsonMessageConverter;
import org.springframework.amqp.support.converter.MessageConverter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class RabbitMQConfig {

    public static final String EXAMINATION_EXCHANGE = "clinic.examination.exchange";
    public static final String PRESCRIPTION_QUEUE = "pharmacy.prescription.queue";
    public static final String PRESCRIPTION_ROUTING_KEY = "prescription.created";
    public static final String EXAMINATION_DLX = "clinic.examination.dlx";
    public static final String PRESCRIPTION_DLQ = "pharmacy.prescription.dlq";
    public static final String PRESCRIPTION_DLQ_ROUTING_KEY = "prescription.created.dlq";

    public static final String PHARMACY_EXCHANGE = "clinic.pharmacy.exchange";
    public static final String BILLING_PHARMACY_QUEUE = "billing.pharmacy.queue";
    public static final String MEDICINE_DISPENSED_ROUTING_KEY = "medicine.dispensed";
    public static final String PHARMACY_DLX = "clinic.pharmacy.dlx";
    public static final String BILLING_PHARMACY_DLQ = "billing.pharmacy.dlq";
    public static final String BILLING_PHARMACY_DLQ_ROUTING_KEY = "medicine.dispensed.dlq";

    public static final String PHARMACY_ALERT_QUEUE = "pharmacy.alert.queue";
    public static final String PHARMACY_ALERT_ROUTING_KEY = "pharmacy.stock.alert";
    public static final String PHARMACY_ALERT_DLQ = "pharmacy.alert.dlq";
    public static final String PHARMACY_ALERT_DLQ_ROUTING_KEY = "pharmacy.stock.alert.dlq";

    @Bean
    public DirectExchange examinationExchange() {
        return new DirectExchange(EXAMINATION_EXCHANGE, true, false);
    }

    @Bean
    public Queue prescriptionQueue() {
        return QueueBuilder.durable(PRESCRIPTION_QUEUE)
                .withArgument("x-dead-letter-exchange", EXAMINATION_DLX)
                .withArgument("x-dead-letter-routing-key", PRESCRIPTION_DLQ_ROUTING_KEY)
                .build();
    }

    @Bean
    public Binding prescriptionBinding(Queue prescriptionQueue, DirectExchange examinationExchange) {
        return BindingBuilder.bind(prescriptionQueue).to(examinationExchange).with(PRESCRIPTION_ROUTING_KEY);
    }

    @Bean
    public DirectExchange examinationDlx() {
        return new DirectExchange(EXAMINATION_DLX, true, false);
    }

    @Bean
    public Queue prescriptionDlq() {
        return QueueBuilder.durable(PRESCRIPTION_DLQ).build();
    }

    @Bean
    public Binding prescriptionDlqBinding(Queue prescriptionDlq, DirectExchange examinationDlx) {
        return BindingBuilder.bind(prescriptionDlq).to(examinationDlx).with(PRESCRIPTION_DLQ_ROUTING_KEY);
    }

    @Bean
    public DirectExchange pharmacyExchange() {
        return new DirectExchange(PHARMACY_EXCHANGE, true, false);
    }

    @Bean
    public Queue billingPharmacyQueue() {
        return QueueBuilder.durable(BILLING_PHARMACY_QUEUE)
                .withArgument("x-dead-letter-exchange", PHARMACY_DLX)
                .withArgument("x-dead-letter-routing-key", BILLING_PHARMACY_DLQ_ROUTING_KEY)
                .build();
    }

    @Bean
    public Binding billingPharmacyBinding(Queue billingPharmacyQueue, DirectExchange pharmacyExchange) {
        return BindingBuilder.bind(billingPharmacyQueue).to(pharmacyExchange).with(MEDICINE_DISPENSED_ROUTING_KEY);
    }

    @Bean
    public DirectExchange pharmacyDlx() {
        return new DirectExchange(PHARMACY_DLX, true, false);
    }

    @Bean
    public Queue billingPharmacyDlq() {
        return QueueBuilder.durable(BILLING_PHARMACY_DLQ).build();
    }

    @Bean
    public Binding billingPharmacyDlqBinding(Queue billingPharmacyDlq, DirectExchange pharmacyDlx) {
        return BindingBuilder.bind(billingPharmacyDlq).to(pharmacyDlx).with(BILLING_PHARMACY_DLQ_ROUTING_KEY);
    }

    @Bean
    public Queue pharmacyAlertQueue() {
        return QueueBuilder.durable(PHARMACY_ALERT_QUEUE)
                .withArgument("x-dead-letter-exchange", PHARMACY_DLX)
                .withArgument("x-dead-letter-routing-key", PHARMACY_ALERT_DLQ_ROUTING_KEY)
                .build();
    }

    @Bean
    public Binding pharmacyAlertBinding(Queue pharmacyAlertQueue, DirectExchange pharmacyExchange) {
        return BindingBuilder.bind(pharmacyAlertQueue).to(pharmacyExchange).with(PHARMACY_ALERT_ROUTING_KEY);
    }

    @Bean
    public Queue pharmacyAlertDlq() {
        return QueueBuilder.durable(PHARMACY_ALERT_DLQ).build();
    }

    @Bean
    public Binding pharmacyAlertDlqBinding(Queue pharmacyAlertDlq, DirectExchange pharmacyDlx) {
        return BindingBuilder.bind(pharmacyAlertDlq).to(pharmacyDlx).with(PHARMACY_ALERT_DLQ_ROUTING_KEY);
    }

    @Bean
    public MessageConverter jsonMessageConverter() {
        JacksonJsonMessageConverter converter = new JacksonJsonMessageConverter();
        DefaultJacksonJavaTypeMapper typeMapper = new DefaultJacksonJavaTypeMapper();
        typeMapper.setTypePrecedence(JacksonJavaTypeMapper.TypePrecedence.INFERRED);
        converter.setJavaTypeMapper(typeMapper);
        return converter;
    }
}
