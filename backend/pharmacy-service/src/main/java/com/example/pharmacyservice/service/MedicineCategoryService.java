package com.example.pharmacyservice.service;

import com.example.pharmacyservice.dto.MedicineCategoryRequest;
import com.example.pharmacyservice.dto.MedicineCategoryResponse;
import com.example.pharmacyservice.entity.MedicineCategory;
import com.example.pharmacyservice.exception.BusinessException;
import com.example.pharmacyservice.exception.DuplicateResourceException;
import com.example.pharmacyservice.exception.ResourceNotFoundException;
import com.example.pharmacyservice.repository.MedicineCategoryRepository;
import com.example.pharmacyservice.repository.MedicineRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class MedicineCategoryService {

    private final MedicineCategoryRepository repository;
    private final MedicineRepository medicineRepository;

    public MedicineCategoryService(MedicineCategoryRepository repository,
                                   MedicineRepository medicineRepository) {
        this.repository = repository;
        this.medicineRepository = medicineRepository;
    }

    private MedicineCategoryResponse toResponse(MedicineCategory c) {
        return new MedicineCategoryResponse(c.getId(), c.getName(), c.getDescription(), c.getIsActive(), c.getCreatedAt());
    }

    @Transactional(readOnly = true)
    public List<MedicineCategoryResponse> getAll() {
        return repository.findAll().stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public MedicineCategoryResponse getById(Long id) {
        return toResponse(repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy danh mục thuốc với ID: " + id)));
    }

    public MedicineCategoryResponse create(MedicineCategoryRequest request) {
        if (repository.existsByNameIgnoreCase(request.name().trim())) {
            throw new DuplicateResourceException("Danh mục thuốc '" + request.name() + "' đã tồn tại");
        }
        MedicineCategory cat = new MedicineCategory();
        cat.setName(request.name().trim());
        cat.setDescription(request.description());
        cat.setIsActive(request.isActive() != null ? request.isActive() : true);
        return toResponse(repository.save(cat));
    }

    public MedicineCategoryResponse update(Long id, MedicineCategoryRequest request) {
        MedicineCategory cat = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy danh mục thuốc với ID: " + id));
        if (!cat.getName().equalsIgnoreCase(request.name().trim())
                && repository.existsByNameIgnoreCase(request.name().trim())) {
            throw new DuplicateResourceException("Danh mục thuốc '" + request.name() + "' đã tồn tại");
        }
        cat.setName(request.name().trim());
        cat.setDescription(request.description());
        if (request.isActive() != null) cat.setIsActive(request.isActive());
        return toResponse(repository.save(cat));
    }

    public void delete(Long id) {
        MedicineCategory cat = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy danh mục thuốc với ID: " + id));
        if (medicineRepository.existsByCategoryId(id)) {
            throw new BusinessException("Không thể xóa danh mục '" + cat.getName() + "' vì đang có thuốc thuộc danh mục này");
        }
        repository.delete(cat);
    }
}
