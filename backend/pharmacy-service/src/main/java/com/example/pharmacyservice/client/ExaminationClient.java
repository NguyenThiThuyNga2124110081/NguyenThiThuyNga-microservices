package com.example.pharmacyservice.client;

import com.example.pharmacyservice.dto.PrescriptionDTO;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

@Component
public class ExaminationClient {

    private final RestClient restClient;

    public ExaminationClient(RestClient.Builder builder,
                             @Value("${services.examination.url:http://localhost:8084}") String url) {
        this.restClient = builder.baseUrl(url).build();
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
            System.err.println("Không thể cập nhật trạng thái đơn thuốc #" + prescriptionId + " tại Examination Service: " + ex.getMessage());
        }
    }
}
