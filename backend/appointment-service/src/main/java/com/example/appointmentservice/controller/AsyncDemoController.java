package com.example.appointmentservice.controller;

import com.example.appointmentservice.dto.AppointmentEmailMessage;
import com.example.appointmentservice.dto.AppointmentHistoryEvent;
import com.example.appointmentservice.messaging.AppointmentHistoryProducer;
import com.example.appointmentservice.messaging.EmailProducer;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@RestController
@RequestMapping("/api/demo")
public class AsyncDemoController {

    private final EmailProducer emailProducer;
    private final AppointmentHistoryProducer appointmentHistoryProducer;

    public AsyncDemoController(EmailProducer emailProducer,
                               AppointmentHistoryProducer appointmentHistoryProducer) {
        this.emailProducer = emailProducer;
        this.appointmentHistoryProducer = appointmentHistoryProducer;
    }

    @PostMapping("/appointment")
    public String createAppointment(@Valid @RequestBody AppointmentEmailMessage request) throws InterruptedException {
        System.out.println("Bắt đầu đặt lịch khám cho: " + request.patientName());
        System.out.println("Request Thread: " + Thread.currentThread().getName());
        Thread.sleep(1000);
        System.out.println("Lưu lịch hẹn khám thành công");
        // emailService.sendEmail(); // comment không được xóa
        emailProducer.sendMessage(request);
        System.out.println("Trả Response cho Client");
        return "Đặt lịch khám thành công";
    }

    // API hỗ trợ kiểm thử trường hợp gửi Message không hợp lệ (Lab 04 - Câu D, Test Case 5)
    @PostMapping("/appointment-event/invalid")
    public String sendInvalidAppointmentEvent() {
        AppointmentHistoryEvent invalidEvent = new AppointmentHistoryEvent(
                -1L,
                999999L,
                null,
                "",
                "",
                LocalDateTime.now(),
                "",
                BigDecimal.valueOf(-100),
                "Dữ liệu không hợp lệ để kiểm thử DLQ",
                "INVALID_EVENT",
                LocalDateTime.now()
        );
        appointmentHistoryProducer.sendAppointmentHistoryEvent(invalidEvent);
        return "Đã gửi Message không hợp lệ để kiểm tra xử lý lỗi bên Patient Service";
    }
}
