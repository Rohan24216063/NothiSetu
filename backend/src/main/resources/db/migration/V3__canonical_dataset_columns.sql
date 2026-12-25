-- NothiSetu Phase 2: Canonical Dataset Columns & Import Audit Manifest
-- Additive migration only; V1 and V2 are untouched.

ALTER TABLE documents ADD COLUMN doc_number VARCHAR(120);
ALTER TABLE documents ALTER COLUMN issuer DROP NOT NULL;
ALTER TABLE documents ALTER COLUMN issue_date DROP NOT NULL;

ALTER TABLE document_versions ADD COLUMN version_date VARCHAR(32);

CREATE TABLE dataset_import_runs (
    id VARCHAR(64) PRIMARY KEY,
    dataset_dir VARCHAR(500) NOT NULL,
    checksum_sha256 VARCHAR(128) NOT NULL,
    mode VARCHAR(32) NOT NULL,
    status VARCHAR(32) NOT NULL,
    citizens_count INT NOT NULL,
    documents_count INT NOT NULL,
    versions_count INT NOT NULL,
    phones_count INT NOT NULL,
    parent_refs_count INT NOT NULL,
    marriages_count INT NOT NULL,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);
