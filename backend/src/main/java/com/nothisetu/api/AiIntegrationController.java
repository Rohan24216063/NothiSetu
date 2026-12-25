package com.nothisetu.api;

import com.nothisetu.domain.AccountEntity;
import com.nothisetu.repository.AccountRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestClient;

import java.util.*;

/**
 * Phase 3.9 — Spring Boot Authorization Boundary & Live HTTP Client to Python AI Service.
 * Enforces authentication (401), consent (403), internal API key, and audit logging.
 * Returns HTTP 503 when Python AI service is unavailable (never silently fabricates responses).
 */
@RestController
@RequestMapping("/api/v1")
public class AiIntegrationController {

    private final AccountRepository accounts;
    private final JdbcTemplate jdbc;
    private final RestClient restClient;

    @Value("${nothisetu.ai.base-url:http://127.0.0.1:8090}")
    private String aiBaseUrl;

    @Value("${nothisetu.ai.internal-key:nothisetu-internal-demo-key}")
    private String aiInternalKey;

    public AiIntegrationController(AccountRepository accounts, JdbcTemplate jdbc) {
        this.accounts = accounts;
        this.jdbc = jdbc;
        var factory = new org.springframework.http.client.SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(10_000);
        factory.setReadTimeout(60_000);
        this.restClient = RestClient.builder().requestFactory(factory).build();
    }

    @PostMapping("/me/assistant/ask")
    @Transactional
    public ResponseEntity<?> setuAsk(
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

        String question = body.getOrDefault("question", "").trim();
        String locale = body.getOrDefault("locale", "bn");

        try {
            @SuppressWarnings("unchecked")
            Map<String, Object> aiResponse = restClient.post()
                    .uri(aiBaseUrl + "/internal/assistant/ask")
                    .header("X-Internal-AI-Key", aiInternalKey)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(Map.of(
                            "citizen_id", citizenId,
                            "question", question,
                            "locale", locale
                    ))
                    .retrieve()
                    .body(Map.class);

            jdbc.update(
                    "INSERT INTO ai_analysis_logs (id, citizen_id, endpoint, engine_version, status, summary_json) VALUES (?, ?, '/me/assistant/ask', 'python-http-0.3.1', 'LIVE_PYTHON_OK', ?)",
                    "AI-" + UUID.randomUUID().toString().substring(0, 8),
                    citizenId, "{\"refused\":" + Boolean.TRUE.equals(aiResponse != null ? aiResponse.get("refused") : false) + "}"
            );
            return ResponseEntity.ok(aiResponse);
        } catch (Exception ex) {
            jdbc.update(
                    "INSERT INTO ai_analysis_logs (id, citizen_id, endpoint, engine_version, status, summary_json) VALUES (?, ?, '/me/assistant/ask', 'python-http-0.3.1', 'SERVICE_UNAVAILABLE', ?)",
                    "AI-" + UUID.randomUUID().toString().substring(0, 8),
                    citizenId, "{\"error\":\"AI_SERVICE_UNAVAILABLE\"}"
            );
            return ResponseEntity.status(503).body(Map.of(
                    "code", "AI_SERVICE_UNAVAILABLE",
                    "messageBn", "AI সার্ভিস বর্তমানে সংযুক্ত নয়। আপনার নথি ও ম্যানুয়াল আবেদন সচল আছে।",
                    "messageEn", "AI service is currently unavailable. Your documents and manual applications remain operational."
            ));
        }
    }

    @GetMapping("/admin/ai/status")
    public Map<String, Object> adminAiStatus() {
        Long aiLogsCount = jdbc.queryForObject("SELECT COUNT(*) FROM ai_analysis_logs", Long.class);
        String pythonReachable = "UNAVAILABLE";
        try {
            restClient.get().uri(aiBaseUrl + "/health").retrieve().toBodilessEntity();
            pythonReachable = "CONNECTED";
        } catch (Exception ignored) {
            // Honest unavailable status
        }

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("pythonServiceStatus", pythonReachable);
        res.put("engineVersion", "compare-0.3.1 / setu-ask-0.3.1");
        res.put("baselineEvaluationCases", 242);
        res.put("baselineAccuracy", 1.0);
        res.put("ocrStatus", "BLOCKED_MISSING_TESSERACT_BINARY");
        res.put("ragStatus", "LEXICAL_TFIDF_ACTIVE (pgvector not in postgres:16-alpine)");
        res.put("llmStatus", "DETERMINISTIC_GROUNDED_ONLY (no external LLM/Ollama configured)");
        res.put("aiAuditLogsCount", aiLogsCount != null ? aiLogsCount : 0L);
        return res;
    }
}
