package com.nothisetu.domain;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "cases")
public class CaseEntity {
    @Id
    private String id;

    @Column(name = "citizen_id", nullable = false)
    private String citizenId;

    @Column(name = "service_id", nullable = false)
    private String serviceId;

    @Column(name = "target_document_id", nullable = false)
    private String targetDocumentId;

    @Column(name = "target_doc_type", nullable = false)
    private String targetDocType;

    @Column(name = "target_field", nullable = false)
    private String targetField;

    @Column(name = "current_raw_value", nullable = false)
    private String currentRawValue;

    @Column(name = "proposed_value", nullable = false)
    private String proposedValue;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String reason;

    @Column(nullable = false)
    private String status = "DRAFT";

    @Column(name = "assigned_officer_id")
    private String assignedOfficerId;

    @Column(name = "evidence_request_text", columnDefinition = "TEXT")
    private String evidenceRequestText;

    @Column(name = "decision_reason", columnDefinition = "TEXT")
    private String decisionReason;

    @Column(name = "revision_id")
    private String revisionId;

    @Version
    private int version = 1;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getCitizenId() { return citizenId; }
    public void setCitizenId(String citizenId) { this.citizenId = citizenId; }
    public String getServiceId() { return serviceId; }
    public void setServiceId(String serviceId) { this.serviceId = serviceId; }
    public String getTargetDocumentId() { return targetDocumentId; }
    public void setTargetDocumentId(String targetDocumentId) { this.targetDocumentId = targetDocumentId; }
    public String getTargetDocType() { return targetDocType; }
    public void setTargetDocType(String targetDocType) { this.targetDocType = targetDocType; }
    public String getTargetField() { return targetField; }
    public void setTargetField(String targetField) { this.targetField = targetField; }
    public String getCurrentRawValue() { return currentRawValue; }
    public void setCurrentRawValue(String currentRawValue) { this.currentRawValue = currentRawValue; }
    public String getProposedValue() { return proposedValue; }
    public void setProposedValue(String proposedValue) { this.proposedValue = proposedValue; }
    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getAssignedOfficerId() { return assignedOfficerId; }
    public void setAssignedOfficerId(String assignedOfficerId) { this.assignedOfficerId = assignedOfficerId; }
    public String getEvidenceRequestText() { return evidenceRequestText; }
    public void setEvidenceRequestText(String evidenceRequestText) { this.evidenceRequestText = evidenceRequestText; }
    public String getDecisionReason() { return decisionReason; }
    public void setDecisionReason(String decisionReason) { this.decisionReason = decisionReason; }
    public String getRevisionId() { return revisionId; }
    public void setRevisionId(String revisionId) { this.revisionId = revisionId; }
    public int getVersion() { return version; }
    public void setVersion(int version) { this.version = version; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
