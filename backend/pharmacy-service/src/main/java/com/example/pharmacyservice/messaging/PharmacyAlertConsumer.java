package com.example.pharmacyservice.messaging;

import com.example.pharmacyservice.config.RabbitMQConfig;
import com.example.pharmacyservice.dto.StockAlertEvent;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.AmqpRejectAndDontRequeueException;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;

@Component
public class PharmacyAlertConsumer {

    private static final Logger log = LoggerFactory.getLogger(PharmacyAlertConsumer.class);
    private final Set<String> processedTodayAlerts = ConcurrentHashMap.newKeySet();

    @RabbitListener(queues = RabbitMQConfig.PHARMACY_ALERT_QUEUE)
    public void receiveStockAlert(StockAlertEvent event) {
        if (event == null || event.medicineId() == null || event.alertType() == null) {
            log.warn("Nhận cảnh báo thuốc không hợp lệ -> chuyển sang DLQ ({})", RabbitMQConfig.PHARMACY_ALERT_DLQ);
            throw new AmqpRejectAndDontRequeueException("Sự kiện cảnh báo kho thuốc không hợp lệ");
        }
        String dedupKey = event.alertType() + ":" + event.medicineId() + ":" + LocalDate.now();
        if (!processedTodayAlerts.add(dedupKey)) {
            log.debug("Đã ghi nhận cảnh báo {} trong ngày cho thuốc #{}", event.alertType(), event.medicineId());
            return;
        }
        log.warn("Consumer [PharmacyAlert] [{}] -> {}", event.alertType(), event.message());
    }
}
