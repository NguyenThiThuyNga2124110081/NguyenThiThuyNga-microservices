package com.example.appointmentservice.service;

import com.example.appointmentservice.dto.AppointmentEmailMessage;
import org.springframework.stereotype.Service;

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
}
