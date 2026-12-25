-- NothiSetu Phase 2 Initial Schema (PostgreSQL / H2 compatible)

CREATE TABLE citizens (
    id VARCHAR(64) PRIMARY KEY,
    brn VARCHAR(32) NOT NULL UNIQUE,
    name_bn VARCHAR(200) NOT NULL,
    name_en VARCHAR(200) NOT NULL,
    dob DATE NOT NULL,
    nid VARCHAR(32) UNIQUE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE accounts (
    id VARCHAR(64) PRIMARY KEY,
    citizen_id VARCHAR(64) NOT NULL UNIQUE REFERENCES citizens(id),
    password_hash VARCHAR(255) NOT NULL,
    verified_mobile VARCHAR(20) NOT NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'active',
    consent_accepted BOOLEAN NOT NULL DEFAULT FALSE,
    version INT NOT NULL DEFAULT 1,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_accounts_mobile ON accounts(verified_mobile);

CREATE TABLE phone_links (
    id VARCHAR(64) PRIMARY KEY,
    citizen_id VARCHAR(64) NOT NULL REFERENCES citizens(id),
    mobile VARCHAR(20) NOT NULL,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    source_ref VARCHAR(120),
    UNIQUE (citizen_id, mobile)
);
CREATE INDEX idx_phone_links_mobile_active ON phone_links(mobile, active);

CREATE TABLE staff_accounts (
    id VARCHAR(64) PRIMARY KEY,
    staff_id VARCHAR(64) NOT NULL UNIQUE,
    name_bn VARCHAR(200) NOT NULL,
    name_en VARCHAR(200) NOT NULL,
    role VARCHAR(32) NOT NULL,
    department_bn VARCHAR(200),
    department_en VARCHAR(200),
    password_hash VARCHAR(255) NOT NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'active'
);

CREATE TABLE sessions (
    id VARCHAR(64) PRIMARY KEY,
    principal_id VARCHAR(64) NOT NULL,
    role VARCHAR(32) NOT NULL,
    token_hash VARCHAR(255) NOT NULL UNIQUE,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    revoked_at TIMESTAMP WITH TIME ZONE
);

CREATE TABLE documents (
    id VARCHAR(64) PRIMARY KEY,
    citizen_id VARCHAR(64) NOT NULL REFERENCES citizens(id),
    doc_type VARCHAR(32) NOT NULL,
    masked_number VARCHAR(64) NOT NULL,
    issuer VARCHAR(200) NOT NULL,
    issue_date VARCHAR(32) NOT NULL,
    current_version INT NOT NULL DEFAULT 1,
    status VARCHAR(32) NOT NULL DEFAULT 'consistent',
    fields_json TEXT NOT NULL
);
CREATE INDEX idx_documents_citizen_type ON documents(citizen_id, doc_type);

CREATE TABLE document_versions (
    id VARCHAR(64) PRIMARY KEY,
    document_id VARCHAR(64) NOT NULL REFERENCES documents(id),
    version INT NOT NULL,
    fields_json TEXT NOT NULL,
    updated_by VARCHAR(120) NOT NULL,
    decision_ref VARCHAR(64),
    change_summary TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (document_id, version)
);

CREATE TABLE cases (
    id VARCHAR(64) PRIMARY KEY,
    citizen_id VARCHAR(64) NOT NULL REFERENCES citizens(id),
    service_id VARCHAR(32) NOT NULL,
    target_document_id VARCHAR(64) NOT NULL REFERENCES documents(id),
    target_doc_type VARCHAR(32) NOT NULL,
    target_field VARCHAR(120) NOT NULL,
    current_raw_value VARCHAR(500) NOT NULL,
    proposed_value VARCHAR(500) NOT NULL,
    reason TEXT NOT NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'DRAFT',
    assigned_officer_id VARCHAR(64),
    evidence_request_text TEXT,
    decision_reason TEXT,
    revision_id VARCHAR(64),
    version INT NOT NULL DEFAULT 1,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_cases_citizen_status ON cases(citizen_id, status);
CREATE INDEX idx_cases_officer_status ON cases(assigned_officer_id, status);

CREATE TABLE audit_events (
    id VARCHAR(64) PRIMARY KEY,
    actor_role VARCHAR(32) NOT NULL,
    actor_id VARCHAR(64) NOT NULL,
    action VARCHAR(80) NOT NULL,
    resource_ref VARCHAR(120) NOT NULL,
    outcome VARCHAR(32) NOT NULL,
    summary_bn TEXT NOT NULL,
    summary_en TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_audit_created ON audit_events(created_at);
