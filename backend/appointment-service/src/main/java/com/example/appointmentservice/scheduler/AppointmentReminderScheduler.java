package com.example.appointmentservice.scheduler;

import com.example.appointmentservice.config.RabbitMQConfig;
import com.example.appointmentservice.dto.AppointmentReminderEvent;
import com.example.appointmentservice.entity.Appointment;
import com.example.appointmentservice.repository.AppointmentRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;

/**
 * Tác vụ định kỳ quét các lịch hẹn sắp tới trong 24 giờ tới và gửi sự kiện nhắc lịch qua RabbitMQ.
 */
@Component
public class AppointmentReminderScheduler {

    private static final Logger log = LoggerFactory.getLogger(AppointmentReminderScheduler.class);
    private static final DateTimeFormatter VN_TIME_FMT = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm");

    private final AppointmentRepository appointmentRepository;
    private final RabbitTemplate rabbitTemplate;

    public AppointmentReminderScheduler(AppointmentRepository appointmentRepository, RabbitTemplate rabbitTemplate) {
        this.appointmentRepository = appointmentRepository;
        this.rabbitTemplate = rabbitTemplate;
    }

    @Scheduled(cron = "${app.scheduler.appointment-reminder-cron:0 0 8 * * *}")
    public List<AppointmentReminderEvent> runReminderCheck() {
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime next24h = now.plusHours(24);
        List<Appointment> upcoming = appointmentRepository.findByStatusInAndAppointmentDateTimeBetween(
                List.of("PENDING", "CONFIRMED"), now, next24h);

        List<AppointmentReminderEvent> sentEvents = new ArrayList<>();
        for (Appointment appt : upcoming) {
            String message = String.format("Nhắc lịch khám #%d với %s (%s) lúc %s",
                    appt.getId(), appt.getDoctorName(), appt.getDepartment(),
                    appt.getAppointmentDateTime().format(VN_TIME_FMT));
            AppointmentReminderEvent event = new AppointmentReminderEvent(
                    appt.getId(),
                    appt.getPatientId(),
                    appt.getDoctorName(),
                    appt.getDepartment(),
                    appt.getAppointmentDateTime(),
                    appt.getStatus(),
                    message,
                    LocalDateTime.now()
            );
            try {
                rabbitTemplate.convertAndSend(
                        RabbitMQConfig.APPOINTMENT_EXCHANGE,
                        RabbitMQConfig.APPOINTMENT_REMINDER_ROUTING_KEY,
                        event
                );
                sentEvents.add(event);
            } catch (Exception ex) {
                log.warn("Không thể gửi nhắc lịch hẹn #{} lên RabbitMQ: {}", appt.getId(), ex.getMessage());
            }
        }
        log.info("Scheduler [AppointmentReminder] -> Đã kiểm tra {} lịch hẹn trong 24h tới, gửi {} thông báo nhắc lịch",
                upcoming.size(), sentEvents.size());
        return sentEvents;
    }
}
