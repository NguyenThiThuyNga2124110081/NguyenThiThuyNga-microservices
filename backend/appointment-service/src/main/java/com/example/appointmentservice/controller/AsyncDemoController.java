package com.example.appointmentservice.controller;

import com.example.appointmentservice.messaging.EmailProducer;
import org.springframework.web.bind.annotation.PostMapping;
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
    public String createAppointment() throws InterruptedException {
        System.out.println("Bắt đầu đặt lịch khám");
        System.out.println("Request Thread: " + Thread.currentThread().getName());
        Thread.sleep(1000);
        System.out.println("Lưu lịch hẹn khám thành công");
        // emailService.sendEmail(); // comment không được xóa
        emailProducer.sendMessage("Gửi Email xác nhận đặt lịch khám");
        System.out.println("Trả Response cho Client");
        return "Đặt lịch khám thành công";
    }
}
