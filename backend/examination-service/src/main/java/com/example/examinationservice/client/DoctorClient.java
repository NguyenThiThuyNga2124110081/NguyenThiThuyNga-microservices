package com.example.examinationservice.client;

import com.example.examinationservice.dto.DoctorDTO;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

@Component
public class DoctorClient {

    private final RestClient restClient;

    public DoctorClient(RestClient.Builder builder,
                        @Value("${services.doctor.url:http://doctor-service}") String url) {
        this.restClient = builder.clone().baseUrl(url).build();
    }

    public DoctorDTO getById(Long id) {
        return restClient.get()
                .uri("/api/doctors/{id}", id)
                .retrieve()
                .body(DoctorDTO.class);
    }
}
