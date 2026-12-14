package com.example.billingservice.scheduler;

import com.example.billingservice.config.RabbitMQConfig;
import com.example.billingservice.dto.DailyRevenueSummaryEvent;
import com.example.billingservice.dto.RevenueStatisticsResponse;
import com.example.billingservice.service.InvoiceService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * Tác vụ định kỳ cuối ngày tổng hợp doanh thu phòng khám & quầy thuốc rồi phát sự kiện lên RabbitMQ.
 */
@Component
public class DailyRevenueScheduler {

    private static final Logger log = LoggerFactory.getLogger(DailyRevenueScheduler.class);

    private final InvoiceService invoiceService;
    private final RabbitTemplate rabbitTemplate;

    public DailyRevenueScheduler(InvoiceService invoiceService, RabbitTemplate rabbitTemplate) {
        this.invoiceService = invoiceService;
        this.rabbitTemplate = rabbitTemplate;
    }

    @Scheduled(cron = "${app.scheduler.daily-revenue-cron:0 55 23 * * *}")
    public DailyRevenueSummaryEvent generateAndPublishDailySummary() {
        LocalDate today = LocalDate.now();
        RevenueStatisticsResponse stats = invoiceService.getStatistics("DAY", today, today);
        DailyRevenueSummaryEvent summary = new DailyRevenueSummaryEvent(
                today,
                stats.totalInvoices(),
                stats.paidInvoices(),
                stats.unpaidInvoices(),
                stats.clinicRevenue(),
                stats.pharmacyRevenue(),
                stats.totalRevenue(),
                stats.unpaidAmount(),
                LocalDateTime.now()
        );
        try {
            rabbitTemplate.convertAndSend(
                    RabbitMQConfig.BILLING_EXCHANGE,
                    RabbitMQConfig.BILLING_DAILY_SUMMARY_ROUTING_KEY,
                    summary
            );
            log.info("Scheduler [DailyRevenue] -> Ngày {}: Tổng doanh thu {} VNĐ (Khám: {}, Thuốc: {}) | Chưa thu: {} ({} hóa đơn)",
                    today, summary.totalRevenue(), summary.clinicRevenue(), summary.pharmacyRevenue(),
                    summary.unpaidAmount(), summary.unpaidInvoices());
        } catch (Exception ex) {
            log.warn("Không thể gửi báo cáo doanh thu ngày {} lên RabbitMQ: {}", today, ex.getMessage());
        }
        return summary;
    }
}
