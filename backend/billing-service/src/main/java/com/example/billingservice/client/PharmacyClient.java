package com.example.billingservice.client;

import com.example.billingservice.dto.MedicineDispenseDTO;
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

    public MedicineDispenseDTO getDispenseById(Long dispenseId) {
        return restClient.get()
                .uri("/api/medicine-dispenses/{id}", dispenseId)
                .retrieve()
                .body(MedicineDispenseDTO.class);
    }
}
