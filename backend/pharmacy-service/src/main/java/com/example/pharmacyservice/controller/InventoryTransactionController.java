package com.example.pharmacyservice.controller;

import com.example.pharmacyservice.dto.PageResponse;
import com.example.pharmacyservice.entity.InventoryTransaction;
import com.example.pharmacyservice.repository.InventoryTransactionRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/inventory-transactions")
public class InventoryTransactionController {

    private final InventoryTransactionRepository repository;

    public InventoryTransactionController(InventoryTransactionRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public ResponseEntity<List<InventoryTransaction>> getAll() {
        return ResponseEntity.ok(repository.findAllByOrderByCreatedAtDesc());
    }

    @GetMapping("/medicine/{medicineId}")
    public ResponseEntity<List<InventoryTransaction>> getByMedicine(@PathVariable Long medicineId) {
        return ResponseEntity.ok(repository.findByMedicineIdOrderByCreatedAtDesc(medicineId));
    }

    @GetMapping("/search")
    public ResponseEntity<PageResponse<InventoryTransaction>> search(
            @RequestParam(required = false) Long medicineId,
            @RequestParam(required = false) String transactionType,
            @RequestParam(required = false) String keyword,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "15") int size) {
        Pageable pageable = PageRequest.of(Math.max(0, page), Math.max(1, Math.min(size, 100)), Sort.by("createdAt").descending());
        Page<InventoryTransaction> result = repository.searchTransactions(medicineId, transactionType, keyword, pageable);
        return ResponseEntity.ok(new PageResponse<>(
                result.getContent(), result.getNumber(), result.getSize(),
                result.getTotalElements(), result.getTotalPages(), result.isLast()
        ));
    }
}
