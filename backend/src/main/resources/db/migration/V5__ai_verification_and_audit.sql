-- NothiSetu Phase 3: AI Verification & Ask Audit Log
-- Additive migration only; V1 through V4 are untouched.

CREATE TABLE ai_analysis_logs (
    id VARCHAR(64) PRIMARY KEY,
    citizen_id VARCHAR(64) REFERENCES citizens(id),
    endpoint VARCHAR(80) NOT NULL,
    engine_version VARCHAR(64) NOT NULL,
    status VARCHAR(32) NOT NULL,
    summary_json TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_ai_logs_citizen ON ai_analysis_logs(citizen_id, created_at);
