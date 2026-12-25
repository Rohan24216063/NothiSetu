package com.nothisetu.api;

import com.nothisetu.domain.AccountEntity;
import com.nothisetu.domain.AuditEventEntity;
import com.nothisetu.domain.CitizenEntity;
import com.nothisetu.domain.StaffAccountEntity;
import com.nothisetu.repository.AccountRepository;
import com.nothisetu.repository.AuditEventRepository;
import com.nothisetu.repository.CitizenRepository;
import com.nothisetu.repository.StaffAccountRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.sql.Timestamp;
import java.time.Instant;
import java.util.*;

@RestController
@RequestMapping("/api/v1")
public class AuthController {

    private final CitizenRepository citizens;
    private final AccountRepository accounts;
    private final StaffAccountRepository staff;
    private final AuditEventRepository audits;
    private final PasswordEncoder encoder;
    private final JdbcTemplate jdbc;

    @Value("${nothisetu.sms-mode:mock}")
    private String smsMode;

    @Value("${nothisetu.otp-mac-secret:dev-only-change-me-otp-mac-secret}")
    private String otpMacSecret;

    @Value("${nothisetu.security.cookie-secure:false}")
    private boolean cookieSecure;

    public AuthController(
            CitizenRepository citizens,
            AccountRepository accounts,
            StaffAccountRepository staff,
            AuditEventRepository audits,
            PasswordEncoder encoder,
            JdbcTemplate jdbc
    ) {
        this.citizens = citizens;
        this.accounts = accounts;
        this.staff = staff;
        this.audits = audits;
        this.encoder = encoder;
        this.jdbc = jdbc;
    }

    public static String normalizeDigits(String input) {
        if (input == null) return "";
        String bn = "০১২৩৪৫৬৭৮৯";
        StringBuilder sb = new StringBuilder();
        for (char c : input.trim().toCharArray()) {
            int idx = bn.indexOf(c);
            if (idx >= 0) sb.append(idx);
            else if (!Character.isWhitespace(c)) sb.append(c);
        }
        return sb.toString();
    }

    // ==================== REGISTRATION ====================

    @PostMapping("/auth/register/start")
    @Transactional
    public ResponseEntity<?> registerStart(@RequestBody Map<String, String> body) {
        String idType = body.getOrDefault("identifierType", "nid").toLowerCase();
        String identifier = normalizeDigits(body.get("identifier"));
        String password = body.getOrDefault("password", "");
        String confirm = body.getOrDefault("confirmPassword", password);

        if (identifier.isEmpty() || password.length() < 8 || !password.equals(confirm)) {
            return ResponseEntity.status(422).body(Map.of("code", "INVALID_INPUT"));
        }

        Optional<CitizenEntity> citOpt = "nid".equals(idType)
                ? citizens.findByNid(identifier)
                : citizens.findByBrn(identifier);
        if (citOpt.isEmpty()) {
            return ResponseEntity.status(404).body(Map.of("code", "CITIZEN_NOT_FOUND"));
        }
        CitizenEntity citizen = citOpt.get();

        // BRN-only bypass prohibited if citizen already has an NID
        if ("brn".equals(idType) && citizen.getNid() != null && !citizen.getNid().isBlank()) {
            return ResponseEntity.status(409).body(Map.of("code", "NID_EXISTS_USE_NID"));
        }

        if (accounts.findByCitizenId(citizen.getId()).isPresent()) {
            return ResponseEntity.status(409).body(Map.of("code", "ACCOUNT_ALREADY_EXISTS"));
        }

        List<String> eligiblePhones = findEligiblePhones(citizen, "brn".equals(idType));
        if (eligiblePhones.isEmpty()) {
            return ResponseEntity.status(422).body(Map.of("code", "NO_ELIGIBLE_PHONE"));
        }

        String flowId = "FLW-" + UUID.randomUUID().toString().substring(0, 10);
        jdbc.update(
                "INSERT INTO auth_flows (id, purpose, citizen_id, password_hash_draft, state, expires_at) VALUES (?, 'REGISTER', ?, ?, 'PHONE_SELECT', ?)",
                flowId, citizen.getId(), encoder.encode(password), Timestamp.from(Instant.now().plusSeconds(600))
        );

        List<Map<String, String>> maskedChoices = eligiblePhones.stream()
                .map(p -> Map.of("masked", maskMobile(p)))
                .toList();

        return ResponseEntity.ok(Map.of(
                "flowId", flowId,
                "nextStep", "phone",
                "eligiblePhones", maskedChoices
        ));
    }

    @PostMapping("/auth/register/phone")
    @Transactional
    public ResponseEntity<?> registerSelectPhone(@RequestBody Map<String, String> body) {
        String flowId = body.getOrDefault("flowId", "");
        String mobile = normalizeDigits(body.get("mobile"));

        var flowOpt = findActiveFlow(flowId, "REGISTER");
        if (flowOpt.isEmpty()) {
            return ResponseEntity.status(400).body(Map.of("code", "INVALID_OR_EXPIRED_FLOW"));
        }
        String citizenId = (String) flowOpt.get().get("citizen_id");
        CitizenEntity citizen = citizens.findById(citizenId).orElseThrow();

        boolean isBrnOnly = (citizen.getNid() == null || citizen.getNid().isBlank());
        List<String> eligible = findEligiblePhones(citizen, isBrnOnly);
        if (!eligible.contains(mobile)) {
            return ResponseEntity.status(422).body(Map.of("code", "INELIGIBLE_PHONE"));
        }

        jdbc.update("UPDATE auth_flows SET selected_mobile = ?, state = 'OTP_PENDING' WHERE id = ?", mobile, flowId);
        String demoOtp = issueOtpChallenge(flowId, "REGISTER");

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("flowId", flowId);
        res.put("nextStep", "otp");
        res.put("maskedMobile", maskMobile(mobile));
        if ("mock".equalsIgnoreCase(smsMode)) {
            res.put("demoMode", true);
            res.put("demoOtpHint", demoOtp);
        }
        return ResponseEntity.ok(res);
    }

    @PostMapping("/auth/register/verify")
    @Transactional
    public ResponseEntity<?> registerVerifyOtp(@RequestBody Map<String, String> body) {
        String flowId = body.getOrDefault("flowId", "");
        String otp = normalizeDigits(body.get("otp"));

        var flowOpt = findActiveFlow(flowId, "REGISTER");
        if (flowOpt.isEmpty()) {
            return ResponseEntity.status(400).body(Map.of("code", "INVALID_OR_EXPIRED_FLOW"));
        }
        ResponseEntity<?> otpErr = verifyAndConsumeOtp(flowId, "REGISTER", otp);
        if (otpErr != null) return otpErr;

        String citizenId = (String) flowOpt.get().get("citizen_id");
        String mobile = (String) flowOpt.get().get("selected_mobile");
        String pwdHash = (String) flowOpt.get().get("password_hash_draft");

        if (accounts.findByCitizenId(citizenId).isPresent()) {
            return ResponseEntity.status(409).body(Map.of("code", "ACCOUNT_ALREADY_EXISTS"));
        }

        AccountEntity acc = new AccountEntity();
        acc.setId("acc-" + UUID.randomUUID().toString().substring(0, 8));
        acc.setCitizenId(citizenId);
        acc.setPasswordHash(pwdHash);
        acc.setVerifiedMobile(mobile);
        acc.setConsentAccepted(false);
        accounts.save(acc);

        jdbc.update("UPDATE auth_flows SET state = 'COMPLETED' WHERE id = ?", flowId);
        recordAudit("citizen", citizenId, "ACCOUNT_REGISTERED", acc.getId(), "success",
                "নাগরিক অ্যাকাউন্ট নিবন্ধিত হয়েছে।", "Citizen account registered.");

        return ResponseEntity.status(201).body(Map.of(
                "accountId", acc.getId(),
                "citizenId", citizenId,
                "maskedMobile", maskMobile(mobile),
                "nextStep", "login"
        ));
    }

    // ==================== LOGIN ====================

    @PostMapping("/auth/login/start")
    @Transactional
    public ResponseEntity<?> citizenLoginStart(@RequestBody Map<String, String> body) {
        String idType = body.getOrDefault("identifierType", "nid").toLowerCase();
        String identifier = normalizeDigits(body.get("identifier"));
        String password = body.getOrDefault("password", "");

        if ("mobile".equals(idType)) {
            List<AccountEntity> matches = accounts.findByVerifiedMobile(identifier).stream()
                    .filter(a -> encoder.matches(password, a.getPasswordHash()))
                    .toList();
            if (matches.isEmpty()) {
                return ResponseEntity.status(401).body(Map.of("code", "INVALID_CREDENTIALS"));
            }
            String flowId = "FLW-" + UUID.randomUUID().toString().substring(0, 10);
            if (matches.size() > 1) {
                String candidates = String.join(",", matches.stream().map(AccountEntity::getCitizenId).toList());
                jdbc.update(
                        "INSERT INTO auth_flows (id, purpose, candidate_citizen_ids, state, expires_at) VALUES (?, 'LOGIN', ?, 'IDENTIFY', ?)",
                        flowId, candidates, Timestamp.from(Instant.now().plusSeconds(600))
                );
                return ResponseEntity.ok(Map.of(
                        "flowId", flowId,
                        "nextStep", "identify",
                        "ambiguous", true
                ));
            }
            AccountEntity acc = matches.get(0);
            jdbc.update(
                    "INSERT INTO auth_flows (id, purpose, citizen_id, selected_mobile, state, expires_at) VALUES (?, 'LOGIN', ?, ?, 'VERIFY_PHONE', ?)",
                    flowId, acc.getCitizenId(), acc.getVerifiedMobile(), Timestamp.from(Instant.now().plusSeconds(600))
            );
            return ResponseEntity.ok(Map.of(
                    "flowId", flowId,
                    "nextStep", "verify-phone",
                    "citizenId", acc.getCitizenId(),
                    "maskedMobile", maskMobile(acc.getVerifiedMobile())
            ));
        }

        Optional<CitizenEntity> citOpt = "nid".equals(idType)
                ? citizens.findByNid(identifier)
                : citizens.findByBrn(identifier);
        if (citOpt.isEmpty()) {
            return ResponseEntity.status(401).body(Map.of("code", "INVALID_CREDENTIALS"));
        }
        Optional<AccountEntity> accOpt = accounts.findByCitizenId(citOpt.get().getId());
        if (accOpt.isEmpty() || !encoder.matches(password, accOpt.get().getPasswordHash())) {
            return ResponseEntity.status(401).body(Map.of("code", "INVALID_CREDENTIALS"));
        }
        AccountEntity acc = accOpt.get();
        String flowId = "FLW-" + UUID.randomUUID().toString().substring(0, 10);
        jdbc.update(
                "INSERT INTO auth_flows (id, purpose, citizen_id, selected_mobile, state, expires_at) VALUES (?, 'LOGIN', ?, ?, 'VERIFY_PHONE', ?)",
                flowId, acc.getCitizenId(), acc.getVerifiedMobile(), Timestamp.from(Instant.now().plusSeconds(600))
        );
        return ResponseEntity.ok(Map.of(
                "flowId", flowId,
                "nextStep", "verify-phone",
                "citizenId", acc.getCitizenId(),
                "maskedMobile", maskMobile(acc.getVerifiedMobile())
        ));
    }

    @PostMapping("/auth/login/identify")
    @Transactional
    public ResponseEntity<?> loginIdentify(@RequestBody Map<String, String> body) {
        String flowId = body.getOrDefault("flowId", "");
        String identifier = normalizeDigits(body.get("identifier"));

        var flowOpt = findActiveFlow(flowId, "LOGIN");
        if (flowOpt.isEmpty()) {
            return ResponseEntity.status(400).body(Map.of("code", "INVALID_OR_EXPIRED_FLOW"));
        }
        String candidatesStr = (String) flowOpt.get().get("candidate_citizen_ids");
        if (candidatesStr == null || candidatesStr.isBlank()) {
            return ResponseEntity.status(400).body(Map.of("code", "INVALID_FLOW_STATE"));
        }
        Set<String> candidateSet = Set.of(candidatesStr.split(","));
        Optional<CitizenEntity> matched = citizens.findByNid(identifier)
                .or(() -> citizens.findByBrn(identifier))
                .filter(c -> candidateSet.contains(c.getId()));
        if (matched.isEmpty()) {
            return ResponseEntity.status(401).body(Map.of("code", "IDENTIFIER_MISMATCH"));
        }
        AccountEntity acc = accounts.findByCitizenId(matched.get().getId()).orElseThrow();
        jdbc.update(
                "UPDATE auth_flows SET citizen_id = ?, selected_mobile = ?, state = 'VERIFY_PHONE' WHERE id = ?",
                acc.getCitizenId(), acc.getVerifiedMobile(), flowId
        );
        return ResponseEntity.ok(Map.of(
                "flowId", flowId,
                "nextStep", "verify-phone",
                "maskedMobile", maskMobile(acc.getVerifiedMobile())
        ));
    }

    @PostMapping("/auth/login/phone")
    @Transactional
    public ResponseEntity<?> loginVerifyPhone(@RequestBody Map<String, String> body) {
        String flowId = body.getOrDefault("flowId", "");
        String middleSeven = normalizeDigits(body.get("middleSeven"));

        var flowOpt = findActiveFlow(flowId, "LOGIN");
        if (flowOpt.isEmpty()) {
            return ResponseEntity.status(400).body(Map.of("code", "INVALID_OR_EXPIRED_FLOW"));
        }
        String verifiedMobile = (String) flowOpt.get().get("selected_mobile");
        if (verifiedMobile == null || verifiedMobile.length() != 11
                || !verifiedMobile.substring(2, 9).equals(middleSeven)) {
            return ResponseEntity.status(401).body(Map.of("code", "PHONE_VERIFICATION_FAILED"));
        }

        jdbc.update("UPDATE auth_flows SET state = 'OTP_PENDING' WHERE id = ?", flowId);
        String demoOtp = issueOtpChallenge(flowId, "LOGIN");

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("flowId", flowId);
        res.put("nextStep", "otp");
        res.put("maskedMobile", maskMobile(verifiedMobile));
        if ("mock".equalsIgnoreCase(smsMode)) {
            res.put("demoMode", true);
            res.put("demoOtpHint", demoOtp);
        }
        return ResponseEntity.ok(res);
    }

    @PostMapping("/auth/login/verify")
    @Transactional
    public ResponseEntity<?> loginVerifyOtp(@RequestBody Map<String, String> body) {
        String flowId = body.getOrDefault("flowId", "");
        String otp = normalizeDigits(body.get("otp"));

        var flowOpt = findActiveFlow(flowId, "LOGIN");
        if (flowOpt.isEmpty()) {
            return ResponseEntity.status(400).body(Map.of("code", "INVALID_OR_EXPIRED_FLOW"));
        }
        ResponseEntity<?> otpErr = verifyAndConsumeOtp(flowId, "LOGIN", otp);
        if (otpErr != null) return otpErr;

        String citizenId = (String) flowOpt.get().get("citizen_id");
        AccountEntity acc = accounts.findByCitizenId(citizenId).orElseThrow();

        String rawToken = UUID.randomUUID().toString();
        jdbc.update(
                "INSERT INTO sessions (id, principal_id, role, token_hash, expires_at) VALUES (?, ?, 'citizen', ?, ?)",
                "SES-" + UUID.randomUUID().toString().substring(0, 8),
                citizenId,
                sha256(rawToken),
                Timestamp.from(Instant.now().plusSeconds(3600 * 8))
        );
        jdbc.update("UPDATE auth_flows SET state = 'COMPLETED' WHERE id = ?", flowId);

        org.springframework.http.ResponseCookie cookie = org.springframework.http.ResponseCookie
                .from("NS_SESSION", rawToken)
                .httpOnly(true)
                .secure(cookieSecure)
                .sameSite("Lax")
                .path("/")
                .maxAge(3600 * 8)
                .build();

        return ResponseEntity.ok()
                .header(org.springframework.http.HttpHeaders.SET_COOKIE, cookie.toString())
                .body(Map.of(
                        "sessionToken", rawToken,
                        "citizenId", citizenId,
                        "role", "citizen",
                        "consentRequired", !acc.isConsentAccepted()
                ));
    }

    @PostMapping("/auth/otp/resend")
    @Transactional
    public ResponseEntity<?> resendOtp(@RequestBody Map<String, String> body) {
        String flowId = body.getOrDefault("flowId", "");
        List<Map<String, Object>> flows = jdbc.queryForList(
                "SELECT * FROM auth_flows WHERE id = ? AND expires_at > CURRENT_TIMESTAMP", flowId
        );
        if (flows.isEmpty()) {
            return ResponseEntity.status(400).body(Map.of("code", "INVALID_OR_EXPIRED_FLOW"));
        }
        String purpose = (String) flows.get(0).get("purpose");
        List<Map<String, Object>> latest = jdbc.queryForList(
                "SELECT resend_after FROM otp_challenges WHERE flow_id = ? ORDER BY created_at DESC LIMIT 1", flowId
        );
        if (!latest.isEmpty()) {
            Instant resendAfter = toInstant(latest.get(0).get("resend_after"));
            if (resendAfter != null && resendAfter.isAfter(Instant.now())) {
                return ResponseEntity.status(429).body(Map.of("code", "RESEND_COOLDOWN_ACTIVE"));
            }
        }
        String demoOtp = issueOtpChallenge(flowId, purpose);
        Map<String, Object> res = new LinkedHashMap<>();
        res.put("flowId", flowId);
        res.put("resent", true);
        if ("mock".equalsIgnoreCase(smsMode)) {
            res.put("demoOtpHint", demoOtp);
        }
        return ResponseEntity.ok(res);
    }

    @PostMapping("/auth/logout")
    @Transactional
    public ResponseEntity<?> logout(
            @RequestHeader(value = "X-Session-Token", required = false) String token,
            @CookieValue(value = "NS_SESSION", required = false) String cookieToken
    ) {
        String effective = (cookieToken != null && !cookieToken.isBlank()) ? cookieToken : token;
        if (effective != null && !effective.isBlank()) {
            jdbc.update("UPDATE sessions SET revoked_at = CURRENT_TIMESTAMP WHERE token_hash = ?", sha256(effective));
        }
        org.springframework.http.ResponseCookie clear = org.springframework.http.ResponseCookie
                .from("NS_SESSION", "")
                .httpOnly(true)
                .secure(cookieSecure)
                .sameSite("Lax")
                .path("/")
                .maxAge(0)
                .build();
        return ResponseEntity.noContent()
                .header(org.springframework.http.HttpHeaders.SET_COOKIE, clear.toString())
                .build();
    }

    // ==================== RECOVERY ====================

    @PostMapping("/auth/recovery/start")
    @Transactional
    public ResponseEntity<?> recoveryStart(@RequestBody Map<String, String> body) {
        String identifier = normalizeDigits(body.get("identifier"));
        String mobile = normalizeDigits(body.get("mobile"));

        Optional<CitizenEntity> citOpt = citizens.findByNid(identifier)
                .or(() -> citizens.findByBrn(identifier));
        if (citOpt.isEmpty()) {
            return ResponseEntity.status(400).body(Map.of("code", "RECOVERY_VERIFICATION_FAILED"));
        }
        Optional<AccountEntity> accOpt = accounts.findByCitizenId(citOpt.get().getId());
        if (accOpt.isEmpty() || !accOpt.get().getVerifiedMobile().equals(mobile)) {
            return ResponseEntity.status(400).body(Map.of("code", "RECOVERY_VERIFICATION_FAILED"));
        }

        String flowId = "FLW-" + UUID.randomUUID().toString().substring(0, 10);
        jdbc.update(
                "INSERT INTO auth_flows (id, purpose, citizen_id, selected_mobile, state, expires_at) VALUES (?, 'RECOVERY', ?, ?, 'OTP_PENDING', ?)",
                flowId, citOpt.get().getId(), mobile, Timestamp.from(Instant.now().plusSeconds(600))
        );
        String demoOtp = issueOtpChallenge(flowId, "RECOVERY");

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("flowId", flowId);
        res.put("maskedMobile", maskMobile(mobile));
        if ("mock".equalsIgnoreCase(smsMode)) {
            res.put("demoOtpHint", demoOtp);
        }
        return ResponseEntity.ok(res);
    }

    @PostMapping("/auth/recovery/reset")
    @Transactional
    public ResponseEntity<?> recoveryReset(@RequestBody Map<String, String> body) {
        String flowId = body.getOrDefault("flowId", "");
        String otp = normalizeDigits(body.get("otp"));
        String newPwd = body.getOrDefault("newPassword", "");
        String confirmPwd = body.getOrDefault("confirmPassword", newPwd);

        if (newPwd.length() < 8 || !newPwd.equals(confirmPwd)) {
            return ResponseEntity.status(422).body(Map.of("code", "INVALID_PASSWORD"));
        }
        var flowOpt = findActiveFlow(flowId, "RECOVERY");
        if (flowOpt.isEmpty()) {
            return ResponseEntity.status(400).body(Map.of("code", "INVALID_OR_EXPIRED_FLOW"));
        }
        ResponseEntity<?> otpErr = verifyAndConsumeOtp(flowId, "RECOVERY", otp);
        if (otpErr != null) return otpErr;

        String citizenId = (String) flowOpt.get().get("citizen_id");
        AccountEntity acc = accounts.findByCitizenId(citizenId).orElseThrow();
        acc.setPasswordHash(encoder.encode(newPwd));
        accounts.save(acc);

        // Revoke all existing sessions
        jdbc.update("UPDATE sessions SET revoked_at = CURRENT_TIMESTAMP WHERE principal_id = ? AND revoked_at IS NULL", citizenId);
        jdbc.update("UPDATE auth_flows SET state = 'COMPLETED' WHERE id = ?", flowId);
        recordAudit("citizen", citizenId, "PASSWORD_RECOVERED", acc.getId(), "success",
                "পাসওয়ার্ড পুনরুদ্ধার সম্পন্ন ও পুরোনো সেশন বাতিল হয়েছে।", "Password recovered and old sessions revoked.");

        return ResponseEntity.ok(Map.of("status", "PASSWORD_RESET", "sessionsRevoked", true));
    }

    // ==================== CONSENT & BRN->NID UPGRADE ====================

    @PostMapping("/me/consents")
    @Transactional
    public ResponseEntity<?> saveConsents(
            @RequestHeader(value = "X-Citizen-Id", required = false) String citizenId,
            @RequestBody Map<String, Object> body
    ) {
        if (citizenId == null || citizenId.isBlank()) {
            return ResponseEntity.status(401).body(Map.of("code", "UNAUTHENTICATED"));
        }
        Optional<AccountEntity> accOpt = accounts.findByCitizenId(citizenId);
        if (accOpt.isEmpty()) {
            return ResponseEntity.status(401).body(Map.of("code", "INVALID_SESSION"));
        }
        AccountEntity acc = accOpt.get();
        boolean requiredGranted = Boolean.TRUE.equals(body.get("requiredGranted"));
        boolean optionalAiGranted = Boolean.TRUE.equals(body.get("optionalAiGranted"));
        if (!requiredGranted) {
            return ResponseEntity.status(422).body(Map.of("code", "REQUIRED_CONSENT_MISSING"));
        }

        jdbc.update(
                "INSERT INTO consents (id, account_id, policy_version, scope, granted) VALUES (?, ?, 'v1.0', 'CORE_COMPARISON', true)",
                "CON-" + UUID.randomUUID().toString().substring(0, 8), acc.getId()
        );
        jdbc.update(
                "INSERT INTO consents (id, account_id, policy_version, scope, granted) VALUES (?, ?, 'v1.0', 'SETU_AI_DRAFT', ?)",
                "CON-" + UUID.randomUUID().toString().substring(0, 8), acc.getId(), optionalAiGranted
        );
        acc.setConsentAccepted(true);
        accounts.save(acc);

        return ResponseEntity.ok(Map.of("consentAccepted", true, "policyVersion", "v1.0"));
    }

    @PostMapping("/me/identity/upgrade/verify")
    @Transactional
    public ResponseEntity<?> upgradeBrnToNid(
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
        String newNid = normalizeDigits(body.get("nid"));
        if (newNid.length() < 10) {
            return ResponseEntity.status(422).body(Map.of("code", "INVALID_NID"));
        }
        if (citizens.findByNid(newNid).isPresent()) {
            return ResponseEntity.status(409).body(Map.of("code", "NID_ALREADY_ASSIGNED"));
        }
        CitizenEntity citizen = citizens.findById(citizenId).orElseThrow();
        citizen.setNid(newNid);
        citizens.save(citizen);

        recordAudit("citizen", citizenId, "BRN_TO_NID_UPGRADE", citizenId, "success",
                "একই অ্যাকাউন্টে NID যুক্ত হয়েছে।", "NID attached to existing citizen account.");

        return ResponseEntity.ok(Map.of(
                "citizenId", citizenId,
                "accountId", accOpt.get().getId(),
                "upgraded", true
        ));
    }

    // ==================== STAFF LOGIN ====================

    @PostMapping("/staff/auth/login")
    public ResponseEntity<?> staffLogin(@RequestBody Map<String, String> body) {
        String staffId = body.getOrDefault("staffId", "").trim();
        String password = body.getOrDefault("password", "");
        String expectedRole = body.getOrDefault("role", "");

        Optional<StaffAccountEntity> opt = staff.findByStaffId(staffId);
        if (opt.isEmpty() || !encoder.matches(password, opt.get().getPasswordHash())) {
            return ResponseEntity.status(401).body(Map.of("code", "INVALID_CREDENTIALS"));
        }
        StaffAccountEntity s = opt.get();
        if (!expectedRole.isEmpty() && !expectedRole.equals(s.getRole())) {
            return ResponseEntity.status(403).body(Map.of("code", "ROLE_DENIED"));
        }
        return ResponseEntity.ok(Map.of(
                "role", s.getRole(),
                "userId", s.getId(),
                "staffId", s.getStaffId(),
                "nameBn", s.getNameBn(),
                "nameEn", s.getNameEn()
        ));
    }

    // ==================== HELPERS ====================

    private List<String> findEligiblePhones(CitizenEntity citizen, boolean brnOnly) {
        if (!brnOnly) {
            return jdbc.queryForList(
                    "SELECT mobile FROM phone_links WHERE citizen_id = ? AND active = TRUE",
                    String.class, citizen.getId()
            );
        }
        // BRN-only: resolve father/mother via evidence-based parent_refs only
        return jdbc.queryForList(
                "SELECT pl.mobile FROM parent_refs pr JOIN phone_links pl ON pl.citizen_id = pr.parent_id " +
                        "WHERE pr.child_id = ? AND pr.parent_id IS NOT NULL AND pl.active = TRUE",
                String.class, citizen.getId()
        );
    }

    private Optional<Map<String, Object>> findActiveFlow(String flowId, String purpose) {
        List<Map<String, Object>> rows = jdbc.queryForList(
                "SELECT * FROM auth_flows WHERE id = ? AND purpose = ? AND state <> 'COMPLETED' AND expires_at > CURRENT_TIMESTAMP",
                flowId, purpose
        );
        return rows.isEmpty() ? Optional.empty() : Optional.of(rows.get(0));
    }

    private String issueOtpChallenge(String flowId, String purpose) {
        // Invalidate previous unconsumed challenges for this flow
        jdbc.update("UPDATE otp_challenges SET consumed_at = CURRENT_TIMESTAMP WHERE flow_id = ? AND consumed_at IS NULL", flowId);
        String code = "mock".equalsIgnoreCase(smsMode) ? "123456" : String.format("%06d", new Random().nextInt(1_000_000));
        jdbc.update(
                "INSERT INTO otp_challenges (id, flow_id, purpose, code_hash, expires_at, resend_after) VALUES (?, ?, ?, ?, ?, ?)",
                "OTP-" + UUID.randomUUID().toString().substring(0, 8),
                flowId, purpose, hmacOtp(flowId, purpose, code),
                Timestamp.from(Instant.now().plusSeconds(300)),
                Timestamp.from(Instant.now().plusSeconds(60))
        );
        return code;
    }

    private ResponseEntity<?> verifyAndConsumeOtp(String flowId, String purpose, String otp) {
        List<Map<String, Object>> rows = jdbc.queryForList(
                "SELECT * FROM otp_challenges WHERE flow_id = ? AND purpose = ? ORDER BY created_at DESC LIMIT 1",
                flowId, purpose
        );
        if (rows.isEmpty()) {
            return ResponseEntity.status(400).body(Map.of("code", "OTP_NOT_FOUND"));
        }
        Map<String, Object> ch = rows.get(0);
        String id = (String) ch.get("id");
        if (ch.get("consumed_at") != null) {
            return ResponseEntity.status(409).body(Map.of("code", "OTP_ALREADY_USED"));
        }
        Instant expiresAt = toInstant(ch.get("expires_at"));
        if (expiresAt != null && expiresAt.isBefore(Instant.now())) {
            return ResponseEntity.status(410).body(Map.of("code", "OTP_EXPIRED"));
        }
        int attempts = ((Number) ch.get("attempts")).intValue();
        int maxAttempts = ((Number) ch.get("max_attempts")).intValue();
        if (attempts >= maxAttempts) {
            return ResponseEntity.status(429).body(Map.of("code", "OTP_MAX_ATTEMPTS"));
        }
        String expectedMac = (String) ch.get("code_hash");
        String actualMac = hmacOtp(flowId, purpose, otp);
        if (!MessageDigest.isEqual(
                expectedMac.getBytes(StandardCharsets.UTF_8),
                actualMac.getBytes(StandardCharsets.UTF_8))) {
            jdbc.update("UPDATE otp_challenges SET attempts = attempts + 1 WHERE id = ?", id);
            return ResponseEntity.status(401).body(Map.of("code", "INVALID_OTP"));
        }
        jdbc.update("UPDATE otp_challenges SET consumed_at = CURRENT_TIMESTAMP WHERE id = ?", id);
        return null;
    }

    private void recordAudit(String role, String actorId, String action, String ref, String outcome, String bn, String en) {
        AuditEventEntity aud = new AuditEventEntity();
        aud.setId("AUD-" + UUID.randomUUID().toString().substring(0, 8));
        aud.setActorRole(role);
        aud.setActorId(actorId);
        aud.setAction(action);
        aud.setResourceRef(ref);
        aud.setOutcome(outcome);
        aud.setSummaryBn(bn);
        aud.setSummaryEn(en);
        audits.save(aud);
    }

    private String maskMobile(String m) {
        if (m == null || m.length() < 4) return "01*******00";
        return m.substring(0, 2) + "*******" + m.substring(m.length() - 2);
    }

    private Instant toInstant(Object val) {
        if (val == null) return null;
        if (val instanceof Timestamp ts) return ts.toInstant();
        if (val instanceof java.time.OffsetDateTime odt) return odt.toInstant();
        if (val instanceof Instant inst) return inst;
        return Instant.parse(val.toString());
    }

    private String hmacOtp(String flowId, String purpose, String code) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(otpMacSecret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
            byte[] bytes = mac.doFinal((flowId + ":" + purpose + ":" + code).getBytes(StandardCharsets.UTF_8));
            StringBuilder sb = new StringBuilder();
            for (byte b : bytes) sb.append(String.format("%02x", b));
            return sb.toString();
        } catch (Exception e) {
            throw new IllegalStateException(e);
        }
    }

    private String sha256(String input) {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            byte[] bytes = md.digest(input.getBytes(StandardCharsets.UTF_8));
            StringBuilder sb = new StringBuilder();
            for (byte b : bytes) sb.append(String.format("%02x", b));
            return sb.toString();
        } catch (Exception e) {
            throw new IllegalStateException(e);
        }
    }
}
