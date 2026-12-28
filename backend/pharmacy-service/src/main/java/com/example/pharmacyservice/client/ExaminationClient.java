package com.example.pharmacyservice.client;

import com.example.pharmacyservice.dto.PrescriptionDTO;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

@Component
public class ExaminationClient {

    private static final Logger log = LoggerFactory.getLogger(ExaminationClient.class);
    private final RestClient restClient;

    public ExaminationClient(RestClient.Builder builder,
                             @Value("${services.examination.url:http://examination-service}") String url) {
        this.restClient = builder.clone().baseUrl(url).build();
    }

    public PrescriptionDTO getPrescriptionById(Long prescriptionId) {
        return restClient.get()
                .uri("/api/prescriptions/{id}", prescriptionId)
                .retrieve()
                .body(PrescriptionDTO.class);
    }

    public void markPrescriptionDispensed(Long prescriptionId) {
        if (prescriptionId == null) return;
        try {
            restClient.patch()
                    .uri("/api/prescriptions/{id}/dispense", prescriptionId)
                    .retrieve()
                    .toBodilessEntity();
        } catch (Exception ex) {
            log.warn("Không thể cập nhật trạng thái đơn thuốc #{} tại Examination Service: {}", prescriptionId, ex.getMessage());
        }
    }
}
