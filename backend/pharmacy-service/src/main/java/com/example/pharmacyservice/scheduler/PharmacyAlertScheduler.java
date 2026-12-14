package com.example.pharmacyservice.scheduler;

import com.example.pharmacyservice.config.RabbitMQConfig;
import com.example.pharmacyservice.dto.MedicineResponse;
import com.example.pharmacyservice.dto.StockAlertEvent;
import com.example.pharmacyservice.dto.StockAlertResponse;
import com.example.pharmacyservice.service.MedicineService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

/**
 * Tác vụ định kỳ kiểm tra thuốc sắp hết hàng / hết hàng / sắp hết hạn / đã hết hạn và gửi cảnh báo qua RabbitMQ.
 */
@Component
public class PharmacyAlertScheduler {

    private static final Logger log = LoggerFactory.getLogger(PharmacyAlertScheduler.class);
    private static final int LOW_STOCK_THRESHOLD = 20;
    private static final int DAYS_TO_EXPIRY = 30;

    private final MedicineService medicineService;
    private final RabbitTemplate rabbitTemplate;

    public PharmacyAlertScheduler(MedicineService medicineService, RabbitTemplate rabbitTemplate) {
        this.medicineService = medicineService;
        this.rabbitTemplate = rabbitTemplate;
    }

    @Scheduled(cron = "${app.scheduler.pharmacy-alert-cron:0 0 */3 * * *}")
    public Map<String, Object> checkAndPublishStockAlerts() {
        StockAlertResponse alerts = medicineService.getAlerts(LOW_STOCK_THRESHOLD, DAYS_TO_EXPIRY);
        List<StockAlertEvent> events = new ArrayList<>();
        LocalDateTime now = LocalDateTime.now();

        for (MedicineResponse m : alerts.lowStockMedicines()) {
            String type = m.stockQuantity() != null && m.stockQuantity() == 0 ? "OUT_OF_STOCK" : "LOW_STOCK";
            String msg = String.format("Thuốc %s (%s) chỉ còn %d %s trong kho",
                    m.name(), m.code(), m.stockQuantity(), m.unit());
            events.add(new StockAlertEvent(type, m.id(), m.code(), m.name(), m.stockQuantity(), m.expiryDate(), msg, now));
        }

        for (MedicineResponse m : alerts.expiringMedicines()) {
            String msg = String.format("Thuốc %s (%s) sắp hết hạn vào ngày %s", m.name(), m.code(), m.expiryDate());
            events.add(new StockAlertEvent("EXPIRING_SOON", m.id(), m.code(), m.name(), m.stockQuantity(), m.expiryDate(), msg, now));
        }

        for (MedicineResponse m : alerts.expiredMedicines()) {
            String msg = String.format("Thuốc %s (%s) đã hết hạn từ ngày %s", m.name(), m.code(), m.expiryDate());
            events.add(new StockAlertEvent("EXPIRED", m.id(), m.code(), m.name(), m.stockQuantity(), m.expiryDate(), msg, now));
        }

        int published = 0;
        for (StockAlertEvent event : events) {
            try {
                rabbitTemplate.convertAndSend(
                        RabbitMQConfig.PHARMACY_EXCHANGE,
                        RabbitMQConfig.PHARMACY_ALERT_ROUTING_KEY,
                        event
                );
                published++;
            } catch (Exception ex) {
                log.warn("Không thể gửi cảnh báo thuốc {} lên RabbitMQ: {}", event.medicineCode(), ex.getMessage());
            }
        }

        log.info("Scheduler [PharmacyAlert] -> Sắp hết hàng: {}, Sắp hết hạn: {}, Đã hết hạn: {} | Đã gửi {} sự kiện cảnh báo",
                alerts.lowStockMedicines().size(), alerts.expiringMedicines().size(),
                alerts.expiredMedicines().size(), published);

        return Map.of(
                "lowStockCount", alerts.lowStockMedicines().size(),
                "expiringSoonCount", alerts.expiringMedicines().size(),
                "expiredCount", alerts.expiredMedicines().size(),
                "alertsPublished", published
        );
    }
}
