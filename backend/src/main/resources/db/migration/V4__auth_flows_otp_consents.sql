-- NothiSetu Phase 2.1: Auth Flows, Hashed OTP Challenges, and Append-Only Consents
-- Additive migration only; V1, V2, and V3 are untouched.

CREATE TABLE auth_flows (
    id VARCHAR(64) PRIMARY KEY,
    purpose VARCHAR(32) NOT NULL CHECK (purpose IN ('REGISTER', 'LOGIN', 'RECOVERY')),
    citizen_id VARCHAR(64) REFERENCES citizens(id),
    candidate_citizen_ids TEXT,
    selected_mobile VARCHAR(20),
    password_hash_draft VARCHAR(255),
    state VARCHAR(32) NOT NULL DEFAULT 'STARTED',
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE otp_challenges (
    id VARCHAR(64) PRIMARY KEY,
    flow_id VARCHAR(64) NOT NULL REFERENCES auth_flows(id),
    purpose VARCHAR(32) NOT NULL,
    code_hash VARCHAR(128) NOT NULL,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    attempts INT NOT NULL DEFAULT 0,
    max_attempts INT NOT NULL DEFAULT 5,
    consumed_at TIMESTAMP WITH TIME ZONE,
    resend_after TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_otp_flow_purpose ON otp_challenges(flow_id, purpose);

CREATE TABLE consents (
    id VARCHAR(64) PRIMARY KEY,
    account_id VARCHAR(64) NOT NULL REFERENCES accounts(id),
    policy_version VARCHAR(32) NOT NULL,
    scope VARCHAR(64) NOT NULL,
    granted BOOLEAN NOT NULL,
    recorded_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_consents_account ON consents(account_id);
