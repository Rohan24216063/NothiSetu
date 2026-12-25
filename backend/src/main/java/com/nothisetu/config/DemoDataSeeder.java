package com.nothisetu.config;

import com.nothisetu.domain.*;
import com.nothisetu.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.core.annotation.Order;
import org.springframework.core.env.Environment;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.Arrays;

/**
 * Separates staff account seeding, canonical citizen demo account seeding,
 * and H2 test fixtures. Never creates CIT-2026-* citizens in the canonical database.
 */
@Component
@Profile({"canonical", "test"})
@Order(20)
public class DemoDataSeeder implements CommandLineRunner {

    private final Environment env;
    private final CitizenRepository citizens;
    private final AccountRepository accounts;
    private final StaffAccountRepository staff;
    private final DocumentRepository documents;
    private final DocumentVersionRepository docVersions;
    private final CaseRepository cases;
    private final AuditEventRepository audits;
    private final PasswordEncoder encoder;

    public DemoDataSeeder(
            Environment env,
            CitizenRepository citizens,
            AccountRepository accounts,
            StaffAccountRepository staff,
            DocumentRepository documents,
            DocumentVersionRepository docVersions,
            CaseRepository cases,
            AuditEventRepository audits,
            PasswordEncoder encoder
    ) {
        this.env = env;
        this.citizens = citizens;
        this.accounts = accounts;
        this.staff = staff;
        this.documents = documents;
        this.docVersions = docVersions;
        this.cases = cases;
        this.audits = audits;
        this.encoder = encoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        seedStaffAccounts();

        boolean isTest = Arrays.asList(env.getActiveProfiles()).contains("test");
        if (isTest) {
            seedTestFixtures();
        } else {
            seedCanonicalDemoAccounts();
        }
    }

    private void seedStaffAccounts() {
        if (staff.findByStaffId("OFF-101").isEmpty()) {
            StaffAccountEntity off1 = new StaffAccountEntity();
            off1.setId("stf-off-01");
            off1.setStaffId("OFF-101");
            off1.setNameBn("তানভীর আহমেদ");
            off1.setNameEn("Tanvir Ahmed");
            off1.setRole("officer");
            off1.setDepartmentBn("নাগরিক নথি যাচাই শাখা — ঢাকা উত্তর");
            off1.setDepartmentEn("Citizen Record Verification Desk — Dhaka North");
            off1.setPasswordHash(encoder.encode("Officer@123"));
            staff.save(off1);
        }
        if (staff.findByStaffId("OFF-102").isEmpty()) {
            StaffAccountEntity off2 = new StaffAccountEntity();
            off2.setId("stf-off-02");
            off2.setStaffId("OFF-102");
            off2.setNameBn("নুসরাত জাহান");
            off2.setNameEn("Nusrat Jahan");
            off2.setRole("officer");
            off2.setDepartmentBn("শিক্ষা ও পাসপোর্ট সমন্বয় শাখা");
            off2.setDepartmentEn("Education & Passport Coordination Desk");
            off2.setPasswordHash(encoder.encode("Officer@123"));
            staff.save(off2);
        }
        if (staff.findByStaffId("ADM-001").isEmpty()) {
            StaffAccountEntity adm1 = new StaffAccountEntity();
            adm1.setId("stf-adm-01");
            adm1.setStaffId("ADM-001");
            adm1.setNameBn("সিস্টেম অ্যাডমিনিস্ট্রেটর");
            adm1.setNameEn("System Administrator");
            adm1.setRole("admin");
            adm1.setDepartmentBn("নথিসেতু ডেমো গভর্ন্যান্স ইউনিট");
            adm1.setDepartmentEn("NothiSetu Demo Governance Unit");
            adm1.setPasswordHash(encoder.encode("Admin@123"));
            staff.save(adm1);
        }
    }

    private void seedCanonicalDemoAccounts() {
        // Seed demo citizen account for actual canonical citizen cz-0001 only (never all 5000)
        if (citizens.existsById("cz-0001") && accounts.findByCitizenId("cz-0001").isEmpty()) {
            AccountEntity acc = new AccountEntity();
            acc.setId("acc-cz-0001");
            acc.setCitizenId("cz-0001");
            acc.setPasswordHash(encoder.encode("Password@123"));
            acc.setVerifiedMobile("01710000000");
            acc.setConsentAccepted(true);
            accounts.save(acc);
        }
    }

    private void seedTestFixtures() {
        if (citizens.count() > 0) return;

        CitizenEntity rahima = new CitizenEntity();
        rahima.setId("CIT-2026-0001");
        rahima.setBrn("19961234567890001");
        rahima.setNid("1996100200301");
        rahima.setNameBn("রহিমা আক্তার");
        rahima.setNameEn("Rahima Akter");
        rahima.setDob(LocalDate.of(1996, 4, 14));
        citizens.save(rahima);

        CitizenEntity karim = new CitizenEntity();
        karim.setId("CIT-2026-0002");
        karim.setBrn("20091234567890002");
        karim.setNameBn("করিম মিয়া");
        karim.setNameEn("Karim Mia");
        karim.setDob(LocalDate.of(2009, 8, 22));
        citizens.save(karim);

        String citHash = encoder.encode("Password@123");
        AccountEntity acc1 = new AccountEntity();
        acc1.setId("acc-cit-001");
        acc1.setCitizenId(rahima.getId());
        acc1.setPasswordHash(citHash);
        acc1.setVerifiedMobile("01711000011");
        acc1.setConsentAccepted(true);
        accounts.save(acc1);

        AccountEntity acc2 = new AccountEntity();
        acc2.setId("acc-cit-002");
        acc2.setCitizenId(karim.getId());
        acc2.setPasswordHash(citHash);
        acc2.setVerifiedMobile("01711000011");
        acc2.setConsentAccepted(false);
        accounts.save(acc2);

        DocumentEntity nidDoc = new DocumentEntity();
        nidDoc.setId("DOC-NID-001");
        nidDoc.setCitizenId(rahima.getId());
        nidDoc.setDocType("nid");
        nidDoc.setMaskedNumber("1996****0301");
        nidDoc.setIssuer("নির্বাচন কমিশন রেজিস্ট্রি (ডেমো)");
        nidDoc.setIssueDate("2016-06-18");
        nidDoc.setCurrentVersion(1);
        nidDoc.setStatus("spelling");
        nidDoc.setFieldsJson("{\"নাম (ইংরেজি)\":\"Rahima Akter\",\"পিতার নাম\":\"Mohammad Abdul Korim\"}");
        documents.save(nidDoc);

        DocumentVersionEntity v1 = new DocumentVersionEntity();
        v1.setId("DV-NID-001-1");
        v1.setDocumentId(nidDoc.getId());
        v1.setVersion(1);
        v1.setFieldsJson(nidDoc.getFieldsJson());
        v1.setUpdatedBy("Test Fixture");
        docVersions.save(v1);

        CaseEntity c1 = new CaseEntity();
        c1.setId("CASE-2026-1001");
        c1.setCitizenId(rahima.getId());
        c1.setServiceId("nid");
        c1.setTargetDocumentId(nidDoc.getId());
        c1.setTargetDocType("nid");
        c1.setTargetField("পিতার নাম");
        c1.setCurrentRawValue("Mohammad Abdul Korim");
        c1.setProposedValue("Md. Abdul Karim");
        c1.setReason("Test case");
        c1.setStatus("UNDER_REVIEW");
        c1.setAssignedOfficerId("stf-off-01");
        cases.save(c1);

        AuditEventEntity aud = new AuditEventEntity();
        aud.setId("AUD-001");
        aud.setActorRole("admin");
        aud.setActorId("ADM-001");
        aud.setAction("CASE_ASSIGNED");
        aud.setResourceRef("CASE-2026-1001");
        aud.setOutcome("success");
        aud.setSummaryBn("CASE-2026-1001 কর্মকর্তা OFF-101-কে অর্পণ করা হয়েছে।");
        aud.setSummaryEn("Assigned CASE-2026-1001 to officer OFF-101.");
        audits.save(aud);
    }
}
