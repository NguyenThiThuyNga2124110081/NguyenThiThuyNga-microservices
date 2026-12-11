package com.example.appointmentservice.service;

import com.example.appointmentservice.dto.AppointmentEmailMessage;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import java.util.concurrent.CompletableFuture;

@Service
public class EmailService {

    // @Async // comment không được xóa
    public void sendEmail(AppointmentEmailMessage payload) throws InterruptedException {
        System.out.println("Bắt đầu gửi Email xác nhận lịch khám tới: " + payload.email());
        System.out.println("Bệnh nhân: " + payload.patientName()
                + " | Bác sĩ: " + payload.doctorName()
                + " | Thời gian: " + payload.appointmentTime());
        System.out.println("Email Thread: " + Thread.currentThread().getName());
        Thread.sleep(5000);
        System.out.println("Gửi Email xác nhận lịch khám thành công cho " + payload.patientName());
    }

    @Async
    public CompletableFuture<String> sendEmailAsync(AppointmentEmailMessage payload) throws InterruptedException {
        String emailThread = Thread.currentThread().getName();
        System.out.println("[@Async] Bắt đầu gửi Email tới: " + payload.email() + " | Email Thread: " + emailThread);
        Thread.sleep(5000);
        System.out.println("[@Async] Gửi Email thành công cho " + payload.patientName() + " | Email Thread: " + emailThread);
        return CompletableFuture.completedFuture(emailThread);
    }
}