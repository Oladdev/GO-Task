-- GO-Task Database Schema
-- Runs automatically on first Docker container start

-- Tasks table
CREATE TABLE IF NOT EXISTS tasks (
  id            TEXT        PRIMARY KEY,
  title         TEXT        NOT NULL,
  description   TEXT        DEFAULT '',
  category      JSONB,
  priority      TEXT        NOT NULL DEFAULT 'low'
                            CHECK (priority IN ('low','medium','high','critical')),
  deadline      TIMESTAMPTZ,
  is_completed  BOOLEAN     NOT NULL DEFAULT FALSE,
  is_recurring  BOOLEAN     NOT NULL DEFAULT FALSE,
  recurring_pattern JSONB,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at  TIMESTAMPTZ
);

-- Categories table
CREATE TABLE IF NOT EXISTS categories (
  id    TEXT PRIMARY KEY,
  name  TEXT NOT NULL,
  color TEXT NOT NULL
);

-- Seed default categories (idempotent)
INSERT INTO categories (id, name, color) VALUES
  ('cat_work',     'Work',     '#3B82F6'),
  ('cat_personal', 'Personal', '#10B981'),
  ('cat_health',   'Health',   '#EC4899'),
  ('cat_shopping', 'Shopping', '#F97316')
ON CONFLICT (id) DO NOTHING;
