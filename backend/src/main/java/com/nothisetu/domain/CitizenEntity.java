package com.nothisetu.domain;

import jakarta.persistence.*;
import java.time.Instant;
import java.time.LocalDate;

@Entity
@Table(name = "citizens")
public class CitizenEntity {
    @Id
    private String id;

    @Column(nullable = false, unique = true)
    private String brn;

    @Column(name = "name_bn", nullable = false)
    private String nameBn;

    @Column(name = "name_en", nullable = false)
    private String nameEn;

    @Column(nullable = false)
    private LocalDate dob;

    @Column(unique = true)
    private String nid;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getBrn() { return brn; }
    public void setBrn(String brn) { this.brn = brn; }
    public String getNameBn() { return nameBn; }
    public void setNameBn(String nameBn) { this.nameBn = nameBn; }
    public String getNameEn() { return nameEn; }
    public void setNameEn(String nameEn) { this.nameEn = nameEn; }
    public LocalDate getDob() { return dob; }
    public void setDob(LocalDate dob) { this.dob = dob; }
    public String getNid() { return nid; }
    public void setNid(String nid) { this.nid = nid; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
