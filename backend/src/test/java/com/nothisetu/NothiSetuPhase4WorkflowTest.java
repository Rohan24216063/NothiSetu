package com.nothisetu;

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

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
class NothiSetuPhase4WorkflowTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private JdbcTemplate jdbc;

    @Autowired
    private ObjectMapper mapper;

    @Test
    void endToEndSetuActionDraftEvidenceCycleReferralAndApproval() throws Exception {
        // Seed isolated citizen, account (consent accepted), and target document
        jdbc.update("INSERT INTO citizens (id, brn, name_bn, name_en, dob, nid) VALUES ('CIT-P4-1', '19961234567890044', 'রাফি ইসলাম', 'Rafi Islam', '1996-04-24', '1996999900044') ON CONFLICT DO NOTHING");
        jdbc.update("INSERT INTO accounts (id, citizen_id, password_hash, verified_mobile, status, consent_accepted) VALUES ('ACC-P4-1', 'CIT-P4-1', '$2a$10$dummyhashdummyhashdummyhashdummyhashdummyhashdummyha', '01744445555', 'active', true) ON CONFLICT DO NOTHING");
        jdbc.update("INSERT INTO documents (id, citizen_id, doc_type, masked_number, issuer, issue_date, current_version, status, fields_json) VALUES ('DOC-P4-NID', 'CIT-P4-1', 'nid', '1996****0044', 'Election Commission', '2016-05-01', 1, 'review_required', '{\"fatherName\":\"মো. কামরুল ইসলাম\"}') ON CONFLICT DO NOTHING");

        // 1. Setu Action creates persistent DRAFT (never auto-submitted)
        MvcResult draftRes = mockMvc.perform(post("/api/v1/me/assistant/drafts")
                        .header("X-Citizen-Id", "CIT-P4-1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"targetDocumentId\":\"DOC-P4-NID\",\"targetField\":\"পিতার নাম\",\"currentRawValue\":\"মো. কামরুল ইসলাম\",\"proposedValue\":\"মোহাম্মদ কামরুল ইসলাম\",\"reason\":\"জন্ম নিবন্ধন অনুযায়ী মিলকরণ\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("DRAFT"))
                .andExpect(jsonPath("$.autoSubmitted").value(false))
                .andExpect(jsonPath("$.requiresExplicitCitizenConfirmation").value(true))
                .andReturn();

        String caseId = mapper.readTree(draftRes.getResponse().getContentAsString()).get("caseId").asText();

        // 2. Citizen explicitly submits the draft
        mockMvc.perform(post("/api/v1/me/cases/" + caseId + "/submit")
                        .header("X-Citizen-Id", "CIT-P4-1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("SUBMITTED"));

        // 3. Assigned officer (stf-off-01) requests additional evidence
        mockMvc.perform(post("/api/v1/officer/cases/" + caseId + "/evidence-requests")
                        .header("X-Officer-Id", "stf-off-01")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"message\":\"জন্ম নিবন্ধনের স্পষ্ট কপি সংযুক্ত করুন।\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("EVIDENCE_REQUESTED"));

        // 4. Citizen replies with evidence -> returns to UNDER_REVIEW
        mockMvc.perform(post("/api/v1/me/cases/" + caseId + "/evidence-replies")
                        .header("X-Citizen-Id", "CIT-P4-1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"note\":\"সংযুক্ত করা হয়েছে।\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("UNDER_REVIEW"));

        // 5. Officer stf-off-01 refers case to stf-off-02 with mandatory reason
        mockMvc.perform(post("/api/v1/officer/cases/" + caseId + "/refer")
                        .header("X-Officer-Id", "stf-off-01")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"destinationOfficerId\":\"stf-off-02\",\"reason\":\"সিনিয়র যাচাইয়ের জন্য রেফার\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.assignedOfficerId").value("stf-off-02"));

        // 6. Referred officer stf-off-02 approves case -> atomic document revision
        mockMvc.perform(post("/api/v1/officer/cases/" + caseId + "/approve")
                        .header("X-Officer-Id", "stf-off-02")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"reason\":\"প্রমাণ যাচাই সম্পন্ন।\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.case.status").value("APPROVED"))
                .andExpect(jsonPath("$.documentVersion").value(2));

        // 7. Admin MCP status reflects allowlisted tools, no direct mutation, and recorded logs/outbox
        mockMvc.perform(get("/api/v1/admin/mcp/status"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("ACTIVE_ALLOWLISTED"))
                .andExpect(jsonPath("$.directDocumentMutationAllowed").value(false));
    }
}
