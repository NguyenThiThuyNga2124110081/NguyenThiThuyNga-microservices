package com.example.doctorservice.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record EmployeeRequest(
        @NotBlank(message = "Mã nhân viên không được để trống")
        @Size(max = 30, message = "Mã nhân viên tối đa 30 ký tự")
        String employeeCode,

        @NotBlank(message = "Họ tên nhân viên không được để trống")
        @Size(max = 150, message = "Họ tên tối đa 150 ký tự")
        String fullName,

        @NotBlank(message = "Vai trò không được để trống")
        @Pattern(regexp = "ADMIN|DOCTOR|PHARMACIST|RECEPTIONIST|CASHIER",
                message = "Vai trò phải là ADMIN, DOCTOR, PHARMACIST, RECEPTIONIST hoặc CASHIER")
        String role,

        @Size(max = 150, message = "Bộ phận/Chuyên khoa tối đa 150 ký tự")
        String department,

        @Pattern(regexp = "^$|^(0|\\+84)[0-9]{9,10}$", message = "Số điện thoại không đúng định dạng Việt Nam")
        String phoneNumber,

        @Email(message = "Email không đúng định dạng")
        String email,

        @NotBlank(message = "Tên tài khoản không được để trống")
        @Size(min = 3, max = 80, message = "Tên tài khoản từ 3 đến 80 ký tự")
        String username,

        @Pattern(regexp = "^$|ACTIVE|LOCKED", message = "Trạng thái tài khoản phải là ACTIVE hoặc LOCKED")
        String accountStatus
) {}
