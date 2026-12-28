package com.example.examinationservice.client;

import com.example.examinationservice.dto.MedicineAvailabilityDTO;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

@Component
public class PharmacyClient {

    private final RestClient restClient;

    public PharmacyClient(RestClient.Builder builder,
                          @Value("${services.pharmacy.url:http://pharmacy-service}") String url) {
        this.restClient = builder.clone().baseUrl(url).build();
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
