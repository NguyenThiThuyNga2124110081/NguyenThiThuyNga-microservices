package com.example.patientservice.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "patient_insurances")
public class PatientInsurance {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "patient_id", nullable = false)
    private Patient patient;

    @NotBlank(message = "Số thẻ bảo hiểm y tế không được để trống")
    @Size(max = 50, message = "Số thẻ BHYT không vượt quá 50 ký tự")
    @Column(name = "insurance_number", nullable = false, unique = true, length = 50)
    private String insuranceNumber;

    @NotBlank(message = "Đơn vị cấp bảo hiểm không được để trống")
    @Size(max = 150, message = "Đơn vị cấp không vượt quá 150 ký tự")
    @Column(name = "provider_name", nullable = false, length = 150)
    private String providerName;

    @NotNull(message = "Mức hưởng bảo hiểm (%) không được để trống")
    @Min(value = 0, message = "Mức hưởng bảo hiểm phải từ 0% đến 100%")
    @Max(value = 100, message = "Mức hưởng bảo hiểm phải từ 0% đến 100%")
    @Column(name = "coverage_percent", nullable = false)
    private Integer coveragePercent;

    @NotNull(message = "Ngày hiệu lực không được để trống")
    @Column(name = "valid_from", nullable = false)
    private LocalDate validFrom;

    @NotNull(message = "Ngày hết hạn không được để trống")
    @Column(name = "valid_to", nullable = false)
    private LocalDate validTo;

    @Column(name = "is_active", nullable = false)
    private Boolean isActive = true;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    public PatientInsurance() {}

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
        if (this.isActive == null) this.isActive = true;
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Patient getPatient() { return patient; }
    public void setPatient(Patient patient) { this.patient = patient; }
    public String getInsuranceNumber() { return insuranceNumber; }
    public void setInsuranceNumber(String insuranceNumber) { this.insuranceNumber = insuranceNumber; }
    public String getProviderName() { return providerName; }
    public void setProviderName(String providerName) { this.providerName = providerName; }
    public Integer getCoveragePercent() { return coveragePercent; }
    public void setCoveragePercent(Integer coveragePercent) { this.coveragePercent = coveragePercent; }
    public LocalDate getValidFrom() { return validFrom; }
    public void setValidFrom(LocalDate validFrom) { this.validFrom = validFrom; }
    public LocalDate getValidTo() { return validTo; }
    public void setValidTo(LocalDate validTo) { this.validTo = validTo; }
    public Boolean getIsActive() { return isActive; }
    public void setIsActive(Boolean isActive) { this.isActive = isActive; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
}
