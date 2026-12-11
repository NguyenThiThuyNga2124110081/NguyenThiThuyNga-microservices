package com.example.pharmacyservice.service;

import com.example.pharmacyservice.dto.ManufacturerRequest;
import com.example.pharmacyservice.entity.Manufacturer;
import com.example.pharmacyservice.exception.DuplicateResourceException;
import com.example.pharmacyservice.exception.ResourceNotFoundException;
import com.example.pharmacyservice.repository.ManufacturerRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class ManufacturerService {

    private final ManufacturerRepository repository;

    public ManufacturerService(ManufacturerRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public List<Manufacturer> getAll() {
        return repository.findAll();
    }

    @Transactional(readOnly = true)
    public Manufacturer getById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy nhà sản xuất ID: " + id));
    }

    public Manufacturer create(ManufacturerRequest request) {
        if (repository.existsByNameIgnoreCase(request.name().trim())) {
            throw new DuplicateResourceException("Nhà sản xuất '" + request.name() + "' đã tồn tại");
        }
        Manufacturer m = new Manufacturer();
        m.setName(request.name().trim());
        m.setCountry(request.country());
        m.setPhoneNumber(request.phoneNumber());
        m.setAddress(request.address());
        m.setIsActive(request.isActive() != null ? request.isActive() : true);
        return repository.save(m);
    }

    public Manufacturer update(Long id, ManufacturerRequest request) {
        Manufacturer m = getById(id);
        if (!m.getName().equalsIgnoreCase(request.name().trim())
                && repository.existsByNameIgnoreCase(request.name().trim())) {
            throw new DuplicateResourceException("Nhà sản xuất '" + request.name() + "' đã tồn tại");
        }
        m.setName(request.name().trim());
        m.setCountry(request.country());
        m.setPhoneNumber(request.phoneNumber());
        m.setAddress(request.address());
        if (request.isActive() != null) m.setIsActive(request.isActive());
        return repository.save(m);
    }

    public void delete(Long id) {
        Manufacturer m = getById(id);
        repository.delete(m);
    }
}
