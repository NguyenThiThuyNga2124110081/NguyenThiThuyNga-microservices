package com.example.patientservice.controller;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/patients")
public class InstanceController {

    @Value("${server.port}")
    private String port;

    @Value("${app.message:Welcome to Patient Service (Local)}")
    private String message;

    @GetMapping("/instance")
    public String getInstance() {
        return "Patient Service - Port: " + port;
    }

    @GetMapping("/message")
    public String getMessage() {
        return message;
    }
}
