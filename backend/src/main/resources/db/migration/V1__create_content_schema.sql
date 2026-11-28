-- V1__create_content_schema.sql
-- Initial schema for Content Management and Owner Account

-- 1. Content Entry Table (Common JSONB content model across articles, projects, journey milestones, and pages)
CREATE TABLE content_entry (
    id BIGSERIAL PRIMARY KEY,
    content_type VARCHAR(64) NOT NULL,
    slug VARCHAR(255) NOT NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'DRAFT',
    title VARCHAR(255) NOT NULL,
    summary TEXT,
    payload JSONB NOT NULL DEFAULT '{}'::jsonb,
    sort_order INT NOT NULL DEFAULT 0,
    published_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(255) NOT NULL DEFAULT 'owner',
    updated_by VARCHAR(255) NOT NULL DEFAULT 'owner',
    CONSTRAINT chk_content_entry_status CHECK (status IN ('DRAFT', 'PUBLISHED', 'ARCHIVED')),
    CONSTRAINT uq_content_entry_type_slug UNIQUE (content_type, slug)
);

CREATE INDEX idx_content_entry_type_status ON content_entry (content_type, status);
CREATE INDEX idx_content_entry_slug ON content_entry (slug);
CREATE INDEX idx_content_entry_published_at ON content_entry (published_at DESC NULLS LAST);
CREATE INDEX idx_content_entry_payload_gin ON content_entry USING gin (payload);

-- 2. Owner Account Table (Authentication and identity baseline for portfolio administrator)
CREATE TABLE owner_account (
    id BIGSERIAL PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_owner_account_email ON owner_account (email);
