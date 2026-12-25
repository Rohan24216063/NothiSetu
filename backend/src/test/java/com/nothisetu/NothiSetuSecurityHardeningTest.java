package com.nothisetu;

import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.transaction.annotation.Transactional;

import static org.hamcrest.Matchers.containsString;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
class NothiSetuSecurityHardeningTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private JdbcTemplate jdbc;

    @Autowired
    private PasswordEncoder encoder;

    @Autowired
    private ObjectMapper mapper;

    @Test
    void httpOnlyCookieSessionAuthRevocationAndSecurityHeaders() throws Exception {
        // Seed isolated citizen & active account with real BCrypt password
        jdbc.update("INSERT INTO citizens (id, brn, name_bn, name_en, dob, nid) VALUES ('CIT-SEC-1', '19951234567890088', 'নিরাপত্তা টেস্ট', 'Security Test', '1995-05-05', '1995999900088') ON CONFLICT DO NOTHING");
        jdbc.update("INSERT INTO accounts (id, citizen_id, password_hash, verified_mobile, status, consent_accepted) VALUES ('ACC-SEC-1', 'CIT-SEC-1', ?, '01788889999', 'active', true) ON CONFLICT DO NOTHING", encoder.encode("Secure@123"));

        // 1. Security headers present on public health endpoint
        mockMvc.perform(get("/api/v1/public/health"))
                .andExpect(status().isOk())
                .andExpect(header().string("X-Content-Type-Options", "nosniff"))
                .andExpect(header().string("X-Frame-Options", "DENY"))
                .andExpect(header().string("Referrer-Policy", "strict-origin-when-cross-origin"));

        // 2. Login -> verify phone -> verify OTP -> receive HttpOnly SameSite=Lax NS_SESSION cookie
        MvcResult start = mockMvc.perform(post("/api/v1/auth/login/start")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"identifier\":\"1995999900088\",\"password\":\"Secure@123\"}"))
                .andExpect(status().isOk())
                .andReturn();
        String flowId = mapper.readTree(start.getResponse().getContentAsString()).get("flowId").asText();

        mockMvc.perform(post("/api/v1/auth/login/phone")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"flowId\":\"" + flowId + "\",\"middleSeven\":\"7888899\"}"))
                .andExpect(status().isOk());

        MvcResult verified = mockMvc.perform(post("/api/v1/auth/login/verify")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"flowId\":\"" + flowId + "\",\"otp\":\"123456\"}"))
                .andExpect(status().isOk())
                .andExpect(header().string(HttpHeaders.SET_COOKIE, containsString("NS_SESSION=")))
                .andExpect(header().string(HttpHeaders.SET_COOKIE, containsString("HttpOnly")))
                .andExpect(header().string(HttpHeaders.SET_COOKIE, containsString("SameSite=Lax")))
                .andReturn();

        String sessionToken = mapper.readTree(verified.getResponse().getContentAsString()).get("sessionToken").asText();
        Cookie sessionCookie = new Cookie("NS_SESSION", sessionToken);

        // 3. Access protected endpoint using ONLY HttpOnly cookie (no X-Citizen-Id header)
        mockMvc.perform(get("/api/v1/me/documents").cookie(sessionCookie))
                .andExpect(status().isOk());

        // 4. Logout revokes session in DB and clears cookie (Max-Age=0)
        mockMvc.perform(post("/api/v1/auth/logout").cookie(sessionCookie))
                .andExpect(status().isNoContent())
                .andExpect(header().string(HttpHeaders.SET_COOKIE, containsString("Max-Age=0")));

        // 5. Replaying revoked cookie must be rejected (401)
        mockMvc.perform(get("/api/v1/me/documents").cookie(sessionCookie))
                .andExpect(status().isUnauthorized());
    }
}
