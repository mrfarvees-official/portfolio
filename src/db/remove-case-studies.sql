-- One-time upgrade for installations with project articles.
DROP TABLE IF EXISTS project_sections;
ALTER TABLE projects
  DROP COLUMN case_intro,
  DROP COLUMN case_body,
  DROP COLUMN sections_enabled,
  DROP COLUMN gallery,
  DROP COLUMN contact_text;
