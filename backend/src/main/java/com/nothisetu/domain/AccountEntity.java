package com.nothisetu.domain;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "accounts")
public class AccountEntity {
    @Id
    private String id;

    @Column(name = "citizen_id", nullable = false, unique = true)
    private String citizenId;

    @Column(name = "password_hash", nullable = false)
    private String passwordHash;

    @Column(name = "verified_mobile", nullable = false)
    private String verifiedMobile;

    @Column(nullable = false)
    private String status = "active";

    @Column(name = "consent_accepted", nullable = false)
    private boolean consentAccepted = false;

    @Version
    private int version = 1;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getCitizenId() { return citizenId; }
    public void setCitizenId(String citizenId) { this.citizenId = citizenId; }
    public String getPasswordHash() { return passwordHash; }
    public void setPasswordHash(String passwordHash) { this.passwordHash = passwordHash; }
    public String getVerifiedMobile() { return verifiedMobile; }
    public void setVerifiedMobile(String verifiedMobile) { this.verifiedMobile = verifiedMobile; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public boolean isConsentAccepted() { return consentAccepted; }
    public void setConsentAccepted(boolean consentAccepted) { this.consentAccepted = consentAccepted; }
    public int getVersion() { return version; }
    public void setVersion(int version) { this.version = version; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
