package com.example.doctorservice.repository;

import com.example.doctorservice.entity.Employee;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface EmployeeRepository extends JpaRepository<Employee, Long> {
    List<Employee> findByRoleIgnoreCase(String role);
    boolean existsByEmployeeCode(String employeeCode);
    boolean existsByUsername(String username);

    @Query("""
            SELECT e FROM Employee e
            WHERE (:keyword IS NULL OR :keyword = ''
                OR LOWER(e.fullName) LIKE LOWER(CONCAT('%', :keyword, '%'))
                OR LOWER(e.employeeCode) LIKE LOWER(CONCAT('%', :keyword, '%'))
                OR LOWER(e.username) LIKE LOWER(CONCAT('%', :keyword, '%'))
                OR (e.department IS NOT NULL AND LOWER(e.department) LIKE LOWER(CONCAT('%', :keyword, '%'))))
              AND (:role IS NULL OR :role = '' OR UPPER(e.role) = UPPER(:role))
              AND (:accountStatus IS NULL OR :accountStatus = '' OR UPPER(e.accountStatus) = UPPER(:accountStatus))
            """)
    Page<Employee> searchEmployees(@Param("keyword") String keyword,
                                   @Param("role") String role,
                                   @Param("accountStatus") String accountStatus,
                                   Pageable pageable);
}
