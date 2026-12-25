package com.nothisetu.api;

import com.nothisetu.repository.AuditEventRepository;
import com.nothisetu.repository.CaseRepository;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/admin")
public class AdminController {

    private static final int EXPECTED_DATASET_SIZE = 5000;

    private final JdbcTemplate jdbc;
    private final CaseRepository cases;
    private final AuditEventRepository audits;

    public AdminController(
            JdbcTemplate jdbc,
            CaseRepository cases,
            AuditEventRepository audits
    ) {
        this.jdbc = jdbc;
        this.cases = cases;
        this.audits = audits;
    }

    @GetMapping("/dashboard")
    public Map<String, Object> dashboard() {
        long actualCitizens = count("citizens");
        long actualDocuments = count("documents");
        long actualVersions = count("document_versions");
        long actualPhones = count("phone_links");
        long actualAccounts = count("accounts");
        long actualParentRefs = count("parent_refs");
        long actualMarriages = count("marriages");

        List<Map<String, Object>> docTypeRows = jdbc.queryForList(
                "SELECT doc_type, COUNT(*) AS cnt FROM documents GROUP BY doc_type ORDER BY doc_type"
        );
        Map<String, Long> documentsByType = new LinkedHashMap<>();
        for (Map<String, Object> row : docTypeRows) {
            documentsByType.put(
                    String.valueOf(row.get("doc_type")),
                    ((Number) row.get("cnt")).longValue()
            );
        }

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("expectedDatasetSize", EXPECTED_DATASET_SIZE);
        res.put("actualCitizensCount", actualCitizens);
        res.put("actualDocumentsCount", actualDocuments);
        res.put("documentsByType", documentsByType);
        res.put("actualDocumentVersionsCount", actualVersions);
        res.put("actualPhoneLinksCount", actualPhones);
        res.put("registeredAccountsCount", actualAccounts);
        res.put("parentRefsCount", actualParentRefs);
        res.put("marriagesCount", actualMarriages);
        res.put("submittedCasesCount", cases.findByStatusNotOrderByUpdatedAtDesc("DRAFT").size());
        res.put("auditEventsCount", audits.count());
        res.put("datasetReady", actualCitizens >= EXPECTED_DATASET_SIZE);
        return res;
    }

    @GetMapping("/audit")
    public Map<String, Object> auditLogs() {
        var items = audits.findTop100ByOrderByCreatedAtDesc();
        return Map.of("items", items, "total", items.size());
    }

    private long count(String table) {
        Long c = jdbc.queryForObject("SELECT COUNT(*) FROM " + table, Long.class);
        return c != null ? c : 0L;
    }
}
