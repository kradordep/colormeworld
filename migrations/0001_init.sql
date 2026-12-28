CREATE TABLE IF NOT EXISTS projects (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  city TEXT NOT NULL,
  service_type TEXT NOT NULL,
  description TEXT NOT NULL,
  before_image_key TEXT,
  after_image_key TEXT NOT NULL,
  before_alt TEXT,
  after_alt TEXT NOT NULL,
  featured INTEGER NOT NULL DEFAULT 0,
  published INTEGER NOT NULL DEFAULT 1,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_projects_published_order
  ON projects (published, featured DESC, sort_order ASC, created_at DESC);

CREATE TABLE IF NOT EXISTS site_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

INSERT OR IGNORE INTO site_settings (key, value)
VALUES ('availability_badge', 'Available This Week');

INSERT OR IGNORE INTO site_settings (key, value)
VALUES ('availability_enabled', '1');
