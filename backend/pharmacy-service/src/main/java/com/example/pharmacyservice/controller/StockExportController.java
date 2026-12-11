package com.example.pharmacyservice.controller;

import com.example.pharmacyservice.dto.StockExportRequest;
import com.example.pharmacyservice.entity.StockExport;
import com.example.pharmacyservice.service.StockExportService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/stock-exports")
public class StockExportController {

    private final StockExportService service;

    public StockExportController(StockExportService service) {
        this.service = service;
    }

    @GetMapping
    public ResponseEntity<List<StockExport>> getAll() {
        return ResponseEntity.ok(service.getAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<StockExport> getById(@PathVariable Long id) {
        return ResponseEntity.ok(service.getById(id));
    }

    @PostMapping
    public ResponseEntity<StockExport> create(@Valid @RequestBody StockExportRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.createExport(request));
    }
}
