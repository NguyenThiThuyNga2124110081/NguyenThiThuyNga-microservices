package com.example.patientservice.config;

import org.springframework.amqp.core.Binding;
import org.springframework.amqp.core.BindingBuilder;
import org.springframework.amqp.core.DirectExchange;
import org.springframework.amqp.core.Queue;
import org.springframework.amqp.core.QueueBuilder;
import org.springframework.amqp.support.converter.DefaultJacksonJavaTypeMapper;
import org.springframework.amqp.support.converter.JacksonJavaTypeMapper;
import org.springframework.amqp.support.converter.JacksonJsonMessageConverter;
import org.springframework.amqp.support.converter.MessageConverter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class RabbitMQConfig {

    public static final String APPOINTMENT_EXCHANGE = "clinic.appointment.exchange";
    public static final String PATIENT_HISTORY_QUEUE = "patient.appointment.history.queue";
    public static final String APPOINTMENT_ROUTING_KEY = "appointment.created";

    public static final String APPOINTMENT_DLX = "clinic.appointment.dlx";
    public static final String PATIENT_HISTORY_DLQ = "patient.appointment.history.dlq";
    public static final String PATIENT_HISTORY_DLQ_ROUTING_KEY = "appointment.created.dlq";

    public static final String APPOINTMENT_REMINDER_QUEUE = "appointment.reminder.queue";
    public static final String APPOINTMENT_REMINDER_ROUTING_KEY = "appointment.reminder";
    public static final String APPOINTMENT_REMINDER_DLQ = "appointment.reminder.dlq";
    public static final String APPOINTMENT_REMINDER_DLQ_ROUTING_KEY = "appointment.reminder.dlq";

    @Bean
    public DirectExchange appointmentExchange() {
        return new DirectExchange(APPOINTMENT_EXCHANGE, true, false);
    }

    @Bean
    public Queue patientHistoryQueue() {
        return QueueBuilder.durable(PATIENT_HISTORY_QUEUE)
                .withArgument("x-dead-letter-exchange", APPOINTMENT_DLX)
                .withArgument("x-dead-letter-routing-key", PATIENT_HISTORY_DLQ_ROUTING_KEY)
                .build();
    }

    @Bean
    public Binding patientHistoryBinding(Queue patientHistoryQueue, DirectExchange appointmentExchange) {
        return BindingBuilder.bind(patientHistoryQueue)
                .to(appointmentExchange)
                .with(APPOINTMENT_ROUTING_KEY);
    }

    @Bean
    public DirectExchange appointmentDeadLetterExchange() {
        return new DirectExchange(APPOINTMENT_DLX, true, false);
    }

    @Bean
    public Queue patientHistoryDeadLetterQueue() {
        return QueueBuilder.durable(PATIENT_HISTORY_DLQ).build();
    }

    @Bean
    public Binding patientHistoryDlqBinding(Queue patientHistoryDeadLetterQueue,
                                            DirectExchange appointmentDeadLetterExchange) {
        return BindingBuilder.bind(patientHistoryDeadLetterQueue)
                .to(appointmentDeadLetterExchange)
                .with(PATIENT_HISTORY_DLQ_ROUTING_KEY);
    }

    @Bean
    public Queue appointmentReminderQueue() {
        return QueueBuilder.durable(APPOINTMENT_REMINDER_QUEUE)
                .withArgument("x-dead-letter-exchange", APPOINTMENT_DLX)
                .withArgument("x-dead-letter-routing-key", APPOINTMENT_REMINDER_DLQ_ROUTING_KEY)
                .build();
    }

    @Bean
    public Binding appointmentReminderBinding(Queue appointmentReminderQueue, DirectExchange appointmentExchange) {
        return BindingBuilder.bind(appointmentReminderQueue)
                .to(appointmentExchange)
                .with(APPOINTMENT_REMINDER_ROUTING_KEY);
    }

    @Bean
    public Queue appointmentReminderDlq() {
        return QueueBuilder.durable(APPOINTMENT_REMINDER_DLQ).build();
    }

    @Bean
    public Binding appointmentReminderDlqBinding(Queue appointmentReminderDlq,
                                                  DirectExchange appointmentDeadLetterExchange) {
        return BindingBuilder.bind(appointmentReminderDlq)
                .to(appointmentDeadLetterExchange)
                .with(APPOINTMENT_REMINDER_DLQ_ROUTING_KEY);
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
