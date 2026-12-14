package com.example.patientservice.messaging;

import com.example.patientservice.config.RabbitMQConfig;
import com.example.patientservice.dto.AppointmentReminderEvent;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.AmqpRejectAndDontRequeueException;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;

@Component
public class AppointmentReminderConsumer {

    private static final Logger log = LoggerFactory.getLogger(AppointmentReminderConsumer.class);
    private final Set<String> sentTodayKeys = ConcurrentHashMap.newKeySet();

    @RabbitListener(queues = RabbitMQConfig.APPOINTMENT_REMINDER_QUEUE)
    public void receiveAppointmentReminder(AppointmentReminderEvent event) {
        if (event == null || event.appointmentId() == null || event.appointmentId() <= 0 || event.patientId() == null) {
            log.warn("Nhận sự kiện nhắc lịch hẹn không hợp lệ -> chuyển sang DLQ ({})", RabbitMQConfig.APPOINTMENT_REMINDER_DLQ);
            throw new AmqpRejectAndDontRequeueException("Sự kiện nhắc lịch hẹn không hợp lệ");
        }
        String dedupKey = event.appointmentId() + ":" + LocalDate.now();
        if (!sentTodayKeys.add(dedupKey)) {
            log.info("Bỏ qua nhắc lịch trùng trong ngày cho lịch hẹn #{}", event.appointmentId());
            return;
        }
        log.info("Consumer [PatientService] -> Tiếp nhận nhắc lịch khám cho bệnh nhân #{}: {}",
                event.patientId(), event.reminderMessage());
    }
}
