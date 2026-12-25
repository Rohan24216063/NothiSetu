package com.nothisetu;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.transaction.annotation.Transactional;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
class NothiSetuAuthFlowTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private JdbcTemplate jdbc;

    @Autowired
    private ObjectMapper mapper;

    @Test
    void fullNidRegistrationAndDuplicatePrevention() throws Exception {
        // Seed an unregistered NID citizen with 2 active phones
        jdbc.update("INSERT INTO citizens (id, brn, name_bn, name_en, dob, nid) VALUES ('CIT-REG-1', '19981234567890099', 'টেস্ট নাগরিক', 'Test Citizen', '1998-01-01', '1998999900001')");
        jdbc.update("INSERT INTO phone_links (id, citizen_id, mobile, active, source_ref) VALUES ('PH-REG-1', 'CIT-REG-1', '01722223333', true, 'NID-ACTIVE')");
        jdbc.update("INSERT INTO phone_links (id, citizen_id, mobile, active, source_ref) VALUES ('PH-REG-2', 'CIT-REG-1', '01822224444', true, 'NID-ACTIVE')");

        // BRN bypass must be blocked when NID exists
        mockMvc.perform(post("/api/v1/auth/register/start")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"identifierType\":\"brn\",\"identifier\":\"19981234567890099\",\"password\":\"Strong@123\",\"confirmPassword\":\"Strong@123\"}"))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("NID_EXISTS_USE_NID"));

        // Start NID registration
        MvcResult startRes = mockMvc.perform(post("/api/v1/auth/register/start")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"identifierType\":\"nid\",\"identifier\":\"1998999900001\",\"password\":\"Strong@123\",\"confirmPassword\":\"Strong@123\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nextStep").value("phone"))
                .andReturn();

        String flowId = mapper.readTree(startRes.getResponse().getContentAsString()).get("flowId").asText();

        // Ineligible phone rejected
        mockMvc.perform(post("/api/v1/auth/register/phone")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"flowId\":\"" + flowId + "\",\"mobile\":\"01999999999\"}"))
                .andExpect(status().isUnprocessableEntity());

        // Select second active phone
        mockMvc.perform(post("/api/v1/auth/register/phone")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"flowId\":\"" + flowId + "\",\"mobile\":\"01822224444\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nextStep").value("otp"));

        // Verify OTP & create account
        mockMvc.perform(post("/api/v1/auth/register/verify")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"flowId\":\"" + flowId + "\",\"otp\":\"123456\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.citizenId").value("CIT-REG-1"));

        // Duplicate registration blocked (409)
        mockMvc.perform(post("/api/v1/auth/register/start")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"identifierType\":\"nid\",\"identifier\":\"1998999900001\",\"password\":\"Strong@123\",\"confirmPassword\":\"Strong@123\"}"))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("ACCOUNT_ALREADY_EXISTS"));
    }

    @Test
    void brnOnlyRegistrationUsingMotherPhoneAndBrnToNidUpgrade() throws Exception {
        // Seed mother with NID + active phone, and BRN-only child with parent_ref
        jdbc.update("INSERT INTO citizens (id, brn, name_bn, name_en, dob, nid) VALUES ('CIT-MOM-1', '19751234567890001', 'মা', 'Mother', '1975-03-03', '1975100000001')");
        jdbc.update("INSERT INTO phone_links (id, citizen_id, mobile, active, source_ref) VALUES ('PH-MOM-1', 'CIT-MOM-1', '01933334444', true, 'NID-ACTIVE')");
        jdbc.update("INSERT INTO citizens (id, brn, name_bn, name_en, dob, nid) VALUES ('CIT-KID-1', '20101234567890001', 'সন্তান', 'Child', '2010-05-05', NULL)");
        jdbc.update("INSERT INTO parent_refs (id, child_id, parent_id, relation, raw_reference, resolution_status) VALUES ('PR-KID-M', 'CIT-KID-1', 'CIT-MOM-1', 'mother', 'BRN-REF', 'verified')");

        MvcResult startRes = mockMvc.perform(post("/api/v1/auth/register/start")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"identifierType\":\"brn\",\"identifier\":\"20101234567890001\",\"password\":\"Child@123\",\"confirmPassword\":\"Child@123\"}"))
                .andExpect(status().isOk())
                .andReturn();
        String flowId = mapper.readTree(startRes.getResponse().getContentAsString()).get("flowId").asText();

        mockMvc.perform(post("/api/v1/auth/register/phone")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"flowId\":\"" + flowId + "\",\"mobile\":\"01933334444\"}"))
                .andExpect(status().isOk());

        mockMvc.perform(post("/api/v1/auth/register/verify")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"flowId\":\"" + flowId + "\",\"otp\":\"123456\"}"))
                .andExpect(status().isCreated());

        // Upgrade BRN-only citizen to NID preserving same citizenId & accountId
        mockMvc.perform(post("/api/v1/me/identity/upgrade/verify")
                        .header("X-Citizen-Id", "CIT-KID-1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"nid\":\"2010999900001\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.upgraded").value(true))
                .andExpect(jsonPath("$.citizenId").value("CIT-KID-1"));
    }

    @Test
    void sharedMobileLoginMiddleSevenOtpConsentRecoveryAndLogout() throws Exception {
        // 1. Shared mobile -> ambiguous identify
        MvcResult loginStart = mockMvc.perform(post("/api/v1/auth/login/start")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"identifierType\":\"mobile\",\"identifier\":\"01711000011\",\"password\":\"Password@123\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nextStep").value("identify"))
                .andReturn();
        String flowId = mapper.readTree(loginStart.getResponse().getContentAsString()).get("flowId").asText();

        // 2. Identify CIT-2026-0002 by BRN
        mockMvc.perform(post("/api/v1/auth/login/identify")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"flowId\":\"" + flowId + "\",\"identifier\":\"20091234567890002\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nextStep").value("verify-phone"));

        // 3. Wrong middle seven rejected (401)
        mockMvc.perform(post("/api/v1/auth/login/phone")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"flowId\":\"" + flowId + "\",\"middleSeven\":\"0000000\"}"))
                .andExpect(status().isUnauthorized());

        // 4. Correct middle seven -> OTP
        mockMvc.perform(post("/api/v1/auth/login/phone")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"flowId\":\"" + flowId + "\",\"middleSeven\":\"7110000\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nextStep").value("otp"));

        // 5. Wrong OTP rejected (401)
        mockMvc.perform(post("/api/v1/auth/login/verify")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"flowId\":\"" + flowId + "\",\"otp\":\"999999\"}"))
                .andExpect(status().isUnauthorized());

        // 6. Correct OTP -> session + consentRequired=true
        MvcResult verifyRes = mockMvc.perform(post("/api/v1/auth/login/verify")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"flowId\":\"" + flowId + "\",\"otp\":\"123456\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.consentRequired").value(true))
                .andReturn();
        JsonNode sessionNode = mapper.readTree(verifyRes.getResponse().getContentAsString());
        String token = sessionNode.get("sessionToken").asText();

        // 7. Consent acceptance
        mockMvc.perform(post("/api/v1/me/consents")
                        .header("X-Citizen-Id", "CIT-2026-0002")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"requiredGranted\":true,\"optionalAiGranted\":false}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.consentAccepted").value(true));

        // 8. Logout (204)
        mockMvc.perform(post("/api/v1/auth/logout").header("X-Session-Token", token))
                .andExpect(status().isNoContent());

        // 9. Password recovery
        MvcResult recStart = mockMvc.perform(post("/api/v1/auth/recovery/start")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"identifier\":\"20091234567890002\",\"mobile\":\"01711000011\"}"))
                .andExpect(status().isOk())
                .andReturn();
        String recFlow = mapper.readTree(recStart.getResponse().getContentAsString()).get("flowId").asText();

        mockMvc.perform(post("/api/v1/auth/recovery/reset")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"flowId\":\"" + recFlow + "\",\"otp\":\"123456\",\"newPassword\":\"Recovered@123\",\"confirmPassword\":\"Recovered@123\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("PASSWORD_RESET"));
    }
}
