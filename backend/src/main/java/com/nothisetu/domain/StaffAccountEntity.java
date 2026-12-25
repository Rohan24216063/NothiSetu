package com.nothisetu.domain;

import jakarta.persistence.*;

@Entity
@Table(name = "staff_accounts")
public class StaffAccountEntity {
    @Id
    private String id;

    @Column(name = "staff_id", nullable = false, unique = true)
    private String staffId;

    @Column(name = "name_bn", nullable = false)
    private String nameBn;

    @Column(name = "name_en", nullable = false)
    private String nameEn;

    @Column(nullable = false)
    private String role;

    @Column(name = "department_bn")
    private String departmentBn;

    @Column(name = "department_en")
    private String departmentEn;

    @Column(name = "password_hash", nullable = false)
    private String passwordHash;

    @Column(nullable = false)
    private String status = "active";

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getStaffId() { return staffId; }
    public void setStaffId(String staffId) { this.staffId = staffId; }
    public String getNameBn() { return nameBn; }
    public void setNameBn(String nameBn) { this.nameBn = nameBn; }
    public String getNameEn() { return nameEn; }
    public void setNameEn(String nameEn) { this.nameEn = nameEn; }
    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }
    public String getDepartmentBn() { return departmentBn; }
    public void setDepartmentBn(String departmentBn) { this.departmentBn = departmentBn; }
    public String getDepartmentEn() { return departmentEn; }
    public void setDepartmentEn(String departmentEn) { this.departmentEn = departmentEn; }
    public String getPasswordHash() { return passwordHash; }
    public void setPasswordHash(String passwordHash) { this.passwordHash = passwordHash; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
}
