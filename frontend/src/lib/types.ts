export type UserRole = "citizen" | "officer" | "admin";

export type DocumentType =
  | "birth"
  | "nid"
  | "ssc"
  | "hsc"
  | "passport"
  | "marriage";

export type MismatchCategory =
  | "consistent"
  | "spelling"
  | "critical"
  | "unresolved";

export type CaseStatus =
  | "DRAFT"
  | "SUBMITTED"
  | "UNDER_REVIEW"
  | "EVIDENCE_REQUESTED"
  | "APPROVED"
  | "REJECTED";

export interface DocumentVersion {
  version: number;
  updatedAt: string;
  updatedBy: string;
  decisionRef?: string;
  changes: { field: string; oldValue: string; newValue: string }[];
}

export interface CitizenDocument {
  id: string;
  citizenId: string;
  type: DocumentType;
  maskedNumber: string;
  issuer: string;
  issueDate: string;
  version: number;
  status: MismatchCategory;
  fields: Record<string, string>;
  versions: DocumentVersion[];
}

export interface FamilyMember {
  id: string;
  citizenId: string;
  name: string;
  relation: "father" | "mother" | "sibling" | "spouse" | "child";
  relationLabelBn: string;
  relationLabelEn: string;
  maskedId: string;
  sourceRef: string;
  evidenceStatus: "verified" | "unresolved";
  note?: string;
}

export interface MismatchRecord {
  id: string;
  citizenId: string;
  field: string;
  fieldLabelBn: string;
  fieldLabelEn: string;
  sourceDocId: string;
  sourceDocType: DocumentType;
  sourceValue: string;
  targetDocId: string;
  targetDocType: DocumentType;
  targetValue: string;
  normalizedComparison: string;
  category: MismatchCategory;
  explanationBn: string;
  explanationEn: string;
  evidenceRefs: string[];
  guidanceStepsBn: string[];
  guidanceStepsEn: string[];
  guidanceSource: string;
  guidanceUpdatedAt: string;
  lastComparedAt: string;
}

export interface EvidenceItem {
  id: string;
  fileName: string;
  fileType: string;
  sizeKb: number;
  uploadedBy: string;
  uploadedAt: string;
  note?: string;
}

export interface TimelineEvent {
  id: string;
  timestamp: string;
  actor: string;
  actorRole: UserRole | "system";
  actionBn: string;
  actionEn: string;
  note?: string;
}

export interface CaseApplication {
  id: string;
  citizenId: string;
  applicantName: string;
  applicantMaskedId: string;
  serviceId: DocumentType;
  targetDocId: string;
  targetDocType: DocumentType;
  targetField: string;
  currentRawValue: string;
  proposedValue: string;
  reason: string;
  mismatchId?: string;
  status: CaseStatus;
  version: number;
  createdAt: string;
  updatedAt: string;
  assignedOfficerId?: string;
  assignedOfficerName?: string;
  evidenceRequestText?: string;
  evidenceRequestDate?: string;
  decisionReason?: string;
  revisionId?: string;
  evidence: EvidenceItem[];
  timeline: TimelineEvent[];
}

export interface NotificationItem {
  id: string;
  recipientRole: UserRole;
  recipientId: string;
  titleBn: string;
  titleEn: string;
  bodyBn: string;
  bodyEn: string;
  caseId?: string;
  createdAt: string;
  read: boolean;
}

export interface ConsentRecord {
  id: string;
  purposeBn: string;
  purposeEn: string;
  version: string;
  required: boolean;
  granted: boolean;
  updatedAt: string;
}

export interface CitizenAccount {
  id: string;
  citizenId: string;
  nameBn: string;
  nameEn: string;
  dob: string;
  brn: string;
  maskedBrn: string;
  nid?: string;
  maskedNid?: string;
  verifiedMobile: string;
  maskedMobile: string;
  activePhones: string[];
  parentPhones?: { labelBn: string; labelEn: string; number: string }[];
  password: string;
  status: "active" | "suspended";
  consentAccepted: boolean;
  consents: ConsentRecord[];
}

export interface StaffAccount {
  id: string;
  staffId: string;
  nameBn: string;
  nameEn: string;
  role: "officer" | "admin";
  departmentBn: string;
  departmentEn: string;
  password: string;
  status: "active" | "inactive";
  assignedCount: number;
}

export interface AuditLogEntry {
  id: string;
  actorRole: UserRole | "system";
  actorId: string;
  action: string;
  resourceRef: string;
  timestamp: string;
  outcome: "success" | "denied" | "conflict";
  summaryBn: string;
  summaryEn: string;
}

export interface KnowledgeSource {
  id: string;
  titleBn: string;
  titleEn: string;
  authority: string;
  urlRef: string;
  version: string;
  updatedAt: string;
  state: "draft" | "reviewed" | "published" | "archived";
  indexed: boolean;
  excerptBn: string;
  excerptEn: string;
}

export interface ServiceDetailInfo {
  id: DocumentType;
  titleBn: string;
  titleEn: string;
  purposeBn: string;
  purposeEn: string;
  applicableDocsBn: string[];
  applicableDocsEn: string[];
  guidanceBn: string[];
  guidanceEn: string[];
  requiredEvidenceBn: string[];
  requiredEvidenceEn: string[];
  dependenciesBn: string[];
  dependenciesEn: string[];
  source: string;
  updatedAt: string;
}

export interface AuthChallenge {
  type: "register" | "login" | "recover";
  flowId?: string;
  identifierType?: "nid" | "brn" | "mobile";
  identifier?: string;
  citizenId?: string;
  candidateCitizenIds?: string[];
  eligiblePhones?: { masked: string }[];
  selectedPhone?: string;
  maskedPhone?: string;
  demoOtpHint?: string;
  otpCode?: string;
  otpExpiresAt?: number;
  otpUsed?: boolean;
  attempts?: number;
  passwordDraft?: string;
}

export interface AuthSession {
  role: UserRole;
  userId: string;
  sessionToken?: string;
  nameBn: string;
  nameEn: string;
  consentRequired?: boolean;
}
