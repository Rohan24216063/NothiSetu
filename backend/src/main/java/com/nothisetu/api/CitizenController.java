package com.nothisetu.api;

import com.nothisetu.domain.CaseEntity;
import com.nothisetu.domain.DocumentEntity;
import com.nothisetu.repository.AccountRepository;
import com.nothisetu.repository.CaseRepository;
import com.nothisetu.repository.DocumentRepository;
import com.nothisetu.repository.DocumentVersionRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/me")
public class CitizenController {

    private final AccountRepository accounts;
    private final DocumentRepository documents;
    private final DocumentVersionRepository docVersions;
    private final CaseRepository cases;
    private final JdbcTemplate jdbc;

    public CitizenController(
            AccountRepository accounts,
            DocumentRepository documents,
            DocumentVersionRepository docVersions,
            CaseRepository cases,
            JdbcTemplate jdbc
    ) {
        this.accounts = accounts;
        this.documents = documents;
        this.docVersions = docVersions;
        this.cases = cases;
        this.jdbc = jdbc;
    }

    private ResponseEntity<?> requireCitizen(String citizenId) {
        if (citizenId == null || citizenId.isBlank()) {
            return ResponseEntity.status(401).body(Map.of("code", "UNAUTHENTICATED", "message", "Authentication required"));
        }
        if (accounts.findByCitizenId(citizenId).isEmpty()) {
            return ResponseEntity.status(401).body(Map.of("code", "INVALID_SESSION", "message", "Invalid citizen session"));
        }
        return null;
    }

    @GetMapping("/documents")
    public ResponseEntity<?> myDocuments(@RequestHeader(value = "X-Citizen-Id", required = false) String citizenId) {
        ResponseEntity<?> authErr = requireCitizen(citizenId);
        if (authErr != null) return authErr;

        List<DocumentEntity> items = documents.findByCitizenId(citizenId);
        return ResponseEntity.ok(Map.of("items", items, "total", items.size()));
    }

    @GetMapping("/documents/{id}")
    public ResponseEntity<?> myDocumentDetail(
            @RequestHeader(value = "X-Citizen-Id", required = false) String citizenId,
            @PathVariable String id
    ) {
        ResponseEntity<?> authErr = requireCitizen(citizenId);
        if (authErr != null) return authErr;

        return documents.findByIdAndCitizenId(id, citizenId)
                .<ResponseEntity<?>>map(doc -> ResponseEntity.ok(Map.of(
                        "document", doc,
                        "versions", docVersions.findByDocumentIdOrderByVersionAsc(doc.getId())
                )))
                .orElseGet(() -> ResponseEntity.status(404).body(Map.of("code", "DOCUMENT_NOT_FOUND")));
    }

    @GetMapping("/family")
    public ResponseEntity<?> myFamily(@RequestHeader(value = "X-Citizen-Id", required = false) String citizenId) {
        ResponseEntity<?> authErr = requireCitizen(citizenId);
        if (authErr != null) return authErr;

        // Evidence-based immediate family only (no private document access granted)
        List<Map<String, Object>> parents = jdbc.queryForList(
                "SELECT id, parent_id, relation, raw_reference, resolution_status FROM parent_refs WHERE child_id = ?",
                citizenId
        );
        List<Map<String, Object>> children = jdbc.queryForList(
                "SELECT id, child_id, relation, raw_reference, resolution_status FROM parent_refs WHERE parent_id = ?",
                citizenId
        );
        List<Map<String, Object>> spouses = jdbc.queryForList(
                "SELECT id, spouse_a_id, spouse_b_id, status FROM marriages WHERE spouse_a_id = ? OR spouse_b_id = ?",
                citizenId, citizenId
        );
        return ResponseEntity.ok(Map.of(
                "citizenId", citizenId,
                "parents", parents,
                "children", children,
                "spouses", spouses,
                "privateDocumentAccess", false
        ));
    }

    @GetMapping("/cases")
    public ResponseEntity<?> myCases(@RequestHeader(value = "X-Citizen-Id", required = false) String citizenId) {
        ResponseEntity<?> authErr = requireCitizen(citizenId);
        if (authErr != null) return authErr;

        List<CaseEntity> items = cases.findByCitizenIdOrderByUpdatedAtDesc(citizenId);
        return ResponseEntity.ok(Map.of("items", items, "total", items.size()));
    }

    @PostMapping("/cases")
    public ResponseEntity<?> createDraft(
            @RequestHeader(value = "X-Citizen-Id", required = false) String citizenId,
            @RequestBody Map<String, String> body
    ) {
        ResponseEntity<?> authErr = requireCitizen(citizenId);
        if (authErr != null) return authErr;

        String targetDocId = body.get("targetDocumentId");
        var docOpt = documents.findByIdAndCitizenId(targetDocId, citizenId);
        if (docOpt.isEmpty()) {
            return ResponseEntity.status(404).body(Map.of("code", "DOCUMENT_NOT_FOUND"));
        }
        DocumentEntity doc = docOpt.get();
        CaseEntity c = new CaseEntity();
        c.setId("CASE-2026-" + UUID.randomUUID().toString().substring(0, 6).toUpperCase());
        c.setCitizenId(citizenId);
        c.setServiceId(doc.getDocType());
        c.setTargetDocumentId(doc.getId());
        c.setTargetDocType(doc.getDocType());
        c.setTargetField(body.getOrDefault("targetField", "পিতার নাম"));
        c.setCurrentRawValue(body.getOrDefault("currentRawValue", ""));
        c.setProposedValue(body.getOrDefault("proposedValue", ""));
        c.setReason(body.getOrDefault("reason", ""));
        c.setStatus("DRAFT");
        cases.save(c);
        return ResponseEntity.status(201).body(c);
    }

    @PostMapping("/cases/{id}/submit")
    public ResponseEntity<?> submitDraft(
            @RequestHeader(value = "X-Citizen-Id", required = false) String citizenId,
            @PathVariable String id
    ) {
        ResponseEntity<?> authErr = requireCitizen(citizenId);
        if (authErr != null) return authErr;

        var opt = cases.findByIdAndCitizenId(id, citizenId);
        if (opt.isEmpty()) {
            return ResponseEntity.status(404).body(Map.of("code", "CASE_NOT_FOUND"));
        }
        CaseEntity c = opt.get();
        if (!"DRAFT".equals(c.getStatus())) {
            return ResponseEntity.status(409).body(Map.of("code", "INVALID_STATE_TRANSITION"));
        }
        c.setStatus("SUBMITTED");
        c.setAssignedOfficerId("stf-off-01");
        c.setUpdatedAt(Instant.now());
        cases.save(c);
        return ResponseEntity.ok(c);
    }
}
