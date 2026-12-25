-- NothiSetu Phase 2.2: Family Relationships & Dataset Integrity Schema
-- Additive migration only; V1__init_schema.sql is untouched.

CREATE TABLE parent_refs (
    id VARCHAR(64) PRIMARY KEY,
    child_id VARCHAR(64) NOT NULL REFERENCES citizens(id),
    parent_id VARCHAR(64) REFERENCES citizens(id),
    relation VARCHAR(16) NOT NULL CHECK (relation IN ('father', 'mother')),
    raw_reference VARCHAR(120) NOT NULL,
    source_document_id VARCHAR(64) REFERENCES documents(id),
    resolution_status VARCHAR(32) NOT NULL DEFAULT 'verified',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_parent_not_self CHECK (parent_id IS NULL OR child_id <> parent_id),
    UNIQUE (child_id, relation)
);
CREATE INDEX idx_parent_refs_child ON parent_refs(child_id);
CREATE INDEX idx_parent_refs_parent ON parent_refs(parent_id);

CREATE TABLE marriages (
    id VARCHAR(64) PRIMARY KEY,
    spouse_a_id VARCHAR(64) NOT NULL REFERENCES citizens(id),
    spouse_b_id VARCHAR(64) NOT NULL REFERENCES citizens(id),
    source_document_id VARCHAR(64) REFERENCES documents(id),
    status VARCHAR(32) NOT NULL DEFAULT 'active',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_marriage_distinct CHECK (spouse_a_id <> spouse_b_id),
    UNIQUE (spouse_a_id, spouse_b_id)
);
CREATE INDEX idx_marriages_a ON marriages(spouse_a_id);
CREATE INDEX idx_marriages_b ON marriages(spouse_b_id);
