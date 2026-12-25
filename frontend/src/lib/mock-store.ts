import type {
  AuditLogEntry,
  CaseApplication,
  CitizenAccount,
  CitizenDocument,
  DocumentType,
  FamilyMember,
  KnowledgeSource,
  MismatchRecord,
  NotificationItem,
  ServiceDetailInfo,
  StaffAccount,
} from "./types";

const BENGALI_DIGITS = "০১২৩৪৫৬৭৮৯";

let idCounter = 3000;
export function nextDemoId(prefix: string): string {
  idCounter += 1;
  return `${prefix}-${idCounter}`;
}

export function nextOtpExpiry(): number {
  return new Date().getTime() + 180_000;
}

export function normalizeDigits(input: string): string {
  return input
    .trim()
    .replace(/[০-৯]/g, (d) => String(BENGALI_DIGITS.indexOf(d)))
    .replace(/\s+/g, "");
}

export function maskMobile(phone: string): string {
  const clean = normalizeDigits(phone);
  if (clean.length < 4) return "01*******00";
  return `${clean.slice(0, 2)}*******${clean.slice(-2)}`;
}

export function maskId(id: string): string {
  const clean = normalizeDigits(id);
  if (clean.length <= 6) return "****";
  return `${clean.slice(0, 4)}****${clean.slice(-4)}`;
}

export const SERVICE_DETAILS: Record<DocumentType, ServiceDetailInfo> = {
  birth: {
    id: "birth",
    titleBn: "জন্মনিবন্ধন (BRN)",
    titleEn: "Birth Registration (BRN)",
    purposeBn:
      "নথিসেতুতে জন্মনিবন্ধন প্রতিটি নাগরিকের মূল পরিচয়-সূত্র (identity anchor)। তবে এর সব ফিল্ড স্বয়ংক্রিয়ভাবে চূড়ান্ত সত্য নয়; অমিল থাকলে প্রমাণ ও কর্মকর্তার সিদ্ধান্তে সংশোধন হয়।",
    purposeEn:
      "Birth Registration (BRN) is the identity anchor for every citizen in NothiSetu. Its fields are not assumed absolute truth; discrepancies are resolved via evidence and officer decision.",
    applicableDocsBn: ["জন্মনিবন্ধন সনদ (BRN)", "বাবা ও মায়ের NID (প্রযোজ্য ক্ষেত্রে)"],
    applicableDocsEn: ["Birth Registration Certificate (BRN)", "Father & Mother NID (when applicable)"],
    guidanceBn: [
      "নাম, জন্মতারিখ বা পিতা-মাতার নামের বানানে অমিল থাকলে প্রমাণসহ সংশোধনের খসড়া তৈরি করুন।",
      "জন্মনিবন্ধন সংশোধনের পর NID ও শিক্ষা সনদের সঙ্গে পুনরায় তুলনা করে নিন।",
    ],
    guidanceEn: [
      "If there is a spelling or date mismatch in name or parents' names, prepare a correction draft with evidence.",
      "Re-run document comparison with NID and academic certificates after any revision.",
    ],
    requiredEvidenceBn: ["মূল জন্মনিবন্ধন কপি", "পিতা-মাতার NID কপি", "প্রযোজ্য ক্ষেত্রে শিক্ষা সনদ"],
    requiredEvidenceEn: ["Original BRN copy", "Parents' NID copies", "Academic certificate if applicable"],
    dependenciesBn: ["NID ও পাসপোর্টের নামের সাথে সামঞ্জস্য যাচাই প্রয়োজন।"],
    dependenciesEn: ["Cross-check consistency with NID and Passport names."],
    source: "NothiSetu Reviewed Demo Guide v1.2",
    updatedAt: "2026-12-20",
  },
  nid: {
    id: "nid",
    titleBn: "জাতীয় পরিচয়পত্র (NID)",
    titleEn: "National Identity Card (NID)",
    purposeBn:
      "নাগরিক পরিচিতি, সক্রিয় মোবাইল নম্বর যাচাই এবং সরকারি সেবায় প্রাথমিক পরিচয় হিসেবে ব্যবহৃত।",
    purposeEn:
      "Used for citizen identity, active mobile number verification, and primary identification across services.",
    applicableDocsBn: ["জাতীয় পরিচয়পত্র (NID)", "জন্মনিবন্ধন (BRN)", "SSC সনদ (যদি থাকে)"],
    applicableDocsEn: ["National ID (NID)", "Birth Registration (BRN)", "SSC Certificate (if available)"],
    guidanceBn: [
      "NID-এ পিতার নাম বা বানানে অমিল থাকলে জন্মনিবন্ধন ও পিতার NID প্রমাণ হিসেবে যুক্ত করুন।",
      "কর্মকর্তা অনুমোদন দিলে কেবল নির্বাচিত ফিল্ডটি নতুন সংস্করণে হালনাগাদ হবে।",
    ],
    guidanceEn: [
      "For father's name or spelling mismatches on NID, attach BRN and father's NID as supporting evidence.",
      "Upon officer approval, only the explicitly selected field is updated in a new document version.",
    ],
    requiredEvidenceBn: ["বর্তমান NID কপি", "জন্মনিবন্ধন সনদ", "পিতা-মাতার NID বা SSC সনদ"],
    requiredEvidenceEn: ["Current NID copy", "BRN certificate", "Parents' NID or SSC certificate"],
    dependenciesBn: ["পাসপোর্ট ও বিবাহ নিবন্ধনের সাথে নামের মিল থাকতে হবে।"],
    dependenciesEn: ["Must align with Passport and Marriage Registration records."],
    source: "NothiSetu Reviewed Demo Guide v1.2",
    updatedAt: "2026-12-20",
  },
  ssc: {
    id: "ssc",
    titleBn: "এসএসসি সনদ (SSC)",
    titleEn: "SSC Certificate",
    purposeBn:
      "শিক্ষাগত যোগ্যতা এবং জন্মতারিখ ও পিতা-মাতার নামের অন্যতম প্রধান সহায়ক প্রমাণ।",
    purposeEn:
      "Educational credential and key supporting evidence for date of birth and parents' names.",
    applicableDocsBn: ["SSC সনদ ও রেজিস্ট্রেশন কার্ড", "জন্মনিবন্ধন / NID"],
    applicableDocsEn: ["SSC Certificate & Registration Card", "BRN / NID"],
    guidanceBn: [
      "বানানগত ছোট অমিল (যেমন Md. বনাম Mohammad) সাধারণত বানান-অসংগতি হিসেবে চিহ্নিত হয়।",
      "বোর্ড সনদে পরিবর্তনের আগে NID ও জন্মনিবন্ধনের সামঞ্জস্য নিশ্চিত করুন।",
    ],
    guidanceEn: [
      "Minor spelling differences (e.g., Md. vs Mohammad) are classified as spelling mismatches.",
      "Ensure alignment with NID and BRN before requesting board certificate revision.",
    ],
    requiredEvidenceBn: ["SSC মূল সনদ", "রেজিস্ট্রেশন কার্ড", "NID / BRN কপি"],
    requiredEvidenceEn: ["Original SSC certificate", "Registration card", "NID / BRN copy"],
    dependenciesBn: ["HSC সনদেও একই পরিবর্তন প্রয়োজন হতে পারে।"],
    dependenciesEn: ["HSC certificate may require a corresponding update."],
    source: "NothiSetu Reviewed Demo Guide v1.1",
    updatedAt: "2026-12-18",
  },
  hsc: {
    id: "hsc",
    titleBn: "এইচএসসি সনদ (HSC)",
    titleEn: "HSC Certificate",
    purposeBn:
      "উচ্চমাধ্যমিক শিক্ষা সনদ, যা SSC এবং NID তথ্যের সাথে সামঞ্জস্যপূর্ণ থাকা জরুরি।",
    purposeEn:
      "Higher Secondary certificate that should remain consistent with SSC and NID records.",
    applicableDocsBn: ["HSC সনদ", "SSC সনদ", "NID"],
    applicableDocsEn: ["HSC Certificate", "SSC Certificate", "NID"],
    guidanceBn: [
      "SSC সনদের সাথে HSC-এর তথ্যে অমিল থাকলে আগে SSC সনদ প্রমাণ হিসেবে জমা দিন।",
    ],
    guidanceEn: [
      "If HSC differs from SSC, attach the verified SSC record as primary supporting evidence.",
    ],
    requiredEvidenceBn: ["HSC সনদ", "SSC সনদ", "NID কপি"],
    requiredEvidenceEn: ["HSC certificate", "SSC certificate", "NID copy"],
    dependenciesBn: ["SSC সনদ সংশোধন হলে HSC-তেও পৃথক আবেদন করতে হবে।"],
    dependenciesEn: ["If SSC is revised, submit a separate application for HSC."],
    source: "NothiSetu Reviewed Demo Guide v1.1",
    updatedAt: "2026-12-18",
  },
  passport: {
    id: "passport",
    titleBn: "পাসপোর্ট",
    titleEn: "Passport",
    purposeBn:
      "আন্তর্জাতিক ভ্রমণ ও পরিচয়ের নথি; NID ও জন্মনিবন্ধনের ইংরেজি বানানের সাথে হুবহু মিল থাকা আবশ্যক।",
    purposeEn:
      "International travel and identity document; English spelling must match NID and BRN accurately.",
    applicableDocsBn: ["পাসপোর্ট ডেটা পেজ", "NID", "জন্মনিবন্ধন"],
    applicableDocsEn: ["Passport data page", "NID", "Birth Registration"],
    guidanceBn: [
      "পাসপোর্টে জন্মতারিখ বা নামের বড় অমিল থাকলে NID ও জন্মনিবন্ধনসহ কর্মকর্তার পর্যালোচনার আবেদন করুন।",
    ],
    guidanceEn: [
      "For major name or date-of-birth mismatches on Passport, submit a review application with NID and BRN.",
    ],
    requiredEvidenceBn: ["পাসপোর্ট কপি", "NID কপি", "জন্মনিবন্ধন কপি"],
    requiredEvidenceEn: ["Passport copy", "NID copy", "BRN copy"],
    dependenciesBn: ["NID সংশোধনের পর পাসপোর্ট হালনাগাদ করা নিরাপদ।"],
    dependenciesEn: ["Update Passport after NID revision is finalized."],
    source: "NothiSetu Reviewed Demo Guide v1.2",
    updatedAt: "2026-12-20",
  },
  marriage: {
    id: "marriage",
    titleBn: "বিবাহ নিবন্ধন",
    titleEn: "Marriage Registration",
    purposeBn:
      "স্বামী-স্ত্রীর পারিবারিক সম্পর্কের নথিভিত্তিক প্রমাণ (marriage reference) হিসেবে ব্যবহৃত।",
    purposeEn:
      "Serves as documentary proof (marriage reference) for spouse relationships in the family graph.",
    applicableDocsBn: ["কাবিননামা / বিবাহ নিবন্ধন সনদ", "উভয়ের NID"],
    applicableDocsEn: ["Marriage Registration Certificate", "Both spouses' NIDs"],
    guidanceBn: [
      "বিবাহ নিবন্ধনে স্বামী বা স্ত্রীর নামের বানান অমিল থাকলে উভয়ের NID প্রমাণ হিসেবে দিন।",
    ],
    guidanceEn: [
      "If spouse name spelling differs in Marriage Registration, attach both spouses' NIDs.",
    ],
    requiredEvidenceBn: ["বিবাহ নিবন্ধন সনদ", "স্বামী ও স্ত্রীর NID"],
    requiredEvidenceEn: ["Marriage certificate", "Husband & Wife NIDs"],
    dependenciesBn: ["পারিবারিক গ্রাফে স্বামী/স্ত্রী সম্পর্ক যাচাইয়ে ব্যবহৃত হয়।"],
    dependenciesEn: ["Used to verify spouse links in the immediate family graph."],
    source: "NothiSetu Reviewed Demo Guide v1.0",
    updatedAt: "2026-12-15",
  },
};

export interface DemoDatabase {
  citizens: CitizenAccount[];
  staff: StaffAccount[];
  documents: CitizenDocument[];
  family: FamilyMember[];
  mismatches: MismatchRecord[];
  cases: CaseApplication[];
  notifications: NotificationItem[];
  auditLogs: AuditLogEntry[];
  knowledge: KnowledgeSource[];
  settings: {
    demoModeLocked: boolean;
    defaultLocale: "bn" | "en";
    comparisonServiceStatus: "mock" | "degraded";
    ragStatus: "planned";
    mcpStatus: "planned";
  };
}

export function createInitialDatabase(): DemoDatabase {
  return {
    citizens: [
      {
        id: "acc-cit-001",
        citizenId: "CIT-2026-0001",
        nameBn: "রহিমা আক্তার",
        nameEn: "Rahima Akter",
        dob: "1996-04-14",
        brn: "19961234567890001",
        maskedBrn: "1996****0001",
        nid: "1996100200301",
        maskedNid: "1996****0301",
        verifiedMobile: "01711000011",
        maskedMobile: "01*******11",
        activePhones: ["01711000011", "01811000022"],
        password: "Password@123",
        status: "active",
        consentAccepted: true,
        consents: [
          {
            id: "con-1",
            purposeBn: "নথি তুলনা ও অসংগতি বিশ্লেষণ (আবশ্যিক)",
            purposeEn: "Document comparison & mismatch analysis (Required)",
            version: "v1.0",
            required: true,
            granted: true,
            updatedAt: "2026-12-20",
          },
          {
            id: "con-2",
            purposeBn: "সেতু AI সহায়ক খসড়া প্রস্তুতি (ঐচ্ছিক)",
            purposeEn: "Setu AI assistant draft preparation (Optional)",
            version: "v1.0",
            required: false,
            granted: true,
            updatedAt: "2026-12-20",
          },
        ],
      },
      {
        id: "acc-cit-002",
        citizenId: "CIT-2026-0002",
        nameBn: "করিম মিয়া",
        nameEn: "Karim Mia",
        dob: "2009-08-22",
        brn: "20091234567890002",
        maskedBrn: "2009****0002",
        verifiedMobile: "01711000011",
        maskedMobile: "01*******11",
        activePhones: [],
        parentPhones: [
          { labelBn: "বাবার NID মোবাইল", labelEn: "Father's NID Mobile", number: "01711000011" },
          { labelBn: "মায়ের NID মোবাইল", labelEn: "Mother's NID Mobile", number: "01911000033" },
        ],
        password: "Password@123",
        status: "active",
        consentAccepted: false,
        consents: [
          {
            id: "con-1",
            purposeBn: "নথি তুলনা ও অসংগতি বিশ্লেষণ (আবশ্যিক)",
            purposeEn: "Document comparison & mismatch analysis (Required)",
            version: "v1.0",
            required: true,
            granted: false,
            updatedAt: "2026-12-21",
          },
          {
            id: "con-2",
            purposeBn: "সেতু AI সহায়ক খসড়া প্রস্তুতি (ঐচ্ছিক)",
            purposeEn: "Setu AI assistant draft preparation (Optional)",
            version: "v1.0",
            required: false,
            granted: false,
            updatedAt: "2026-12-21",
          },
        ],
      },
    ],
    staff: [
      {
        id: "stf-off-01",
        staffId: "OFF-101",
        nameBn: "তানভীর আহমেদ",
        nameEn: "Tanvir Ahmed",
        role: "officer",
        departmentBn: "নাগরিক নথি যাচাই শাখা — ঢাকা উত্তর",
        departmentEn: "Citizen Record Verification Desk — Dhaka North",
        password: "Officer@123",
        status: "active",
        assignedCount: 2,
      },
      {
        id: "stf-off-02",
        staffId: "OFF-102",
        nameBn: "নুসরাত জাহান",
        nameEn: "Nusrat Jahan",
        role: "officer",
        departmentBn: "শিক্ষা ও পাসপোর্ট সমন্বয় শাখা",
        departmentEn: "Education & Passport Coordination Desk",
        password: "Officer@123",
        status: "active",
        assignedCount: 1,
      },
      {
        id: "stf-adm-01",
        staffId: "ADM-001",
        nameBn: "সিস্টেম অ্যাডমিনিস্ট্রেটর",
        nameEn: "System Administrator",
        role: "admin",
        departmentBn: "নথিসেতু ডেমো গভর্ন্যান্স ইউনিট",
        departmentEn: "NothiSetu Demo Governance Unit",
        password: "Admin@123",
        status: "active",
        assignedCount: 0,
      },
    ],
    documents: [
      {
        id: "DOC-BRN-001",
        citizenId: "CIT-2026-0001",
        type: "birth",
        maskedNumber: "1996****0001",
        issuer: "ঢাকা উত্তর সিটি কর্পোরেশন (ডেমো)",
        issueDate: "2012-03-10",
        version: 1,
        status: "consistent",
        fields: {
          "নাম (ইংরেজি)": "Rahima Akter",
          "পিতার নাম": "Md. Abdul Karim",
          "মাতার নাম": "Fatema Begum",
          "জন্মতারিখ": "1996-04-14",
        },
        versions: [
          {
            version: 1,
            updatedAt: "2012-03-10",
            updatedBy: "Registry Seed (Demo)",
            changes: [],
          },
        ],
      },
      {
        id: "DOC-NID-001",
        citizenId: "CIT-2026-0001",
        type: "nid",
        maskedNumber: "1996****0301",
        issuer: "নির্বাচন কমিশন রেজিস্ট্রি (ডেমো)",
        issueDate: "2016-06-18",
        version: 1,
        status: "spelling",
        fields: {
          "নাম (ইংরেজি)": "Rahima Akter",
          "পিতার নাম": "Mohammad Abdul Korim",
          "মাতার নাম": "Fatema Begum",
          "জন্মতারিখ": "1996-04-14",
        },
        versions: [
          {
            version: 1,
            updatedAt: "2016-06-18",
            updatedBy: "Registry Seed (Demo)",
            changes: [],
          },
        ],
      },
      {
        id: "DOC-SSC-001",
        citizenId: "CIT-2026-0001",
        type: "ssc",
        maskedNumber: "DH-SSC-****441",
        issuer: "ঢাকা শিক্ষা বোর্ড (ডেমো)",
        issueDate: "2013-05-09",
        version: 1,
        status: "consistent",
        fields: {
          "নাম (ইংরেজি)": "Rahima Akter",
          "পিতার নাম": "Md. Abdul Karim",
          "মাতার নাম": "Fatema Begum",
          "জন্মতারিখ": "1996-04-14",
        },
        versions: [
          {
            version: 1,
            updatedAt: "2013-05-09",
            updatedBy: "Registry Seed (Demo)",
            changes: [],
          },
        ],
      },
      {
        id: "DOC-PASS-001",
        citizenId: "CIT-2026-0001",
        type: "passport",
        maskedNumber: "A0****982",
        issuer: "ইমিগ্রেশন ও পাসপোর্ট অধিদপ্তর (ডেমো)",
        issueDate: "2022-11-02",
        version: 1,
        status: "critical",
        fields: {
          "নাম (ইংরেজি)": "Rahima Akter",
          "পিতার নাম": "Md. Abdul Karim",
          "মাতার নাম": "Fatema Begum",
          "জন্মতারিখ": "1996-04-24",
        },
        versions: [
          {
            version: 1,
            updatedAt: "2022-11-02",
            updatedBy: "Registry Seed (Demo)",
            changes: [],
          },
        ],
      },
      {
        id: "DOC-MAR-001",
        citizenId: "CIT-2026-0001",
        type: "marriage",
        maskedNumber: "MAR-****771",
        issuer: "কাজী অফিস নিবন্ধন (ডেমো)",
        issueDate: "2021-02-14",
        version: 1,
        status: "consistent",
        fields: {
          "নাম (ইংরেজি)": "Rahima Akter",
          "স্বামীর নাম": "Mahmudul Hasan",
          "বিবাহের তারিখ": "2021-02-14",
        },
        versions: [
          {
            version: 1,
            updatedAt: "2021-02-14",
            updatedBy: "Registry Seed (Demo)",
            changes: [],
          },
        ],
      },
      {
        id: "DOC-BRN-002",
        citizenId: "CIT-2026-0002",
        type: "birth",
        maskedNumber: "2009****0002",
        issuer: "ঢাকা উত্তর সিটি কর্পোরেশন (ডেমো)",
        issueDate: "2011-01-15",
        version: 1,
        status: "consistent",
        fields: {
          "নাম (ইংরেজি)": "Karim Mia",
          "পিতার নাম": "Md. Abdul Karim",
          "মাতার নাম": "Fatema Begum",
          "জন্মতারিখ": "2009-08-22",
        },
        versions: [
          {
            version: 1,
            updatedAt: "2011-01-15",
            updatedBy: "Registry Seed (Demo)",
            changes: [],
          },
        ],
      },
    ],
    family: [
      {
        id: "FAM-001",
        citizenId: "CIT-2026-0001",
        name: "Md. Abdul Karim",
        relation: "father",
        relationLabelBn: "বাবা",
        relationLabelEn: "Father",
        maskedId: "1968****1120",
        sourceRef: "BRN Parent Reference (DOC-BRN-001)",
        evidenceStatus: "verified",
      },
      {
        id: "FAM-002",
        citizenId: "CIT-2026-0001",
        name: "Fatema Begum",
        relation: "mother",
        relationLabelBn: "মা",
        relationLabelEn: "Mother",
        maskedId: "1972****4418",
        sourceRef: "BRN Parent Reference (DOC-BRN-001)",
        evidenceStatus: "verified",
      },
      {
        id: "FAM-003",
        citizenId: "CIT-2026-0001",
        name: "Karim Mia",
        relation: "sibling",
        relationLabelBn: "ভাই",
        relationLabelEn: "Sibling",
        maskedId: "2009****0002",
        sourceRef: "Common Parent Reference (BRN)",
        evidenceStatus: "verified",
      },
      {
        id: "FAM-004",
        citizenId: "CIT-2026-0001",
        name: "Mahmudul Hasan",
        relation: "spouse",
        relationLabelBn: "স্বামী",
        relationLabelEn: "Spouse",
        maskedId: "1993****8821",
        sourceRef: "Marriage Reference (DOC-MAR-001)",
        evidenceStatus: "verified",
      },
      {
        id: "FAM-005",
        citizenId: "CIT-2026-0001",
        name: "Ayan Hasan",
        relation: "child",
        relationLabelBn: "সন্তান",
        relationLabelEn: "Child",
        maskedId: "2023****5509",
        sourceRef: "Reverse Parent Reference (Pending Confirmation)",
        evidenceStatus: "unresolved",
        note: "জন্মনিবন্ধনে মাতার রেফারেন্স আইডি অসম্পূর্ণ; ম্যানুয়াল যাচাই প্রয়োজন।",
      },
    ],
    mismatches: [
      {
        id: "MIS-001",
        citizenId: "CIT-2026-0001",
        field: "পিতার নাম",
        fieldLabelBn: "পিতার নাম",
        fieldLabelEn: "Father's Name",
        sourceDocId: "DOC-BRN-001",
        sourceDocType: "birth",
        sourceValue: "Md. Abdul Karim",
        targetDocId: "DOC-NID-001",
        targetDocType: "nid",
        targetValue: "Mohammad Abdul Korim",
        normalizedComparison: "md abdul karim ≠ mohammad abdul korim (transliteration/spelling)",
        category: "spelling",
        explanationBn:
          "জন্মনিবন্ধন ও SSC সনদে পিতার নাম 'Md. Abdul Karim', কিন্তু NID-তে 'Mohammad Abdul Korim' রয়েছে। এটি বানানগত অসংগতি; চূড়ান্ত সিদ্ধান্ত কর্মকর্তার।",
        explanationEn:
          "Father's name is 'Md. Abdul Karim' in BRN and SSC, but 'Mohammad Abdul Korim' in NID. Classified as spelling mismatch; final decision belongs to the officer.",
        evidenceRefs: ["DOC-BRN-001 (v1)", "DOC-SSC-001 (v1)", "Father NID Ref (1968****1120)"],
        guidanceStepsBn: [
          "লক্ষ্য নথি হিসেবে NID নির্বাচন করে সংশোধনের খসড়া তৈরি করুন।",
          "জন্মনিবন্ধন ও SSC সনদ সহায়ক প্রমাণ হিসেবে যুক্ত করুন।",
          "প্রিভিউ যাচাই করে নিশ্চিত করলে আবেদনটি কর্মকর্তার কাছে জমা হবে।",
        ],
        guidanceStepsEn: [
          "Select NID as the target document and create a correction draft.",
          "Attach BRN and SSC certificate as supporting evidence.",
          "Review the preview and explicitly confirm submission for officer review.",
        ],
        guidanceSource: "NothiSetu Reviewed Demo Guide v1.2",
        guidanceUpdatedAt: "2026-12-20",
        lastComparedAt: "2026-12-25 10:15",
      },
      {
        id: "MIS-002",
        citizenId: "CIT-2026-0001",
        field: "জন্মতারিখ",
        fieldLabelBn: "জন্মতারিখ",
        fieldLabelEn: "Date of Birth",
        sourceDocId: "DOC-NID-001",
        sourceDocType: "nid",
        sourceValue: "1996-04-14",
        targetDocId: "DOC-PASS-001",
        targetDocType: "passport",
        targetValue: "1996-04-24",
        normalizedComparison: "1996-04-14 ≠ 1996-04-24 (10-day critical discrepancy)",
        category: "critical",
        explanationBn:
          "জন্মনিবন্ধন, NID ও SSC সনদে জন্মতারিখ 1996-04-14 হলেও পাসপোর্টে 1996-04-24 রয়েছে। এটি গুরুতর অমিল এবং কর্মকর্তার বিস্তারিত যাচাই প্রয়োজন।",
        explanationEn:
          "Date of birth is 1996-04-14 across BRN, NID, and SSC, but 1996-04-24 on Passport. Critical discrepancy requiring officer review.",
        evidenceRefs: ["DOC-BRN-001 (v1)", "DOC-NID-001 (v1)", "DOC-SSC-001 (v1)"],
        guidanceStepsBn: [
          "পাসপোর্ট সংশোধনের জন্য নতুন আবেদন তৈরি করুন।",
          "NID, জন্মনিবন্ধন ও SSC সনদ প্রমাণ হিসেবে সংযুক্ত করুন।",
        ],
        guidanceStepsEn: [
          "Create a new correction application targeting Passport.",
          "Attach NID, BRN, and SSC certificate as evidence.",
        ],
        guidanceSource: "NothiSetu Reviewed Demo Guide v1.2",
        guidanceUpdatedAt: "2026-12-20",
        lastComparedAt: "2026-12-25 10:15",
      },
    ],
    cases: [
      {
        id: "CASE-2026-1001",
        citizenId: "CIT-2026-0001",
        applicantName: "রহিমা আক্তার",
        applicantMaskedId: "1996****0301",
        serviceId: "nid",
        targetDocId: "DOC-NID-001",
        targetDocType: "nid",
        targetField: "পিতার নাম",
        currentRawValue: "Mohammad Abdul Korim",
        proposedValue: "Md. Abdul Karim",
        reason: "জন্মনিবন্ধন ও SSC সনদের সাথে পিতার নামের বানান সামঞ্জস্যপূর্ণ করা প্রয়োজন।",
        mismatchId: "MIS-001",
        status: "UNDER_REVIEW",
        version: 2,
        createdAt: "2026-12-22 09:30",
        updatedAt: "2026-12-24 14:20",
        assignedOfficerId: "stf-off-01",
        assignedOfficerName: "তানভীর আহমেদ",
        evidence: [
          {
            id: "EV-01",
            fileName: "birth-certificate-demo.pdf",
            fileType: "application/pdf",
            sizeKb: 240,
            uploadedBy: "CIT-2026-0001",
            uploadedAt: "2026-12-22 09:32",
          },
          {
            id: "EV-02",
            fileName: "ssc-certificate-demo.pdf",
            fileType: "application/pdf",
            sizeKb: 310,
            uploadedBy: "CIT-2026-0001",
            uploadedAt: "2026-12-22 09:33",
          },
        ],
        timeline: [
          {
            id: "TL-1",
            timestamp: "2026-12-22 09:30",
            actor: "রহিমা আক্তার",
            actorRole: "citizen",
            actionBn: "খসড়া তৈরি ও আবেদন জমা",
            actionEn: "Draft created and application submitted",
          },
          {
            id: "TL-2",
            timestamp: "2026-12-23 11:00",
            actor: "সিস্টেম অ্যাডমিনিস্ট্রেটর",
            actorRole: "admin",
            actionBn: "কর্মকর্তা তানভীর আহমেদকে দায়িত্ব অর্পণ",
            actionEn: "Assigned to officer Tanvir Ahmed",
          },
          {
            id: "TL-3",
            timestamp: "2026-12-24 14:20",
            actor: "তানভীর আহমেদ",
            actorRole: "officer",
            actionBn: "পর্যালোচনা শুরু হয়েছে (UNDER_REVIEW)",
            actionEn: "Review started (UNDER_REVIEW)",
          },
        ],
      },
      {
        id: "CASE-2026-1002",
        citizenId: "CIT-2026-0001",
        applicantName: "রহিমা আক্তার",
        applicantMaskedId: "1996****0301",
        serviceId: "passport",
        targetDocId: "DOC-PASS-001",
        targetDocType: "passport",
        targetField: "জন্মতারিখ",
        currentRawValue: "1996-04-24",
        proposedValue: "1996-04-14",
        reason: "পাসপোর্টে জন্মতারিখ ১০ দিন ভিন্ন থাকায় NID ও জন্মনিবন্ধন অনুযায়ী সংশোধন।",
        mismatchId: "MIS-002",
        status: "EVIDENCE_REQUESTED",
        version: 3,
        createdAt: "2026-12-20 15:10",
        updatedAt: "2026-12-24 16:00",
        assignedOfficerId: "stf-off-01",
        assignedOfficerName: "তানভীর আহমেদ",
        evidenceRequestText: "দয়া করে মূল পাসপোর্টের ডেটা পেজ এবং SSC সনদের স্পষ্ট স্ক্যান কপি সংযুক্ত করুন।",
        evidenceRequestDate: "2026-12-24 16:00",
        evidence: [
          {
            id: "EV-03",
            fileName: "nid-copy-demo.pdf",
            fileType: "application/pdf",
            sizeKb: 185,
            uploadedBy: "CIT-2026-0001",
            uploadedAt: "2026-12-20 15:12",
          },
        ],
        timeline: [
          {
            id: "TL-4",
            timestamp: "2026-12-20 15:10",
            actor: "রহিমা আক্তার",
            actorRole: "citizen",
            actionBn: "আবেদন জমা দেওয়া হয়েছে",
            actionEn: "Application submitted",
          },
          {
            id: "TL-5",
            timestamp: "2026-12-24 16:00",
            actor: "তানভীর আহমেদ",
            actorRole: "officer",
            actionBn: "অতিরিক্ত প্রমাণ চাওয়া হয়েছে (EVIDENCE_REQUESTED)",
            actionEn: "Additional evidence requested (EVIDENCE_REQUESTED)",
            note: "মূল পাসপোর্টের ডেটা পেজ ও SSC সনদ প্রয়োজন।",
          },
        ],
      },
    ],
    notifications: [
      {
        id: "NOTIF-01",
        recipientRole: "citizen",
        recipientId: "CIT-2026-0001",
        titleBn: "অতিরিক্ত প্রমাণ চাওয়া হয়েছে",
        titleEn: "Additional evidence requested",
        bodyBn: "আবেদন CASE-2026-1002-এর জন্য কর্মকর্তা অতিরিক্ত প্রমাণ চেয়েছেন।",
        bodyEn: "Officer requested additional evidence for CASE-2026-1002.",
        caseId: "CASE-2026-1002",
        createdAt: "2026-12-24 16:00",
        read: false,
      },
      {
        id: "NOTIF-02",
        recipientRole: "citizen",
        recipientId: "CIT-2026-0001",
        titleBn: "আবেদন পর্যালোচনাধীন",
        titleEn: "Application under review",
        bodyBn: "আবেদন CASE-2026-1001 এখন কর্মকর্তার পর্যালোচনায় আছে।",
        bodyEn: "Application CASE-2026-1001 is now under officer review.",
        caseId: "CASE-2026-1001",
        createdAt: "2026-12-24 14:20",
        read: true,
      },
      {
        id: "NOTIF-03",
        recipientRole: "officer",
        recipientId: "stf-off-01",
        titleBn: "নতুন আবেদন নির্ধারিত হয়েছে",
        titleEn: "New case assigned",
        bodyBn: "CASE-2026-1001 আপনার পর্যালোচনার তালিকায় যুক্ত হয়েছে।",
        bodyEn: "CASE-2026-1001 has been assigned to your review queue.",
        caseId: "CASE-2026-1001",
        createdAt: "2026-12-23 11:00",
        read: false,
      },
    ],
    auditLogs: [
      {
        id: "AUD-001",
        actorRole: "admin",
        actorId: "ADM-001",
        action: "CASE_ASSIGNED",
        resourceRef: "CASE-2026-1001",
        timestamp: "2026-12-23 11:00",
        outcome: "success",
        summaryBn: "CASE-2026-1001 কর্মকর্তা OFF-101-কে অর্পণ করা হয়েছে।",
        summaryEn: "Assigned CASE-2026-1001 to officer OFF-101.",
      },
      {
        id: "AUD-002",
        actorRole: "officer",
        actorId: "OFF-101",
        action: "EVIDENCE_REQUESTED",
        resourceRef: "CASE-2026-1002",
        timestamp: "2026-12-24 16:00",
        outcome: "success",
        summaryBn: "CASE-2026-1002-এর জন্য অতিরিক্ত প্রমাণ অনুরোধ করা হয়েছে।",
        summaryEn: "Requested additional evidence for CASE-2026-1002.",
      },
    ],
    knowledge: [
      {
        id: "KB-001",
        titleBn: "NID পিতার নাম বানান সংশোধন নির্দেশিকা (ডেমো)",
        titleEn: "NID Father's Name Spelling Correction Guide (Demo)",
        authority: "NothiSetu Demo Policy Board",
        urlRef: "demo://knowledge/nid-father-name-v1",
        version: "v1.2",
        updatedAt: "2026-12-20",
        state: "published",
        indexed: false,
        excerptBn: "জন্মনিবন্ধন ও SSC সনদ প্রমাণ হিসেবে থাকলে NID পিতার নামের বানান সংশোধনের খসড়া করা যাবে।",
        excerptEn: "With BRN and SSC as supporting evidence, a draft for NID father's name spelling correction can be prepared.",
      },
      {
        id: "KB-002",
        titleBn: "পাসপোর্ট জন্মতারিখ অমিল পর্যালোচনা নির্দেশিকা (ডেমো)",
        titleEn: "Passport Date of Birth Mismatch Review Guide (Demo)",
        authority: "NothiSetu Demo Policy Board",
        urlRef: "demo://knowledge/passport-dob-v1",
        version: "v1.0",
        updatedAt: "2026-12-18",
        state: "reviewed",
        indexed: false,
        excerptBn: "পাসপোর্টের জন্মতারিখ অমিল গুরুতর শ্রেণির; কর্মকর্তার ম্যানুয়াল অনুমোদন বাধ্যতামূলক।",
        excerptEn: "Passport DOB discrepancy is critical; manual officer approval is mandatory.",
      },
    ],
    settings: {
      demoModeLocked: true,
      defaultLocale: "bn",
      comparisonServiceStatus: "mock",
      ragStatus: "planned",
      mcpStatus: "planned",
    },
  };
}
