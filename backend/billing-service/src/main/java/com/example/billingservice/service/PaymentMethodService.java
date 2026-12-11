package com.example.billingservice.service;

import com.example.billingservice.dto.PaymentMethodRequest;
import com.example.billingservice.entity.PaymentMethod;
import com.example.billingservice.exception.DuplicateResourceException;
import com.example.billingservice.exception.ResourceNotFoundException;
import com.example.billingservice.repository.PaymentMethodRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class PaymentMethodService {

    private final PaymentMethodRepository repository;

    public PaymentMethodService(PaymentMethodRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public List<PaymentMethod> getAll() {
        return repository.findAll();
    }

    public PaymentMethod create(PaymentMethodRequest request) {
        if (repository.existsByCodeIgnoreCase(request.code().trim())) {
            throw new DuplicateResourceException("Mã phương thức thanh toán '" + request.code() + "' đã tồn tại");
        }
        PaymentMethod m = new PaymentMethod();
        m.setCode(request.code().trim().toUpperCase());
        m.setName(request.name().trim());
        m.setDescription(request.description());
        m.setIsActive(request.isActive() != null ? request.isActive() : true);
        return repository.save(m);
    }

    public PaymentMethod update(Long id, PaymentMethodRequest request) {
        PaymentMethod m = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy phương thức thanh toán ID: " + id));
        m.setName(request.name().trim());
        m.setDescription(request.description());
        if (request.isActive() != null) m.setIsActive(request.isActive());
        return repository.save(m);
    }

    public void delete(Long id) {
        PaymentMethod m = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy phương thức thanh toán ID: " + id));
        repository.delete(m);
    }
}
