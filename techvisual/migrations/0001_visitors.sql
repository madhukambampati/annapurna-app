-- One record per browser, independent of learning progress.
CREATE TABLE IF NOT EXISTS visitors (
  digest TEXT PRIMARY KEY CHECK (length(digest) = 64),
  seen_ms INTEGER NOT NULL
) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS visitors_seen ON visitors(seen_ms);

-- Keep polling independent of the size of the full monthly audience.
CREATE TABLE IF NOT EXISTS visitor_total (
  singleton INTEGER PRIMARY KEY CHECK (singleton = 1),
  total INTEGER NOT NULL CHECK (total >= 0)
);
INSERT OR IGNORE INTO visitor_total SELECT 1, COUNT(*) FROM visitors;
CREATE TRIGGER IF NOT EXISTS visitor_added AFTER INSERT ON visitors
BEGIN
  UPDATE visitor_total SET total = total + 1 WHERE singleton = 1;
END;
CREATE TRIGGER IF NOT EXISTS visitor_removed AFTER DELETE ON visitors
BEGIN
  UPDATE visitor_total SET total = total - 1 WHERE singleton = 1;
END;
