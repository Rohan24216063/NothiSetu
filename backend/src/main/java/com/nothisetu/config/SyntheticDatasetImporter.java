package com.nothisetu.config;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.core.annotation.Order;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.security.MessageDigest;
import java.sql.Date;
import java.time.LocalDate;
import java.util.*;

/**
 * Canonical JSON Dataset Importer.
 * Reads original citizens.json, documents.json, and phones.json (UTF-8 / Bengali safe).
 * Refuses to run against the legacy 'nothisetu' database.
 * Supports dry-run validation, SHA-256 manifest, FK/duplicate/self-parent checks, and safe idempotency.
 */
@Component
@Profile("canonical")
@Order(10)
public class SyntheticDatasetImporter implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(SyntheticDatasetImporter.class);

    private final JdbcTemplate jdbc;
    private final ObjectMapper mapper;

    @Value("${nothisetu.dataset.dir:../data/generated}")
    private String datasetDir;

    @Value("${nothisetu.dataset.import-enabled:false}")
    private boolean importEnabled;

    @Value("${nothisetu.dataset.dry-run:false}")
    private boolean dryRun;

    public SyntheticDatasetImporter(JdbcTemplate jdbc, ObjectMapper mapper) {
        this.jdbc = jdbc;
        this.mapper = mapper;
    }

    @Override
    @Transactional
    public void run(String... args) throws Exception {
        if (!importEnabled && !dryRun) {
            log.info("Canonical dataset importer is disabled (DATASET_IMPORT_ENABLED=false).");
            return;
        }

        // Guard: refuse to run against legacy database 'nothisetu'
        String currentDb = jdbc.queryForObject("SELECT current_database()", String.class);
        log.info("Canonical dataset importer target database: {}", currentDb);
        if ("nothisetu".equalsIgnoreCase(currentDb)) {
            throw new IllegalStateException(
                    "SAFETY BLOCK: Refusing to run canonical dataset import against legacy database 'nothisetu'."
            );
        }

        Path dir = Path.of(datasetDir).toAbsolutePath().normalize();
        Path citizensPath = dir.resolve("citizens.json");
        Path documentsPath = dir.resolve("documents.json");
        Path phonesPath = dir.resolve("phones.json");

        if (!Files.exists(citizensPath) || !Files.exists(documentsPath) || !Files.exists(phonesPath)) {
            throw new IllegalStateException("Canonical dataset files missing in " + dir);
        }

        byte[] citizensBytes = Files.readAllBytes(citizensPath);
        byte[] documentsBytes = Files.readAllBytes(documentsPath);
        byte[] phonesBytes = Files.readAllBytes(phonesPath);

        String checksum = computeSha256(citizensBytes, documentsBytes, phonesBytes);

        // Check if this exact checksum was already imported
        Integer alreadyImported = jdbc.queryForObject(
                "SELECT COUNT(*) FROM dataset_import_runs WHERE checksum_sha256 = ? AND status = 'COMPLETED'",
                Integer.class, checksum
        );
        if (!dryRun && alreadyImported != null && alreadyImported > 0) {
            log.info("Canonical dataset checksum {} already imported. Skipping duplicate import safely.", checksum);
            return;
        }

        List<Map<String, Object>> citizens = mapper.readValue(
                new String(citizensBytes, StandardCharsets.UTF_8), new TypeReference<>() {});
        List<JsonNode> documents = mapper.readValue(
                new String(documentsBytes, StandardCharsets.UTF_8), new TypeReference<>() {});
        List<Map<String, Object>> phones = mapper.readValue(
                new String(phonesBytes, StandardCharsets.UTF_8), new TypeReference<>() {});

        // Validate citizens
        Set<String> citizenIds = new HashSet<>();
        Set<String> brns = new HashSet<>();
        Set<String> nids = new HashSet<>();
        List<Object[]> citizenBatch = new ArrayList<>(citizens.size());

        for (Map<String, Object> c : citizens) {
            String cid = str(c.get("citizen_id"));
            String brn = str(c.get("brn"));
            String nid = str(c.get("nid"));
            String nameBn = str(c.get("name_bn"));
            String nameEn = str(c.get("name_en"));
            String dobStr = str(c.get("dob"));

            if (cid == null || brn == null || dobStr == null) {
                throw new IllegalArgumentException("Invalid citizen record: missing required field");
            }
            if (!citizenIds.add(cid)) throw new IllegalStateException("Duplicate citizen_id: " + cid);
            if (!brns.add(brn)) throw new IllegalStateException("Duplicate BRN: " + brn);
            if (nid != null && !nids.add(nid)) throw new IllegalStateException("Duplicate NID: " + nid);

            LocalDate dob = LocalDate.parse(dobStr);
            if (dob.isAfter(LocalDate.now())) {
                throw new IllegalStateException("Future DOB detected for citizen: " + cid);
            }
            citizenBatch.add(new Object[]{cid, brn, nameBn, nameEn, Date.valueOf(dob), nid});
        }

        // Validate documents, versions, parent_refs, marriages
        Set<String> docIds = new HashSet<>();
        List<Object[]> docBatch = new ArrayList<>(documents.size());
        List<Object[]> versionBatch = new ArrayList<>(documents.size() + 1000);
        List<Object[]> parentBatch = new ArrayList<>(8000);
        Set<String> marriagePairs = new HashSet<>();
        List<Object[]> marriageBatch = new ArrayList<>(500);

        for (JsonNode d : documents) {
            String docId = text(d, "doc_id");
            String cid = text(d, "citizen_id");
            String kind = text(d, "kind");
            String docNumber = text(d, "doc_number");

            if (docId == null || cid == null || kind == null) {
                throw new IllegalArgumentException("Invalid document record");
            }
            if (!citizenIds.contains(cid)) {
                throw new IllegalStateException("Orphan document " + docId + " references unknown citizen " + cid);
            }
            if (!docIds.add(docId)) {
                throw new IllegalStateException("Duplicate doc_id: " + docId);
            }
            if ("driving_licence".equalsIgnoreCase(kind)) {
                throw new IllegalStateException("Driving licence is out of scope: " + docId);
            }

            JsonNode versionsNode = d.get("versions");
            int latestVersion = 1;
            String latestFieldsJson = "{}";
            String issueDate = null;

            if (versionsNode != null && versionsNode.isArray() && !versionsNode.isEmpty()) {
                for (JsonNode v : versionsNode) {
                    int vNum = v.get("version").asInt();
                    String vDate = text(v, "date");
                    String fieldsJson = v.has("fields") ? mapper.writeValueAsString(v.get("fields")) : "{}";
                    if (vNum == 1 && vDate != null) {
                        issueDate = vDate;
                    }
                    if (vNum >= latestVersion) {
                        latestVersion = vNum;
                        latestFieldsJson = fieldsJson;
                    }
                    versionBatch.add(new Object[]{
                            "DV-" + docId + "-v" + vNum, docId, vNum, fieldsJson,
                            "Canonical Dataset Import", vDate
                    });
                }
            }

            String masked = maskDocNumber(docNumber);
            docBatch.add(new Object[]{
                    docId, cid, kind, docNumber, masked, null, issueDate, latestVersion, "consistent", latestFieldsJson
            });

            // Parent references from birth documents
            if ("birth".equals(kind)) {
                String fatherId = text(d, "father_id");
                String motherId = text(d, "mother_id");
                if (fatherId != null) {
                    if (fatherId.equals(cid)) throw new IllegalStateException("Self-parent father_id on " + cid);
                    if (!citizenIds.contains(fatherId)) throw new IllegalStateException("Unknown father_id: " + fatherId);
                    parentBatch.add(new Object[]{
                            "PR-F-" + cid, cid, fatherId, "father", "BRN:" + docId, docId, "verified"
                    });
                }
                if (motherId != null) {
                    if (motherId.equals(cid)) throw new IllegalStateException("Self-parent mother_id on " + cid);
                    if (!citizenIds.contains(motherId)) throw new IllegalStateException("Unknown mother_id: " + motherId);
                    parentBatch.add(new Object[]{
                            "PR-M-" + cid, cid, motherId, "mother", "BRN:" + docId, docId, "verified"
                    });
                }
            }

            // Marriage evidence from marriage documents (canonical sorted pair deduplication)
            if ("marriage".equals(kind)) {
                String spouseId = text(d, "spouse_id");
                if (spouseId != null && !spouseId.equals(cid) && citizenIds.contains(spouseId)) {
                    String a = cid.compareTo(spouseId) < 0 ? cid : spouseId;
                    String b = cid.compareTo(spouseId) < 0 ? spouseId : cid;
                    String pairKey = a + "|" + b;
                    if (marriagePairs.add(pairKey)) {
                        marriageBatch.add(new Object[]{
                                "MAR-" + a + "-" + b, a, b, docId, "active"
                        });
                    }
                }
            }
        }

        // Validate phone links
        Set<String> phoneKeys = new HashSet<>();
        List<Object[]> phoneBatch = new ArrayList<>(phones.size());
        int phSeq = 0;
        for (Map<String, Object> p : phones) {
            String cid = str(p.get("citizen_id"));
            String phone = str(p.get("phone"));
            boolean active = Boolean.TRUE.equals(p.get("active"));
            if (!citizenIds.contains(cid)) {
                throw new IllegalStateException("Phone link references unknown citizen: " + cid);
            }
            if (!phoneKeys.add(cid + "|" + phone)) {
                throw new IllegalStateException("Duplicate phone link for citizen " + cid);
            }
            phSeq++;
            phoneBatch.add(new Object[]{
                    String.format("PH-%05d", phSeq), cid, phone, active, "CANONICAL-JSON"
            });
        }

        log.info("Canonical dataset validation PASSED: citizens={}, docs={}, versions={}, phones={}, parentRefs={}, uniqueMarriages={}, sha256={}",
                citizenBatch.size(), docBatch.size(), versionBatch.size(), phoneBatch.size(),
                parentBatch.size(), marriageBatch.size(), checksum);

        if (dryRun) {
            log.info("Dry-run mode enabled; no rows written to database.");
            return;
        }

        // Check for identity conflict with pre-existing citizens
        Integer existingCitizens = jdbc.queryForObject("SELECT COUNT(*) FROM citizens", Integer.class);
        if (existingCitizens != null && existingCitizens > 0) {
            throw new IllegalStateException(
                    "CONFLICT: Target database already contains " + existingCitizens +
                            " citizens with a different dataset checksum. Aborting without destructive overwrite."
            );
        }

        // Transactional batch insert
        jdbc.batchUpdate(
                "INSERT INTO citizens (id, brn, name_bn, name_en, dob, nid) VALUES (?, ?, ?, ?, ?, ?)",
                citizenBatch
        );
        jdbc.batchUpdate(
                "INSERT INTO documents (id, citizen_id, doc_type, doc_number, masked_number, issuer, issue_date, current_version, status, fields_json) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
                docBatch
        );
        jdbc.batchUpdate(
                "INSERT INTO document_versions (id, document_id, version, fields_json, updated_by, version_date) VALUES (?, ?, ?, ?, ?, ?)",
                versionBatch
        );
        jdbc.batchUpdate(
                "INSERT INTO phone_links (id, citizen_id, mobile, active, source_ref) VALUES (?, ?, ?, ?, ?)",
                phoneBatch
        );
        jdbc.batchUpdate(
                "INSERT INTO parent_refs (id, child_id, parent_id, relation, raw_reference, source_document_id, resolution_status) VALUES (?, ?, ?, ?, ?, ?, ?)",
                parentBatch
        );
        jdbc.batchUpdate(
                "INSERT INTO marriages (id, spouse_a_id, spouse_b_id, source_document_id, status) VALUES (?, ?, ?, ?, ?)",
                marriageBatch
        );

        jdbc.update(
                "INSERT INTO dataset_import_runs (id, dataset_dir, checksum_sha256, mode, status, citizens_count, documents_count, versions_count, phones_count, parent_refs_count, marriages_count, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
                "IMP-" + UUID.randomUUID().toString().substring(0, 8),
                dir.toString(), checksum, "canonical", "COMPLETED",
                citizenBatch.size(), docBatch.size(), versionBatch.size(),
                phoneBatch.size(), parentBatch.size(), marriageBatch.size(),
                "Canonical JSON import completed; HSC count is 0 (known specification gap)."
        );

        log.info("Canonical dataset import COMMITTED successfully.");
    }

    private String str(Object o) {
        if (o == null) return null;
        String s = o.toString().trim();
        return s.isEmpty() ? null : s;
    }

    private String text(JsonNode node, String field) {
        if (node == null || !node.has(field) || node.get(field).isNull()) return null;
        String s = node.get(field).asText().trim();
        return s.isEmpty() ? null : s;
    }

    private String maskDocNumber(String num) {
        if (num == null || num.length() <= 6) return "****";
        return num.substring(0, 4) + "****" + num.substring(num.length() - 4);
    }

    private String computeSha256(byte[]... parts) throws Exception {
        MessageDigest md = MessageDigest.getInstance("SHA-256");
        for (byte[] p : parts) md.update(p);
        StringBuilder sb = new StringBuilder();
        for (byte b : md.digest()) sb.append(String.format("%02x", b));
        return sb.toString();
    }
}
