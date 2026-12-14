package com.example.patientservice.messaging;

import com.example.patientservice.config.RabbitMQConfig;
import com.example.patientservice.dto.AppointmentHistoryEvent;
import com.example.patientservice.dto.PatientAppointmentHistoryResponse;
import com.example.patientservice.service.PatientAppointmentHistoryService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.AmqpRejectAndDontRequeueException;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

@Component
public class AppointmentHistoryConsumer {

    private static final Logger log = LoggerFactory.getLogger(AppointmentHistoryConsumer.class);
    private final PatientAppointmentHistoryService historyService;

    public AppointmentHistoryConsumer(PatientAppointmentHistoryService historyService) {
        this.historyService = historyService;
    }

    @RabbitListener(queues = RabbitMQConfig.PATIENT_HISTORY_QUEUE)
    public void receiveAppointmentEvent(AppointmentHistoryEvent event) {
        log.info("Consumer [PatientService] -> Nhận sự kiện [{}] cho lịch hẹn #{}, bệnh nhân #{} | Thread: {}",
                event != null ? event.eventType() : null,
                event != null ? event.appointmentId() : null,
                event != null ? event.patientId() : null,
                Thread.currentThread().getName());
        try {
            PatientAppointmentHistoryResponse saved = historyService.recordFromEvent(event);
            log.info("Consumer [PatientService] -> Đã xử lý lịch sử đặt lịch #{} cho bệnh nhân {} (Trạng thái: {})",
                    saved.id(), saved.patientName(), saved.status());
        } catch (AmqpRejectAndDontRequeueException ex) {
            log.warn("Consumer [PatientService] -> Dữ liệu Message không hợp lệ, chuyển vào DLQ ({}): {}",
                    RabbitMQConfig.PATIENT_HISTORY_DLQ, ex.getMessage());
            throw ex;
        }
    }
}
