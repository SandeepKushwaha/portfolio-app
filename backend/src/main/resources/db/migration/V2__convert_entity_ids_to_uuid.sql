-- Upgrade the already-applied V1 schema without changing Flyway's V1 checksum.
-- No foreign keys currently reference either ID; existing rows receive new UUIDs.
ALTER TABLE content_entry ALTER COLUMN id DROP DEFAULT;
ALTER TABLE content_entry ALTER COLUMN id TYPE UUID USING gen_random_uuid();
ALTER TABLE content_entry ALTER COLUMN id SET DEFAULT gen_random_uuid();

ALTER TABLE owner_account ALTER COLUMN id DROP DEFAULT;
ALTER TABLE owner_account ALTER COLUMN id TYPE UUID USING gen_random_uuid();
ALTER TABLE owner_account ALTER COLUMN id SET DEFAULT gen_random_uuid();
