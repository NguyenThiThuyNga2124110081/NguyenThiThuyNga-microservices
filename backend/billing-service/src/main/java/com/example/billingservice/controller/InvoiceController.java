package com.example.billingservice.controller;

import com.example.billingservice.dto.*;
import com.example.billingservice.entity.InvoiceStatusHistory;
import com.example.billingservice.scheduler.DailyRevenueScheduler;
import com.example.billingservice.service.InvoiceService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/invoices")
public class InvoiceController {

    private final InvoiceService service;
    private final DailyRevenueScheduler dailyRevenueScheduler;

    public InvoiceController(InvoiceService service, DailyRevenueScheduler dailyRevenueScheduler) {
        this.service = service;
        this.dailyRevenueScheduler = dailyRevenueScheduler;
    }

    @GetMapping
    public ResponseEntity<List<InvoiceResponse>> getAll() {
        return ResponseEntity.ok(service.getAll());
    }

    @GetMapping("/search")
    public ResponseEntity<PageResponse<InvoiceResponse>> search(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String invoiceType,
            @RequestParam(required = false) String paymentStatus,
            @RequestParam(required = false) Long patientId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fromDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate toDate,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(service.search(keyword, invoiceType, paymentStatus, patientId, fromDate, toDate, page, size));
    }

    @GetMapping("/statistics")
    public ResponseEntity<RevenueStatisticsResponse> getStatistics(
            @RequestParam(defaultValue = "DAY") String period,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fromDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate toDate) {
        return ResponseEntity.ok(service.getStatistics(period, fromDate, toDate));
    }

    @PostMapping("/reports/daily-summary/trigger")
    public ResponseEntity<DailyRevenueSummaryEvent> triggerDailySummary() {
        return ResponseEntity.ok(dailyRevenueScheduler.generateAndPublishDailySummary());
    }

    @GetMapping("/{id}")
    public ResponseEntity<InvoiceResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(service.getById(id));
    }

    @GetMapping("/patient/{patientId}")
    public ResponseEntity<List<InvoiceResponse>> getByPatient(@PathVariable Long patientId) {
        return ResponseEntity.ok(service.getByPatientId(patientId));
    }

    @GetMapping("/{id}/histories")
    public ResponseEntity<List<InvoiceStatusHistory>> getHistories(@PathVariable Long id) {
        return ResponseEntity.ok(service.getStatusHistories(id));
    }

    @PostMapping("/clinic")
    public ResponseEntity<InvoiceResponse> createClinic(@Valid @RequestBody ClinicInvoiceCreateRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.createClinicInvoice(request));
    }

    @PostMapping("/pharmacy")
    public ResponseEntity<InvoiceResponse> createPharmacy(@Valid @RequestBody PharmacyInvoiceCreateRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.createPharmacyInvoice(request));
    }

    @PatchMapping("/{id}/cancel")
    public ResponseEntity<InvoiceResponse> cancel(@PathVariable Long id, @RequestBody(required = false) Map<String, String> body) {
        return ResponseEntity.ok(service.cancelInvoice(id, body != null ? body.get("reason") : null));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}
