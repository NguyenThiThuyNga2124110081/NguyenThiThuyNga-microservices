package com.example.appointmentservice.controller;

import org.springframework.cloud.client.loadbalancer.LoadBalanced;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestClient;

@RestController
@RequestMapping("/api/test")
public class TestController {

    private final RestClient restClient;

    public TestController(@LoadBalanced RestClient.Builder builder) {
        this.restClient = builder.clone().build();
    }

    @GetMapping("/patient")
    public String testPatient() {
        return restClient.get()
                .uri("http://patient-service/api/patients/instance")
                .retrieve()
                .body(String.class);
    }

    @GetMapping("/doctor")
    public String testDoctor() {
        return restClient.get()
                .uri("http://doctor-service/api/doctors/instance")
                .retrieve()
                .body(String.class);
    }

    @GetMapping("/examination")
    public String testExamination() {
        return restClient.get()
                .uri("http://examination-service/api/examinations/instance")
                .retrieve()
                .body(String.class);
    }

    @GetMapping("/pharmacy")
    public String testPharmacy() {
        return restClient.get()
                .uri("http://pharmacy-service/api/medicines/instance")
                .retrieve()
                .body(String.class);
    }

    @GetMapping("/billing")
    public String testBilling() {
        return restClient.get()
                .uri("http://billing-service/api/invoices/instance")
                .retrieve()
                .body(String.class);
    }
}
