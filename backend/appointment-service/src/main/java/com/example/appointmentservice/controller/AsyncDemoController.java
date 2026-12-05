package com.example.appointmentservice.controller;

import com.example.appointmentservice.dto.AppointmentEmailMessage;
import com.example.appointmentservice.messaging.EmailProducer;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/demo")
public class AsyncDemoController {

    private final EmailProducer emailProducer;

    public AsyncDemoController(EmailProducer emailProducer) {
        this.emailProducer = emailProducer;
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
}
