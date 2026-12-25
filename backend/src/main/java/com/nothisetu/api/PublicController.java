package com.nothisetu.api;

import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/public")
public class PublicController {

    private static final int EXPECTED_DATASET_SIZE = 5000;

    private static final List<String> ALLOWED_SERVICES = List.of(
            "birth-registration", "birth", "nid", "ssc", "hsc", "passport", "marriage"
    );

    private final JdbcTemplate jdbc;

    public PublicController(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    @GetMapping("/health")
    public Map<String, Object> health() {
        long actualCitizens = countTable("citizens");
        long actualDocuments = countTable("documents");
        long actualVersions = countTable("document_versions");
        long actualPhoneLinks = countTable("phone_links");
        long actualAccounts = countTable("accounts");
        long actualParentRefs = countTable("parent_refs");
        long actualMarriages = countTable("marriages");
        long importRuns = countTable("dataset_import_runs");

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("status", "UP");
        res.put("database", "CONNECTED");
        res.put("mode", "demo");
        res.put("service", "nothisetu-backend");
        res.put("expectedDatasetSize", EXPECTED_DATASET_SIZE);
        res.put("actualCitizenCount", actualCitizens);
        res.put("actualDocumentCount", actualDocuments);
        res.put("actualDocumentVersionCount", actualVersions);
        res.put("actualPhoneLinkCount", actualPhoneLinks);
        res.put("actualAccountCount", actualAccounts);
        res.put("actualParentRefCount", actualParentRefs);
        res.put("actualMarriageCount", actualMarriages);
        res.put("datasetImportStatus", importRuns > 0 ? "IMPORTED" : "NOT_IMPORTED");
        res.put("datasetReady", actualCitizens >= EXPECTED_DATASET_SIZE);
        return res;
    }

    private long countTable(String table) {
        Long count = jdbc.queryForObject("SELECT COUNT(*) FROM " + table, Long.class);
        return count != null ? count : 0L;
    }

    @GetMapping("/services")
    public Map<String, Object> listServices() {
        return Map.of(
                "items", List.of("birth", "nid", "ssc", "hsc", "passport", "marriage"),
                "demoNotice", "৫,০০০ সিন্থেটিক নাগরিকের ডেমো; বাস্তব সরকারি সেবা নয়।"
        );
    }

    @GetMapping("/services/{id}")
    public ResponseEntity<?> getService(@PathVariable String id) {
        if (!ALLOWED_SERVICES.contains(id)) {
            return ResponseEntity.status(404).body(Map.of(
                    "code", "SERVICE_NOT_FOUND",
                    "messageKey", "service.not_found"
            ));
        }
        return ResponseEntity.ok(Map.of(
                "id", id,
                "status", "demo",
                "source", "NothiSetu Reviewed Demo Guide v1.2",
                "updatedAt", "2026-12-20"
        ));
    }
}
