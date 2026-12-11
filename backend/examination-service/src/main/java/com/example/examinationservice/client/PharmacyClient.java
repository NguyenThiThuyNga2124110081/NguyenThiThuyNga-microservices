package com.example.examinationservice.client;

import com.example.examinationservice.dto.MedicineAvailabilityDTO;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

@Component
public class PharmacyClient {

    private final RestClient restClient;

    public PharmacyClient(RestClient.Builder builder,
                          @Value("${services.pharmacy.url:http://localhost:8085}") String url) {
        this.restClient = builder.baseUrl(url).build();
    }

    public MedicineAvailabilityDTO checkAvailability(Long medicineId, int quantity) {
        return restClient.get()
                .uri(uriBuilder -> uriBuilder
                        .path("/api/medicines/{id}/availability")
                        .queryParam("quantity", quantity)
                        .build(medicineId))
                .retrieve()
                .body(MedicineAvailabilityDTO.class);
    }
}
