package com.example.pharmacyservice.service;

import com.example.pharmacyservice.dto.MedicineUnitRequest;
import com.example.pharmacyservice.entity.MedicineUnit;
import com.example.pharmacyservice.exception.DuplicateResourceException;
import com.example.pharmacyservice.exception.ResourceNotFoundException;
import com.example.pharmacyservice.repository.MedicineUnitRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class MedicineUnitService {

    private final MedicineUnitRepository repository;

    public MedicineUnitService(MedicineUnitRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public List<MedicineUnit> getAll() {
        return repository.findAll();
    }

    @Transactional(readOnly = true)
    public MedicineUnit getById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy đơn vị tính ID: " + id));
    }

    public MedicineUnit create(MedicineUnitRequest request) {
        if (repository.existsByNameIgnoreCase(request.name().trim())) {
            throw new DuplicateResourceException("Đơn vị tính '" + request.name() + "' đã tồn tại");
        }
        MedicineUnit unit = new MedicineUnit();
        unit.setName(request.name().trim());
        unit.setDescription(request.description());
        unit.setIsActive(request.isActive() != null ? request.isActive() : true);
        return repository.save(unit);
    }

    public MedicineUnit update(Long id, MedicineUnitRequest request) {
        MedicineUnit unit = getById(id);
        if (!unit.getName().equalsIgnoreCase(request.name().trim())
                && repository.existsByNameIgnoreCase(request.name().trim())) {
            throw new DuplicateResourceException("Đơn vị tính '" + request.name() + "' đã tồn tại");
        }
        unit.setName(request.name().trim());
        unit.setDescription(request.description());
        if (request.isActive() != null) unit.setIsActive(request.isActive());
        return repository.save(unit);
    }

    public void delete(Long id) {
        MedicineUnit unit = getById(id);
        repository.delete(unit);
    }
}
