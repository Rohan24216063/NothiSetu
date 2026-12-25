package com.nothisetu;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
class NothiSetuApiIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Test
    void publicHealthReportsActualDbCountAndDrivingLicenceIs404() throws Exception {
        mockMvc.perform(get("/api/v1/public/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("UP"))
                .andExpect(jsonPath("$.database").value("CONNECTED"))
                .andExpect(jsonPath("$.expectedDatasetSize").value(5000))
                .andExpect(jsonPath("$.actualCitizenCount").value(2))
                .andExpect(jsonPath("$.datasetReady").value(false));

        mockMvc.perform(get("/api/v1/public/services/driving-licence"))
                .andExpect(status().isNotFound());
    }

    @Test
    void adminDashboardReportsActualDbCountsNotHardcoded() throws Exception {
        mockMvc.perform(get("/api/v1/admin/dashboard"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.expectedDatasetSize").value(5000))
                .andExpect(jsonPath("$.actualCitizensCount").value(2))
                .andExpect(jsonPath("$.datasetReady").value(false));
    }

    @Test
    void unauthenticatedAndInvalidSessionRequestsReturn401() throws Exception {
        mockMvc.perform(get("/api/v1/me/documents"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("UNAUTHENTICATED"));

        mockMvc.perform(get("/api/v1/me/documents").header("X-Citizen-Id", "FAKE-CITIZEN"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("INVALID_SESSION"));

        mockMvc.perform(get("/api/v1/officer/cases"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void adminCannotAccessOfficerCasesReturns403AndCrossCitizenIdorBlocked() throws Exception {
        mockMvc.perform(get("/api/v1/officer/cases").header("X-Officer-Id", "stf-adm-01"))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("FORBIDDEN"));

        // CIT-2026-0002 attempting to access CIT-2026-0001's DOC-NID-001
        mockMvc.perform(get("/api/v1/me/documents/DOC-NID-001").header("X-Citizen-Id", "CIT-2026-0002"))
                .andExpect(status().isNotFound());
    }

    @Test
    void familyEndpointEnforcesNoPrivateDocumentAccess() throws Exception {
        mockMvc.perform(get("/api/v1/me/family").header("X-Citizen-Id", "CIT-2026-0001"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.citizenId").value("CIT-2026-0001"))
                .andExpect(jsonPath("$.privateDocumentAccess").value(false));
    }

    @Test
    void sharedMobileReturnsAmbiguousIdentifyStepAndWrongPasswordReturns401() throws Exception {
        mockMvc.perform(post("/api/v1/auth/login/start")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"identifierType\":\"mobile\",\"identifier\":\"০১৭১১০০০০১১\",\"password\":\"Password@123\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nextStep").value("identify"))
                .andExpect(jsonPath("$.ambiguous").value(true));

        mockMvc.perform(post("/api/v1/auth/login/start")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"identifierType\":\"nid\",\"identifier\":\"1996100200301\",\"password\":\"WrongPassword\"}"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void officerApprovalAtomicallyRevisesDocumentAndRequiresReason() throws Exception {
        mockMvc.perform(post("/api/v1/officer/cases/CASE-2026-1001/approve")
                        .header("X-Officer-Id", "stf-off-01")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"reason\":\"\"}"))
                .andExpect(status().isUnprocessableEntity());

        mockMvc.perform(post("/api/v1/officer/cases/CASE-2026-1001/approve")
                        .header("X-Officer-Id", "stf-off-01")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"reason\":\"Verified against BRN and SSC\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.documentVersion").value(2))
                .andExpect(jsonPath("$.case.status").value("APPROVED"));

        mockMvc.perform(post("/api/v1/officer/cases/CASE-2026-1001/approve")
                        .header("X-Officer-Id", "stf-off-01")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"reason\":\"Retry\"}"))
                .andExpect(status().isConflict());
    }
}
