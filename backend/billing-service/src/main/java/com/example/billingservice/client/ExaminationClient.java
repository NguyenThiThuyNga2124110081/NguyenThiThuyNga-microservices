package com.example.billingservice.client;

import com.example.billingservice.dto.ExaminationDTO;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

@Component
public class ExaminationClient {

    private final RestClient restClient;

    public ExaminationClient(RestClient.Builder builder,
                             @Value("${services.examination.url:http://examination-service}") String url) {
        this.restClient = builder.clone().baseUrl(url).build();
    }

    public ExaminationDTO getById(Long examinationId) {
        return restClient.get()
                .uri("/api/examinations/{id}", examinationId)
                .retrieve()
                .body(ExaminationDTO.class);
    }
}
