package com.example.billingservice.controller;

import com.example.billingservice.dto.PaymentRequest;
import com.example.billingservice.entity.Payment;
import com.example.billingservice.entity.PaymentTransaction;
import com.example.billingservice.service.PaymentService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {

    private final PaymentService service;

    public PaymentController(PaymentService service) {
        this.service = service;
    }

    @GetMapping
    public ResponseEntity<List<Payment>> getAll() {
        return ResponseEntity.ok(service.getAll());
    }

    @GetMapping("/invoice/{invoiceId}")
    public ResponseEntity<List<Payment>> getByInvoice(@PathVariable Long invoiceId) {
        return ResponseEntity.ok(service.getByInvoiceId(invoiceId));
    }

    @GetMapping("/patient/{patientId}")
    public ResponseEntity<List<Payment>> getByPatient(@PathVariable Long patientId) {
        return ResponseEntity.ok(service.getByPatientId(patientId));
    }

    @GetMapping("/transactions")
    public ResponseEntity<List<PaymentTransaction>> getTransactions(@RequestParam(required = false) Long invoiceId) {
        return ResponseEntity.ok(service.getTransactions(invoiceId));
    }

    @PostMapping
    public ResponseEntity<Payment> confirmPayment(@Valid @RequestBody PaymentRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.confirmPayment(request));
    }
}
