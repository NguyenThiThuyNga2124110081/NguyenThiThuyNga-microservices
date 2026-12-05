package com.example.patientservice.messaging;

import com.example.patientservice.config.RabbitMQConfig;
import com.example.patientservice.dto.AppointmentHistoryEvent;
import com.example.patientservice.dto.PatientAppointmentHistoryResponse;
import com.example.patientservice.service.PatientAppointmentHistoryService;
import org.springframework.amqp.AmqpRejectAndDontRequeueException;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

@Component
public class AppointmentHistoryConsumer {

    private final PatientAppointmentHistoryService historyService;

    public AppointmentHistoryConsumer(PatientAppointmentHistoryService historyService) {
        this.historyService = historyService;
    }

    @RabbitListener(queues = RabbitMQConfig.PATIENT_HISTORY_QUEUE)
    public void receiveAppointmentEvent(AppointmentHistoryEvent event) {
        System.out.println("Consumer [PatientService] -> Nhận sự kiện [" + event.eventType()
                + "] cho lịch hẹn #" + event.appointmentId()
                + ", bệnh nhân #" + event.patientId()
                + " | Thread: " + Thread.currentThread().getName());
        try {
            PatientAppointmentHistoryResponse saved = historyService.recordFromEvent(event);
            System.out.println("Consumer [PatientService] -> Đã lưu lịch sử đặt lịch #" + saved.id()
                    + " cho bệnh nhân " + saved.patientName()
                    + " (Trạng thái: " + saved.status() + ")");
        } catch (AmqpRejectAndDontRequeueException ex) {
            System.err.println("Consumer [PatientService] -> Dữ liệu Message không hợp lệ, chuyển vào DLQ ("
                    + RabbitMQConfig.PATIENT_HISTORY_DLQ + "): " + ex.getMessage());
            throw ex;
        }
    }
}
