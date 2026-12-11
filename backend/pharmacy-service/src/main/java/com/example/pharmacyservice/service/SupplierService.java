package com.example.pharmacyservice.service;

import com.example.pharmacyservice.dto.SupplierRequest;
import com.example.pharmacyservice.entity.Supplier;
import com.example.pharmacyservice.exception.BusinessException;
import com.example.pharmacyservice.exception.DuplicateResourceException;
import com.example.pharmacyservice.exception.ResourceNotFoundException;
import com.example.pharmacyservice.repository.MedicineBatchRepository;
import com.example.pharmacyservice.repository.MedicineImportRepository;
import com.example.pharmacyservice.repository.SupplierRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class SupplierService {

    private final SupplierRepository repository;
    private final MedicineImportRepository importRepository;
    private final MedicineBatchRepository batchRepository;

    public SupplierService(SupplierRepository repository,
                           MedicineImportRepository importRepository,
                           MedicineBatchRepository batchRepository) {
        this.repository = repository;
        this.importRepository = importRepository;
        this.batchRepository = batchRepository;
    }

    @Transactional(readOnly = true)
    public List<Supplier> getAll() {
        return repository.findAll();
    }

    @Transactional(readOnly = true)
    public Supplier getById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy nhà cung cấp ID: " + id));
    }

    public Supplier create(SupplierRequest request) {
        if (repository.existsByNameIgnoreCase(request.name().trim())) {
            throw new DuplicateResourceException("Nhà cung cấp '" + request.name() + "' đã tồn tại");
        }
        Supplier s = new Supplier();
        s.setName(request.name().trim());
        s.setContactPerson(request.contactPerson());
        s.setPhoneNumber(request.phoneNumber());
        s.setEmail(request.email());
        s.setAddress(request.address());
        s.setIsActive(request.isActive() != null ? request.isActive() : true);
        return repository.save(s);
    }

    public Supplier update(Long id, SupplierRequest request) {
        Supplier s = getById(id);
        if (!s.getName().equalsIgnoreCase(request.name().trim())
                && repository.existsByNameIgnoreCase(request.name().trim())) {
            throw new DuplicateResourceException("Nhà cung cấp '" + request.name() + "' đã tồn tại");
        }
        s.setName(request.name().trim());
        s.setContactPerson(request.contactPerson());
        s.setPhoneNumber(request.phoneNumber());
        s.setEmail(request.email());
        s.setAddress(request.address());
        if (request.isActive() != null) s.setIsActive(request.isActive());
        return repository.save(s);
    }

    public void delete(Long id) {
        Supplier s = getById(id);
        if (importRepository.existsBySupplierNameIgnoreCase(s.getName())
                || batchRepository.existsBySupplierNameIgnoreCase(s.getName())) {
            throw new BusinessException("Không thể xóa nhà cung cấp '" + s.getName() + "' vì đang có phiếu nhập kho hoặc lô thuốc liên quan");
        }
        repository.delete(s);
    }
}
