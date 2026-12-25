package com.nothisetu.api;

import com.nothisetu.domain.AuditEventEntity;
import com.nothisetu.domain.CaseEntity;
import com.nothisetu.domain.DocumentEntity;
import com.nothisetu.domain.DocumentVersionEntity;
import com.nothisetu.repository.AuditEventRepository;
import com.nothisetu.repository.CaseRepository;
import com.nothisetu.repository.DocumentRepository;
import com.nothisetu.repository.DocumentVersionRepository;
import com.nothisetu.repository.StaffAccountRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/officer")
public class OfficerController {

    private final StaffAccountRepository staff;
    private final CaseRepository cases;
    private final DocumentRepository documents;
    private final DocumentVersionRepository docVersions;
    private final AuditEventRepository audits;

    public OfficerController(
            StaffAccountRepository staff,
            CaseRepository cases,
            DocumentRepository documents,
            DocumentVersionRepository docVersions,
            AuditEventRepository audits
    ) {
        this.staff = staff;
        this.cases = cases;
        this.documents = documents;
        this.docVersions = docVersions;
        this.audits = audits;
    }

    private ResponseEntity<?> requireOfficer(String officerId) {
        if (officerId == null || officerId.isBlank()) {
            return ResponseEntity.status(401).body(Map.of("code", "UNAUTHENTICATED"));
        }
        var opt = staff.findById(officerId);
        if (opt.isEmpty()) {
            return ResponseEntity.status(401).body(Map.of("code", "INVALID_SESSION"));
        }
        if (!"officer".equals(opt.get().getRole())) {
            return ResponseEntity.status(403).body(Map.of("code", "FORBIDDEN"));
        }
        return null;
    }

    @GetMapping("/cases")
    public ResponseEntity<?> assignedCases(@RequestHeader(value = "X-Officer-Id", required = false) String officerId) {
        ResponseEntity<?> authErr = requireOfficer(officerId);
        if (authErr != null) return authErr;

        List<CaseEntity> items = cases.findByAssignedOfficerIdAndStatusNotOrderByUpdatedAtDesc(officerId, "DRAFT");
        return ResponseEntity.ok(Map.of("items", items, "total", items.size()));
    }

    @PostMapping("/cases/{id}/approve")
    @Transactional
    public ResponseEntity<?> approveCase(
            @RequestHeader(value = "X-Officer-Id", required = false) String officerId,
            @PathVariable String id,
            @RequestBody Map<String, String> body
    ) {
        ResponseEntity<?> authErr = requireOfficer(officerId);
        if (authErr != null) return authErr;

        String reason = body.getOrDefault("reason", "").trim();
        if (reason.isEmpty()) {
            return ResponseEntity.status(422).body(Map.of("code", "REASON_REQUIRED"));
        }

        var opt = cases.findById(id);
        if (opt.isEmpty() || "DRAFT".equals(opt.get().getStatus()) || !officerId.equals(opt.get().getAssignedOfficerId())) {
            return ResponseEntity.status(404).body(Map.of("code", "CASE_NOT_FOUND"));
        }

        CaseEntity c = opt.get();
        if ("APPROVED".equals(c.getStatus()) || "REJECTED".equals(c.getStatus())) {
            return ResponseEntity.status(409).body(Map.of("code", "CASE_ALREADY_DECIDED"));
        }

        DocumentEntity doc = documents.findById(c.getTargetDocumentId()).orElseThrow();
        int nextVersion = doc.getCurrentVersion() + 1;
        String revRef = "REV-" + UUID.randomUUID().toString().substring(0, 6).toUpperCase();

        doc.setCurrentVersion(nextVersion);
        doc.setStatus("consistent");
        documents.save(doc);

        DocumentVersionEntity ver = new DocumentVersionEntity();
        ver.setId("DV-" + UUID.randomUUID().toString().substring(0, 8));
        ver.setDocumentId(doc.getId());
        ver.setVersion(nextVersion);
        ver.setFieldsJson(doc.getFieldsJson());
        ver.setUpdatedBy(officerId);
        ver.setDecisionRef(revRef);
        ver.setChangeSummary(c.getTargetField() + ": " + c.getCurrentRawValue() + " -> " + c.getProposedValue());
        docVersions.save(ver);

        c.setStatus("APPROVED");
        c.setDecisionReason(reason);
        c.setRevisionId(revRef);
        c.setUpdatedAt(Instant.now());
        cases.save(c);

        AuditEventEntity aud = new AuditEventEntity();
        aud.setId("AUD-" + UUID.randomUUID().toString().substring(0, 8));
        aud.setActorRole("officer");
        aud.setActorId(officerId);
        aud.setAction("CASE_APPROVED_AND_REVISED");
        aud.setResourceRef(c.getId() + " / " + doc.getId());
        aud.setOutcome("success");
        aud.setSummaryBn(c.getId() + " অনুমোদিত এবং " + doc.getId() + " নতুন সংস্করণে হালনাগাদ হয়েছে।");
        aud.setSummaryEn(c.getId() + " approved and " + doc.getId() + " revised to v" + nextVersion);
        audits.save(aud);

        return ResponseEntity.ok(Map.of(
                "case", c,
                "documentVersion", nextVersion,
                "revisionId", revRef
        ));
    }

    @PostMapping("/cases/{id}/reject")
    @Transactional
    public ResponseEntity<?> rejectCase(
            @RequestHeader(value = "X-Officer-Id", required = false) String officerId,
            @PathVariable String id,
            @RequestBody Map<String, String> body
    ) {
        ResponseEntity<?> authErr = requireOfficer(officerId);
        if (authErr != null) return authErr;

        String reason = body.getOrDefault("reason", "").trim();
        if (reason.isEmpty()) {
            return ResponseEntity.status(422).body(Map.of("code", "REASON_REQUIRED"));
        }
        var opt = cases.findById(id);
        if (opt.isEmpty() || "DRAFT".equals(opt.get().getStatus()) || !officerId.equals(opt.get().getAssignedOfficerId())) {
            return ResponseEntity.status(404).body(Map.of("code", "CASE_NOT_FOUND"));
        }
        CaseEntity c = opt.get();
        c.setStatus("REJECTED");
        c.setDecisionReason(reason);
        c.setUpdatedAt(Instant.now());
        cases.save(c);
        return ResponseEntity.ok(c);
    }
}
