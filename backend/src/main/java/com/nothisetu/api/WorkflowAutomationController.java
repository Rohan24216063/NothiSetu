package com.nothisetu.api;

import com.nothisetu.domain.AccountEntity;
import com.nothisetu.domain.AuditEventEntity;
import com.nothisetu.domain.CaseEntity;
import com.nothisetu.domain.DocumentEntity;
import com.nothisetu.repository.*;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.*;

/**
 * Phase 4 — Integrated Workflow Automation, Setu Action Drafts, Evidence Cycle,
 * Officer Referral, Transactional Outbox & MCP Operational Monitoring.
 */
@RestController
@RequestMapping("/api/v1")
public class WorkflowAutomationController {

    private final AccountRepository accounts;
    private final StaffAccountRepository staff;
    private final DocumentRepository documents;
    private final CaseRepository cases;
    private final AuditEventRepository audits;
    private final JdbcTemplate jdbc;

    public WorkflowAutomationController(
            AccountRepository accounts,
            StaffAccountRepository staff,
            DocumentRepository documents,
            CaseRepository cases,
            AuditEventRepository audits,
            JdbcTemplate jdbc
    ) {
        this.accounts = accounts;
        this.staff = staff;
        this.documents = documents;
        this.cases = cases;
        this.audits = audits;
        this.jdbc = jdbc;
    }

    /** Setu Action: creates a persistent DRAFT only (never auto-submits or approves). */
    @PostMapping("/me/assistant/drafts")
    @Transactional
    public ResponseEntity<?> createSetuActionDraft(
            @RequestHeader(value = "X-Citizen-Id", required = false) String citizenId,
            @RequestBody Map<String, String> body
    ) {
        if (citizenId == null || citizenId.isBlank()) {
            return ResponseEntity.status(401).body(Map.of("code", "UNAUTHENTICATED"));
        }
        Optional<AccountEntity> accOpt = accounts.findByCitizenId(citizenId);
        if (accOpt.isEmpty()) {
            return ResponseEntity.status(401).body(Map.of("code", "INVALID_SESSION"));
        }
        if (!accOpt.get().isConsentAccepted()) {
            return ResponseEntity.status(403).body(Map.of("code", "CONSENT_REQUIRED"));
        }

        String targetDocId = body.getOrDefault("targetDocumentId", "");
        Optional<DocumentEntity> docOpt = documents.findByIdAndCitizenId(targetDocId, citizenId);
        if (docOpt.isEmpty()) {
            return ResponseEntity.status(404).body(Map.of("code", "DOCUMENT_NOT_FOUND"));
        }
        DocumentEntity doc = docOpt.get();

        CaseEntity draft = new CaseEntity();
        draft.setId("CASE-2026-" + UUID.randomUUID().toString().substring(0, 6).toUpperCase());
        draft.setCitizenId(citizenId);
        draft.setServiceId(doc.getDocType());
        draft.setTargetDocumentId(doc.getId());
        draft.setTargetDocType(doc.getDocType());
        draft.setTargetField(body.getOrDefault("targetField", "পিতার নাম"));
        draft.setCurrentRawValue(body.getOrDefault("currentRawValue", ""));
        draft.setProposedValue(body.getOrDefault("proposedValue", ""));
        draft.setReason(body.getOrDefault("reason", "Setu Action Draft"));
        draft.setStatus("DRAFT");
        cases.save(draft);

        jdbc.update(
                "INSERT INTO agent_execution_logs (id, citizen_id, intent, tool_name, outcome, case_id) VALUES (?, ?, 'draft_correction', 'propose_draft', 'DRAFT_CREATED', ?)",
                "AGT-" + UUID.randomUUID().toString().substring(0, 8), citizenId, draft.getId()
        );

        return ResponseEntity.status(201).body(Map.of(
                "caseId", draft.getId(),
                "status", "DRAFT",
                "requiresExplicitCitizenConfirmation", true,
                "autoSubmitted", false
        ));
    }

    /** Officer requests additional evidence (same case ID, transactional outbox + notification). */
    @PostMapping("/officer/cases/{id}/evidence-requests")
    @Transactional
    public ResponseEntity<?> requestEvidence(
            @RequestHeader(value = "X-Officer-Id", required = false) String officerId,
            @PathVariable String id,
            @RequestBody Map<String, String> body
    ) {
        if (officerId == null || officerId.isBlank()) {
            return ResponseEntity.status(401).body(Map.of("code", "UNAUTHENTICATED"));
        }
        String message = body.getOrDefault("message", "").trim();
        if (message.isEmpty()) {
            return ResponseEntity.status(422).body(Map.of("code", "MESSAGE_REQUIRED"));
        }
        var opt = cases.findById(id);
        if (opt.isEmpty() || "DRAFT".equals(opt.get().getStatus()) || !officerId.equals(opt.get().getAssignedOfficerId())) {
            return ResponseEntity.status(404).body(Map.of("code", "CASE_NOT_FOUND"));
        }

        CaseEntity c = opt.get();
        c.setStatus("EVIDENCE_REQUESTED");
        c.setEvidenceRequestText(message);
        c.setUpdatedAt(Instant.now());
        cases.save(c);

        enqueueOutbox("CASE", c.getId(), "EVIDENCE_REQUESTED", "{\"caseId\":\"" + c.getId() + "\"}");
        createNotification("citizen", c.getCitizenId(), c.getId(), "EVIDENCE_REQUESTED",
                "অতিরিক্ত প্রমাণ চাওয়া হয়েছে", "Additional evidence requested");
        return ResponseEntity.ok(c);
    }

    /** Citizen submits evidence reply -> transitions back to UNDER_REVIEW (same case ID). */
    @PostMapping("/me/cases/{id}/evidence-replies")
    @Transactional
    public ResponseEntity<?> replyEvidence(
            @RequestHeader(value = "X-Citizen-Id", required = false) String citizenId,
            @PathVariable String id,
            @RequestBody Map<String, String> body
    ) {
        if (citizenId == null || citizenId.isBlank()) {
            return ResponseEntity.status(401).body(Map.of("code", "UNAUTHENTICATED"));
        }
        var opt = cases.findByIdAndCitizenId(id, citizenId);
        if (opt.isEmpty()) {
            return ResponseEntity.status(404).body(Map.of("code", "CASE_NOT_FOUND"));
        }
        CaseEntity c = opt.get();
        if (!"EVIDENCE_REQUESTED".equals(c.getStatus())) {
            return ResponseEntity.status(409).body(Map.of("code", "NO_OUTSTANDING_EVIDENCE_REQUEST"));
        }
        c.setStatus("UNDER_REVIEW");
        c.setUpdatedAt(Instant.now());
        cases.save(c);

        enqueueOutbox("CASE", c.getId(), "EVIDENCE_REPLIED", "{\"caseId\":\"" + c.getId() + "\"}");
        return ResponseEntity.ok(c);
    }

    /** Officer refers case to another eligible officer (mandatory reason, same case ID, no document change). */
    @PostMapping("/officer/cases/{id}/refer")
    @Transactional
    public ResponseEntity<?> referCase(
            @RequestHeader(value = "X-Officer-Id", required = false) String officerId,
            @PathVariable String id,
            @RequestBody Map<String, String> body
    ) {
        if (officerId == null || officerId.isBlank()) {
            return ResponseEntity.status(401).body(Map.of("code", "UNAUTHENTICATED"));
        }
        String destinationOfficerId = body.getOrDefault("destinationOfficerId", "").trim();
        String reason = body.getOrDefault("reason", "").trim();
        if (destinationOfficerId.isEmpty() || reason.isEmpty()) {
            return ResponseEntity.status(422).body(Map.of("code", "DESTINATION_AND_REASON_REQUIRED"));
        }
        if (staff.findById(destinationOfficerId).filter(s -> "officer".equals(s.getRole())).isEmpty()) {
            return ResponseEntity.status(422).body(Map.of("code", "INVALID_DESTINATION_OFFICER"));
        }
        var opt = cases.findById(id);
        if (opt.isEmpty() || "DRAFT".equals(opt.get().getStatus()) || !officerId.equals(opt.get().getAssignedOfficerId())) {
            return ResponseEntity.status(404).body(Map.of("code", "CASE_NOT_FOUND"));
        }

        CaseEntity c = opt.get();
        c.setAssignedOfficerId(destinationOfficerId);
        c.setUpdatedAt(Instant.now());
        cases.save(c);

        AuditEventEntity aud = new AuditEventEntity();
        aud.setId("AUD-" + UUID.randomUUID().toString().substring(0, 8));
        aud.setActorRole("officer");
        aud.setActorId(officerId);
        aud.setAction("CASE_REFERRED");
        aud.setResourceRef(c.getId());
        aud.setOutcome("success");
        aud.setSummaryBn(c.getId() + " অন্য কর্মকর্তার কাছে রেফার করা হয়েছে।");
        aud.setSummaryEn(c.getId() + " referred to " + destinationOfficerId);
        audits.save(aud);

        enqueueOutbox("CASE", c.getId(), "CASE_REFERRED", "{\"caseId\":\"" + c.getId() + "\"}");
        return ResponseEntity.ok(c);
    }

    @GetMapping("/admin/mcp/status")
    public Map<String, Object> mcpStatus() {
        Long agentLogs = jdbc.queryForObject("SELECT COUNT(*) FROM agent_execution_logs", Long.class);
        Long outboxPending = jdbc.queryForObject("SELECT COUNT(*) FROM workflow_outbox WHERE status = 'PENDING'", Long.class);
        return Map.of(
                "status", "ACTIVE_ALLOWLISTED",
                "allowedTools", List.of(
                        "get_my_documents", "get_my_mismatches", "get_authorized_family_summary",
                        "get_reviewed_guidance", "get_my_case_status", "propose_draft"
                ),
                "directDocumentMutationAllowed", false,
                "agentExecutionLogsCount", agentLogs != null ? agentLogs : 0L,
                "outboxPendingCount", outboxPending != null ? outboxPending : 0L
        );
    }

    private void enqueueOutbox(String type, String aggId, String eventType, String payload) {
        jdbc.update(
                "INSERT INTO workflow_outbox (id, aggregate_type, aggregate_id, event_type, payload_json, status) VALUES (?, ?, ?, ?, ?, 'PENDING')",
                "OUT-" + UUID.randomUUID().toString().substring(0, 8), type, aggId, eventType, payload
        );
    }

    private void createNotification(String role, String recipientId, String caseId, String eventType, String bn, String en) {
        jdbc.update(
                "INSERT INTO notifications (id, recipient_role, recipient_id, case_id, event_type, title_bn, title_en) VALUES (?, ?, ?, ?, ?, ?, ?)",
                "NTF-" + UUID.randomUUID().toString().substring(0, 8), role, recipientId, caseId, eventType, bn, en
        );
    }
}
