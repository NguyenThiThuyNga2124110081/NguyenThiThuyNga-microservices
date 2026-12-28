package com.example.examinationservice.client;

import com.example.examinationservice.dto.PatientDTO;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

@Component
public class PatientClient {

    private final RestClient restClient;

    public PatientClient(RestClient.Builder builder,
                         @Value("${services.patient.url:http://patient-service}") String url) {
        this.restClient = builder.clone().baseUrl(url).build();
    }

    public PatientDTO getById(Long id) {
        return restClient.get()
                .uri("/api/patients/{id}", id)
                .retrieve()
                .body(PatientDTO.class);
    }
}
