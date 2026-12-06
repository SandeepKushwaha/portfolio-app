CREATE TABLE IF NOT EXISTS visitor_inquiry (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(150) NOT NULL,
    email VARCHAR(254) NOT NULL,
    subject VARCHAR(200) NOT NULL,
    inquiry_category VARCHAR(64) NOT NULL,
    project_budget VARCHAR(64),
    timeline VARCHAR(64),
    message TEXT NOT NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'NEW' CHECK (status IN ('NEW', 'READ', 'REPLIED', 'ARCHIVED')),
    ip_hash VARCHAR(64),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_visitor_inquiry_status_created_at
    ON visitor_inquiry (status, created_at DESC);

ALTER TABLE content_entry
    ADD COLUMN IF NOT EXISTS view_count BIGINT NOT NULL DEFAULT 0;

CREATE INDEX IF NOT EXISTS idx_content_entry_view_count
    ON content_entry (view_count DESC);
