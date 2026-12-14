package com.example.billingservice.config;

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
    public static final String EXAMINATION_DLX = "clinic.examination.dlx";
    public static final String BILLING_EXAM_QUEUE = "billing.examination.queue";
    public static final String EXAM_COMPLETED_ROUTING_KEY = "examination.completed";
    public static final String BILLING_EXAM_DLQ = "billing.examination.dlq";
    public static final String BILLING_EXAM_DLQ_ROUTING_KEY = "examination.completed.dlq";

    public static final String PHARMACY_EXCHANGE = "clinic.pharmacy.exchange";
    public static final String PHARMACY_DLX = "clinic.pharmacy.dlx";
    public static final String BILLING_PHARMACY_QUEUE = "billing.pharmacy.queue";
    public static final String MEDICINE_DISPENSED_ROUTING_KEY = "medicine.dispensed";
    public static final String BILLING_PHARMACY_DLQ = "billing.pharmacy.dlq";
    public static final String BILLING_PHARMACY_DLQ_ROUTING_KEY = "medicine.dispensed.dlq";

    public static final String BILLING_EXCHANGE = "clinic.billing.exchange";
    public static final String PAYMENT_COMPLETED_ROUTING_KEY = "payment.completed";
    public static final String BILLING_DLX = "clinic.billing.dlx";
    public static final String BILLING_DAILY_SUMMARY_QUEUE = "billing.daily.summary.queue";
    public static final String BILLING_DAILY_SUMMARY_ROUTING_KEY = "billing.daily.summary";
    public static final String BILLING_DAILY_SUMMARY_DLQ = "billing.daily.summary.dlq";
    public static final String BILLING_DAILY_SUMMARY_DLQ_ROUTING_KEY = "billing.daily.summary.dlq";

    @Bean
    public DirectExchange billingExchange() {
        return new DirectExchange(BILLING_EXCHANGE, true, false);
    }

    @Bean
    public DirectExchange examinationExchange() {
        return new DirectExchange(EXAMINATION_EXCHANGE, true, false);
    }

    @Bean
    public DirectExchange examinationDlx() {
        return new DirectExchange(EXAMINATION_DLX, true, false);
    }

    @Bean
    public Queue billingExamQueue() {
        return QueueBuilder.durable(BILLING_EXAM_QUEUE)
                .withArgument("x-dead-letter-exchange", EXAMINATION_DLX)
                .withArgument("x-dead-letter-routing-key", BILLING_EXAM_DLQ_ROUTING_KEY)
                .build();
    }

    @Bean
    public Binding billingExamBinding(Queue billingExamQueue, DirectExchange examinationExchange) {
        return BindingBuilder.bind(billingExamQueue).to(examinationExchange).with(EXAM_COMPLETED_ROUTING_KEY);
    }

    @Bean
    public Queue billingExamDlq() {
        return QueueBuilder.durable(BILLING_EXAM_DLQ).build();
    }

    @Bean
    public Binding billingExamDlqBinding(Queue billingExamDlq, DirectExchange examinationDlx) {
        return BindingBuilder.bind(billingExamDlq).to(examinationDlx).with(BILLING_EXAM_DLQ_ROUTING_KEY);
    }

    @Bean
    public DirectExchange pharmacyExchange() {
        return new DirectExchange(PHARMACY_EXCHANGE, true, false);
    }

    @Bean
    public DirectExchange pharmacyDlx() {
        return new DirectExchange(PHARMACY_DLX, true, false);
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
    public Queue billingPharmacyDlq() {
        return QueueBuilder.durable(BILLING_PHARMACY_DLQ).build();
    }

    @Bean
    public Binding billingPharmacyDlqBinding(Queue billingPharmacyDlq, DirectExchange pharmacyDlx) {
        return BindingBuilder.bind(billingPharmacyDlq).to(pharmacyDlx).with(BILLING_PHARMACY_DLQ_ROUTING_KEY);
    }

    @Bean
    public DirectExchange billingDlx() {
        return new DirectExchange(BILLING_DLX, true, false);
    }

    @Bean
    public Queue billingDailySummaryQueue() {
        return QueueBuilder.durable(BILLING_DAILY_SUMMARY_QUEUE)
                .withArgument("x-dead-letter-exchange", BILLING_DLX)
                .withArgument("x-dead-letter-routing-key", BILLING_DAILY_SUMMARY_DLQ_ROUTING_KEY)
                .build();
    }

    @Bean
    public Binding billingDailySummaryBinding(Queue billingDailySummaryQueue, DirectExchange billingExchange) {
        return BindingBuilder.bind(billingDailySummaryQueue).to(billingExchange).with(BILLING_DAILY_SUMMARY_ROUTING_KEY);
    }

    @Bean
    public Queue billingDailySummaryDlq() {
        return QueueBuilder.durable(BILLING_DAILY_SUMMARY_DLQ).build();
    }

    @Bean
    public Binding billingDailySummaryDlqBinding(Queue billingDailySummaryDlq, DirectExchange billingDlx) {
        return BindingBuilder.bind(billingDailySummaryDlq).to(billingDlx).with(BILLING_DAILY_SUMMARY_DLQ_ROUTING_KEY);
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
