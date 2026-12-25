package com.example.appointmentservice.service;

import com.example.appointmentservice.dto.AppointmentEmailMessage;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.MailException;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;
import java.util.concurrent.CompletableFuture;

@Service
public class EmailService {

    private static final Logger log = LoggerFactory.getLogger(EmailService.class);

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username:}")
    private String mailUsername;

    @Value("${spring.mail.password:}")
    private String mailPassword;

    @Value("${app.mail.from:}")
    private String mailFrom;

    public EmailService(ObjectProvider<JavaMailSender> mailSenderProvider) {
        this.mailSender = mailSenderProvider.getIfAvailable();
    }

    public record EmailDeliveryResult(boolean sent, String mailMode, String emailThread, String detail) {}

    public boolean isSmtpConfigured() {
        return mailSender != null
                && isRealConfig(mailUsername)
                && isRealConfig(mailPassword);
    }

    private boolean isRealConfig(String value) {
        if (value == null) {
            return false;
        }
        String trimmed = value.trim();
        return !trimmed.isEmpty() && !trimmed.startsWith("your_");
    }

    // @Async // comment không được xóa
    public EmailDeliveryResult sendEmail(AppointmentEmailMessage payload) throws InterruptedException {
        return dispatchEmail(payload, "SYNC/CONSUMER");
    }

    @Async
    public CompletableFuture<EmailDeliveryResult> sendEmailAsync(AppointmentEmailMessage payload) throws InterruptedException {
        EmailDeliveryResult result = dispatchEmail(payload, "@Async");
        return CompletableFuture.completedFuture(result);
    }

    private EmailDeliveryResult dispatchEmail(AppointmentEmailMessage payload, String modeLabel) throws InterruptedException {
        String emailThread = Thread.currentThread().getName();
        log.info("[{}] Bắt đầu gửi Email xác nhận lịch khám tới: {} | Bệnh nhân: {} | Bác sĩ: {} | Giờ khám: {} | Thread: {}",
                modeLabel, payload.email(), payload.patientName(), payload.doctorName(), payload.appointmentTime(), emailThread);

        if (!isSmtpConfigured()) {
            log.warn("[{}] Chưa cấu hình MAIL_USERNAME / MAIL_APP_PASSWORD trong .env -> chạy chế độ mô phỏng 5 giây.", modeLabel);
            Thread.sleep(5000);
            log.info("[{}] [MÔ PHỎNG] Hoàn tất gửi Email cho {} | Thread: {}", modeLabel, payload.email(), emailThread);
            return new EmailDeliveryResult(false, "SIMULATION", emailThread,
                    "Chưa cấu hình MAIL_USERNAME / MAIL_APP_PASSWORD trong .env (đã mô phỏng 5 giây)");
        }

        try {
            MimeMessage mimeMessage = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(mimeMessage, StandardCharsets.UTF_8.name());

            String senderAddress = isRealConfig(mailFrom) ? mailFrom.trim() : mailUsername.trim();
            helper.setFrom(senderAddress);
            helper.setTo(payload.email().trim());
            helper.setSubject("[MediCare] Xác nhận đặt lịch khám - " + payload.patientName());
            helper.setText(buildEmailBody(payload, modeLabel, emailThread), false);

            long sendStart = System.currentTimeMillis();
            mailSender.send(mimeMessage);
            long sendMs = System.currentTimeMillis() - sendStart;

            log.info("[{}] ĐÃ GỬI EMAIL THẬT thành công tới {} trong {} ms | Thread: {}",
                    modeLabel, payload.email(), sendMs, emailThread);
            return new EmailDeliveryResult(true, "REAL_SMTP", emailThread,
                    "Đã gửi email thật tới " + payload.email() + " trong " + sendMs + " ms");
        } catch (MessagingException | MailException ex) {
            log.error("[{}] Gửi email thật tới {} thất bại: {}", modeLabel, payload.email(), ex.getMessage(), ex);
            return new EmailDeliveryResult(false, "REAL_SMTP_ERROR", emailThread,
                    "Lỗi gửi SMTP: " + ex.getMessage());
        }
    }

    private String buildEmailBody(AppointmentEmailMessage payload, String modeLabel, String emailThread) {
        String noteText = (payload.note() != null && !payload.note().isBlank()) ? payload.note() : "Không có ghi chú";
        return """
                Xin chào %s,

                Phòng khám MediCare xác nhận thông tin lịch khám của bạn như sau:
                - Bệnh nhân: %s
                - Bác sĩ phụ trách: %s
                - Thời gian khám: %s
                - Ghi chú: %s

                [Thông tin kỹ thuật kiểm thử]
                - Chế độ gửi: %s
                - Thread xử lý gửi mail: %s

                Trân trọng,
                Hệ thống Quản lý Phòng khám & Quầy thuốc MediCare
                """.formatted(
                payload.patientName(),
                payload.patientName(),
                payload.doctorName(),
                payload.appointmentTime(),
                noteText,
                modeLabel,
                emailThread
        );
    }
}