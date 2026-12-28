package com.example.examinationservice.client;

import com.example.examinationservice.dto.AppointmentDTO;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import java.util.Map;

@Component
public class AppointmentClient {

    private static final Logger log = LoggerFactory.getLogger(AppointmentClient.class);
    private final RestClient restClient;

    public AppointmentClient(RestClient.Builder builder,
                             @Value("${services.appointment.url:http://appointment-service}") String url) {
        this.restClient = builder.clone().baseUrl(url).build();
    }

    public AppointmentDTO getById(Long id) {
        return restClient.get()
                .uri("/api/appointments/{id}", id)
                .retrieve()
                .body(AppointmentDTO.class);
    }

    public void updateStatus(Long id, String status, String changedBy, String reason) {
        try {
            restClient.patch()
                    .uri("/api/appointments/{id}/status", id)
                    .body(Map.of("status", status, "changedBy", changedBy, "changeReason", reason))
                    .retrieve()
                    .toBodilessEntity();
        } catch (Exception ex) {
            log.warn("Không thể đồng bộ trạng thái lịch hẹn #{}: {}", id, ex.getMessage());
        }
    }
}
