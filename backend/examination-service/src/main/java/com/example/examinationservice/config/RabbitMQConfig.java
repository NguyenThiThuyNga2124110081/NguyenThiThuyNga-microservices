package com.example.examinationservice.config;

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

    public static final String PRESCRIPTION_QUEUE = "pharmacy.prescription.queue";
    public static final String PRESCRIPTION_ROUTING_KEY = "prescription.created";
    public static final String PRESCRIPTION_DLQ = "pharmacy.prescription.dlq";
    public static final String PRESCRIPTION_DLQ_ROUTING_KEY = "prescription.created.dlq";

    public static final String BILLING_EXAM_QUEUE = "billing.examination.queue";
    public static final String EXAM_COMPLETED_ROUTING_KEY = "examination.completed";
    public static final String BILLING_EXAM_DLQ = "billing.examination.dlq";
    public static final String BILLING_EXAM_DLQ_ROUTING_KEY = "examination.completed.dlq";

    @Bean
    public DirectExchange examinationExchange() {
        return new DirectExchange(EXAMINATION_EXCHANGE, true, false);
    }

    @Bean
    public DirectExchange examinationDlx() {
        return new DirectExchange(EXAMINATION_DLX, true, false);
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
    public Queue prescriptionDlq() {
        return QueueBuilder.durable(PRESCRIPTION_DLQ).build();
    }

    @Bean
    public Binding prescriptionDlqBinding(Queue prescriptionDlq, DirectExchange examinationDlx) {
        return BindingBuilder.bind(prescriptionDlq).to(examinationDlx).with(PRESCRIPTION_DLQ_ROUTING_KEY);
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
    public MessageConverter jsonMessageConverter() {
        JacksonJsonMessageConverter converter = new JacksonJsonMessageConverter();
        DefaultJacksonJavaTypeMapper typeMapper = new DefaultJacksonJavaTypeMapper();
        typeMapper.setTypePrecedence(JacksonJavaTypeMapper.TypePrecedence.INFERRED);
        converter.setJavaTypeMapper(typeMapper);
        return converter;
    }
}
