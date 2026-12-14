package com.example.billingservice.messaging;

import com.example.billingservice.config.RabbitMQConfig;
import com.example.billingservice.dto.DailyRevenueSummaryEvent;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.AmqpRejectAndDontRequeueException;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

@Component
public class DailyRevenueSummaryConsumer {

    private static final Logger log = LoggerFactory.getLogger(DailyRevenueSummaryConsumer.class);

    @RabbitListener(queues = RabbitMQConfig.BILLING_DAILY_SUMMARY_QUEUE)
    public void receiveDailySummary(DailyRevenueSummaryEvent summary) {
        if (summary == null || summary.reportDate() == null || summary.totalRevenue() == null) {
            log.warn("Nhận báo cáo doanh thu cuối ngày không hợp lệ -> chuyển sang DLQ ({})", RabbitMQConfig.BILLING_DAILY_SUMMARY_DLQ);
            throw new AmqpRejectAndDontRequeueException("Báo cáo doanh thu cuối ngày không hợp lệ");
        }
        log.info("Consumer [DailyRevenueSummary] -> Đã ghi nhận tổng hợp ngày {}: Tổng={} VNĐ, Đã thanh toán={}/{} hóa đơn",
                summary.reportDate(), summary.totalRevenue(), summary.paidInvoices(), summary.totalInvoices());
    }
}
