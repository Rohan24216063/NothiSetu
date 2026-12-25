-- NothiSetu Phase 4: Transactional Outbox, Notifications & Agent Execution Audit
-- Additive migration only; V1 through V5 are untouched.

CREATE TABLE workflow_outbox (
    id VARCHAR(64) PRIMARY KEY,
    aggregate_type VARCHAR(32) NOT NULL,
    aggregate_id VARCHAR(64) NOT NULL,
    event_type VARCHAR(64) NOT NULL,
    payload_json TEXT NOT NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'PENDING',
    attempts INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_outbox_status ON workflow_outbox(status, created_at);

CREATE TABLE notifications (
    id VARCHAR(64) PRIMARY KEY,
    recipient_role VARCHAR(32) NOT NULL,
    recipient_id VARCHAR(64) NOT NULL,
    case_id VARCHAR(64),
    event_type VARCHAR(64) NOT NULL,
    title_bn VARCHAR(200) NOT NULL,
    title_en VARCHAR(200) NOT NULL,
    read_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_notifications_recipient ON notifications(recipient_id, read_at);

CREATE TABLE agent_execution_logs (
    id VARCHAR(64) PRIMARY KEY,
    citizen_id VARCHAR(64) REFERENCES citizens(id),
    intent VARCHAR(64) NOT NULL,
    tool_name VARCHAR(64) NOT NULL,
    outcome VARCHAR(32) NOT NULL,
    case_id VARCHAR(64),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);
