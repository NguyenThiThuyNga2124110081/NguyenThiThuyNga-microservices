package com.example.appointmentservice.controller;

import com.example.appointmentservice.config.RabbitMQConfig;
import com.example.appointmentservice.dto.AppointmentEmailMessage;
import com.example.appointmentservice.dto.AppointmentHistoryEvent;
import com.example.appointmentservice.messaging.AppointmentHistoryProducer;
import com.example.appointmentservice.messaging.EmailProducer;
import com.example.appointmentservice.service.EmailService;
import jakarta.validation.Valid;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Map;

@RestController
@RequestMapping("/api/demo")
public class AsyncDemoController {

    private final EmailService emailService;
    private final EmailProducer emailProducer;
    private final AppointmentHistoryProducer appointmentHistoryProducer;
    private final RabbitTemplate rabbitTemplate;

    public AsyncDemoController(EmailService emailService,
                               EmailProducer emailProducer,
                               AppointmentHistoryProducer appointmentHistoryProducer,
                               RabbitTemplate rabbitTemplate) {
        this.emailService = emailService;
        this.emailProducer = emailProducer;
        this.appointmentHistoryProducer = appointmentHistoryProducer;
        this.rabbitTemplate = rabbitTemplate;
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

    // Lab 04 Câu A - Demo Đồng bộ (~1s xử lý + gửi Email trên cùng Thread)
    @PostMapping("/appointment/sync")
    public Map<String, Object> createDemoAppointmentSync(@Valid @RequestBody AppointmentEmailMessage request) throws InterruptedException {
        long start = System.currentTimeMillis();
        String requestThread = Thread.currentThread().getName();
        Thread.sleep(1000);
        EmailService.EmailDeliveryResult result = emailService.sendEmail(request);
        long elapsed = System.currentTimeMillis() - start;
        return Map.of(
                "mode", "SYNC",
                "mailMode", result.mailMode(),
                "sent", result.sent(),
                "to", request.email(),
                "detail", result.detail(),
                "message", "Xử lý đồng bộ hoàn tất (Client chờ gửi Email xong)",
                "requestThread", requestThread,
                "emailThread", result.emailThread(),
                "durationMs", elapsed
        );
    }

    // Lab 04 Câu A - Demo Bất đồng bộ @Async (~1 giây, Email gửi ở Thread nền)
    @PostMapping("/appointment/async")
    public Map<String, Object> createDemoAppointmentAsync(@Valid @RequestBody AppointmentEmailMessage request) throws InterruptedException {
        long start = System.currentTimeMillis();
        String requestThread = Thread.currentThread().getName();
        Thread.sleep(1000);
        emailService.sendEmailAsync(request);
        long elapsed = System.currentTimeMillis() - start;
        return Map.of(
                "mode", "ASYNC",
                "mailMode", emailService.isSmtpConfigured() ? "REAL_SMTP" : "SIMULATION",
                "to", request.email(),
                "message", "Xử lý bất đồng bộ @Async thành công (Email đang gửi ở Thread nền)",
                "requestThread", requestThread,
                "emailThread", "Chạy ở Thread khác (@Async taskExecutor)",
                "durationMs", elapsed
        );
    }

    // Lab 04 Câu C - Demo gửi Message qua RabbitMQ (~1 giây, Consumer gửi Email ở Thread nền)
    @PostMapping("/appointment/rabbitmq")
    public Map<String, Object> createDemoAppointmentRabbitMQ(@Valid @RequestBody AppointmentEmailMessage request) throws InterruptedException {
        long start = System.currentTimeMillis();
        String requestThread = Thread.currentThread().getName();
        Thread.sleep(1000);
        emailProducer.sendMessage(request);
        long elapsed = System.currentTimeMillis() - start;
        return Map.of(
                "mode", "RABBITMQ_JSON",
                "mailMode", emailService.isSmtpConfigured() ? "REAL_SMTP" : "SIMULATION",
                "queue", RabbitMQConfig.QUEUE_NAME,
                "to", request.email(),
                "message", "Đã lưu lịch khám và đẩy Message JSON vào RabbitMQ queue " + RabbitMQConfig.QUEUE_NAME,
                "requestThread", requestThread,
                "durationMs", elapsed
        );
    }

    // Lab 04 Câu C - Demo gửi Message dạng String qua RabbitMQ
    @PostMapping("/string")
    public Map<String, Object> sendDemoString(@RequestBody Map<String, String> body) {
        String content = body.getOrDefault("message", "Xin chào từ Appointment Service - Lab 04 RabbitMQ String");
        rabbitTemplate.convertAndSend(RabbitMQConfig.DEMO_STRING_QUEUE, content);
        System.out.println("Producer [String] -> Đã gửi tới " + RabbitMQConfig.DEMO_STRING_QUEUE + ": " + content);
        return Map.of(
                "queue", RabbitMQConfig.DEMO_STRING_QUEUE,
                "sentMessage", content
        );
    }

    @RabbitListener(queues = RabbitMQConfig.DEMO_STRING_QUEUE)
    public void receiveDemoString(String message) {
        System.out.println("Consumer [String] -> Nhận từ " + RabbitMQConfig.DEMO_STRING_QUEUE + ": " + message);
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
