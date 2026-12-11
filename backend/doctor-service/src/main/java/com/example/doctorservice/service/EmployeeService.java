package com.example.doctorservice.service;

import com.example.doctorservice.dto.EmployeeRequest;
import com.example.doctorservice.dto.EmployeeResponse;
import com.example.doctorservice.dto.PageResponse;
import com.example.doctorservice.entity.Employee;
import com.example.doctorservice.exception.DuplicateResourceException;
import com.example.doctorservice.exception.ResourceNotFoundException;
import com.example.doctorservice.repository.EmployeeRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class EmployeeService {

    private final EmployeeRepository repository;

    public EmployeeService(EmployeeRepository repository) {
        this.repository = repository;
    }

    private EmployeeResponse toResponse(Employee e) {
        return new EmployeeResponse(
                e.getId(),
                e.getEmployeeCode(),
                e.getFullName(),
                e.getRole(),
                e.getDepartment(),
                e.getPhoneNumber(),
                e.getEmail(),
                e.getUsername(),
                e.getAccountStatus(),
                e.getCreatedAt(),
                e.getUpdatedAt()
        );
    }

    @Transactional(readOnly = true)
    public List<EmployeeResponse> getAll(String role) {
        List<Employee> list = (role != null && !role.isBlank())
                ? repository.findByRoleIgnoreCase(role.trim())
                : repository.findAll();
        return list.stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public PageResponse<EmployeeResponse> search(String keyword, String role, String accountStatus,
                                                 int page, int size, String sortBy, String sortDir) {
        Sort sort = "asc".equalsIgnoreCase(sortDir)
                ? Sort.by(sortBy != null && !sortBy.isBlank() ? sortBy : "id").ascending()
                : Sort.by(sortBy != null && !sortBy.isBlank() ? sortBy : "id").descending();
        Pageable pageable = PageRequest.of(Math.max(0, page), Math.max(1, Math.min(size, 100)), sort);
        Page<Employee> result = repository.searchEmployees(
                keyword != null ? keyword.trim() : null,
                role != null ? role.trim() : null,
                accountStatus != null ? accountStatus.trim() : null,
                pageable
        );
        return new PageResponse<>(
                result.getContent().stream().map(this::toResponse).toList(),
                result.getNumber(),
                result.getSize(),
                result.getTotalElements(),
                result.getTotalPages(),
                result.isLast()
        );
    }

    @Transactional(readOnly = true)
    public EmployeeResponse getById(Long id) {
        Employee emp = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy nhân viên với ID: " + id));
        return toResponse(emp);
    }

    public EmployeeResponse create(EmployeeRequest request) {
        if (repository.existsByEmployeeCode(request.employeeCode().trim())) {
            throw new DuplicateResourceException("Mã nhân viên '" + request.employeeCode() + "' đã tồn tại");
        }
        if (repository.existsByUsername(request.username().trim())) {
            throw new DuplicateResourceException("Tên tài khoản '" + request.username() + "' đã tồn tại");
        }
        Employee emp = new Employee();
        applyRequest(emp, request);
        return toResponse(repository.save(emp));
    }

    public EmployeeResponse update(Long id, EmployeeRequest request) {
        Employee emp = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy nhân viên với ID: " + id));
        if (!emp.getEmployeeCode().equalsIgnoreCase(request.employeeCode().trim())
                && repository.existsByEmployeeCode(request.employeeCode().trim())) {
            throw new DuplicateResourceException("Mã nhân viên '" + request.employeeCode() + "' đã tồn tại");
        }
        if (!emp.getUsername().equalsIgnoreCase(request.username().trim())
                && repository.existsByUsername(request.username().trim())) {
            throw new DuplicateResourceException("Tên tài khoản '" + request.username() + "' đã tồn tại");
        }
        applyRequest(emp, request);
        return toResponse(repository.save(emp));
    }

    public EmployeeResponse toggleLock(Long id) {
        Employee emp = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy nhân viên với ID: " + id));
        emp.setAccountStatus("LOCKED".equalsIgnoreCase(emp.getAccountStatus()) ? "ACTIVE" : "LOCKED");
        return toResponse(repository.save(emp));
    }

    public void delete(Long id) {
        if (!repository.existsById(id)) {
            throw new ResourceNotFoundException("Không tìm thấy nhân viên với ID: " + id);
        }
        repository.deleteById(id);
    }

    private void applyRequest(Employee emp, EmployeeRequest req) {
        emp.setEmployeeCode(req.employeeCode().trim());
        emp.setFullName(req.fullName().trim());
        emp.setRole(req.role().trim().toUpperCase());
        emp.setDepartment(req.department());
        emp.setPhoneNumber(req.phoneNumber());
        emp.setEmail(req.email());
        emp.setUsername(req.username().trim());
        emp.setAccountStatus(
                (req.accountStatus() == null || req.accountStatus().isBlank()) ? "ACTIVE" : req.accountStatus().toUpperCase()
        );
    }
}
