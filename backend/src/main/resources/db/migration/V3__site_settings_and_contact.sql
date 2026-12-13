-- Flyway V3: Site settings & contact metadata + functional JSONB category index

CREATE TABLE IF NOT EXISTS site_settings (
    id VARCHAR(64) PRIMARY KEY,
    owner_name VARCHAR(200) NOT NULL,
    role_headline VARCHAR(300) NOT NULL,
    hero_subtitle VARCHAR(400),
    short_bio TEXT,
    seo_tagline VARCHAR(300),
    email VARCHAR(254),
    location VARCHAR(200),
    is_available BOOLEAN NOT NULL DEFAULT TRUE,
    availability_status VARCHAR(200),
    get_in_touch_heading VARCHAR(200),
    get_in_touch_copy TEXT,
    resume_url VARCHAR(500),
    default_og_image_url VARCHAR(500),
    footer_note VARCHAR(300),
    social_links JSONB NOT NULL DEFAULT '[]'::jsonb,
    default_theme VARCHAR(32) NOT NULL DEFAULT 'dark',
    default_accent VARCHAR(32) NOT NULL DEFAULT 'indigo',
    custom_meta JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_by VARCHAR(150)
);

INSERT INTO site_settings (
    id,
    owner_name,
    role_headline,
    hero_subtitle,
    short_bio,
    seo_tagline,
    email,
    location,
    is_available,
    availability_status,
    get_in_touch_heading,
    get_in_touch_copy,
    footer_note,
    social_links,
    default_theme,
    default_accent,
    custom_meta
) VALUES (
    'default',
    'Sandeep Kushwaha',
    'Senior Software Engineer & Distributed Systems Architect',
    'Designing resilient, high-throughput backend services and modern fullstack cloud systems.',
    'Engineering leader focused on fault-tolerant distributed architectures, clean APIs, and developer experience.',
    'Personal portfolio, engineering journey, featured projects, and technical writing by Sandeep Kushwaha.',
    'contact@sandeep.kushwaha.dev',
    'Bengaluru, India',
    TRUE,
    'Available for architectural & engineering work',
    'Get in Touch',
    'Open to architectural consulting, advisory, and select engineering collaborations.',
    'Built with Spring Boot, React Router SSR, and PostgreSQL.',
    '[{"label":"GitHub","url":"https://github.com/SandeepKushwaha"},{"label":"LinkedIn","url":"https://linkedin.com/in/sandeepkushwaha"}]'::jsonb,
    'dark',
    'indigo',
    '{}'::jsonb
) ON CONFLICT (id) DO NOTHING;

CREATE INDEX IF NOT EXISTS idx_content_entry_payload_category
    ON content_entry ((LOWER(payload->>'category')))
    WHERE content_type = 'ARTICLE' AND status = 'PUBLISHED';
