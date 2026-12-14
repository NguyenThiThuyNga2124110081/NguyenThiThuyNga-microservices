package com.example.appointmentservice.config;

import org.springframework.amqp.core.Binding;
import org.springframework.amqp.core.BindingBuilder;
import org.springframework.amqp.core.DirectExchange;
import org.springframework.amqp.core.Queue;
import org.springframework.amqp.core.QueueBuilder;
import org.springframework.amqp.support.converter.JacksonJsonMessageConverter;
import org.springframework.amqp.support.converter.MessageConverter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class RabbitMQConfig {

    // Câu C - Hàng đợi thông báo Email
    public static final String QUEUE_NAME = "email.queue";
    public static final String DEMO_STRING_QUEUE = "demo.string.queue";

    // Câu D - Giao tiếp bất đồng bộ Appointment Service -> Patient Service
    public static final String APPOINTMENT_EXCHANGE = "clinic.appointment.exchange";
    public static final String PATIENT_HISTORY_QUEUE = "patient.appointment.history.queue";
    public static final String APPOINTMENT_ROUTING_KEY = "appointment.created";

    // Dead Letter Exchange & Queue xử lý Message không hợp lệ
    public static final String APPOINTMENT_DLX = "clinic.appointment.dlx";
    public static final String PATIENT_HISTORY_DLQ = "patient.appointment.history.dlq";
    public static final String PATIENT_HISTORY_DLQ_ROUTING_KEY = "appointment.created.dlq";

    // Tác vụ định kỳ @Scheduled nhắc lịch khám -> RabbitMQ
    public static final String APPOINTMENT_REMINDER_QUEUE = "appointment.reminder.queue";
    public static final String APPOINTMENT_REMINDER_ROUTING_KEY = "appointment.reminder";
    public static final String APPOINTMENT_REMINDER_DLQ = "appointment.reminder.dlq";
    public static final String APPOINTMENT_REMINDER_DLQ_ROUTING_KEY = "appointment.reminder.dlq";

    @Bean
    public Queue emailQueue() {
        return new Queue(QUEUE_NAME, true);
    }

    @Bean
    public Queue demoStringQueue() {
        return new Queue(DEMO_STRING_QUEUE, true);
    }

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
        return new JacksonJsonMessageConverter();
    }
}
