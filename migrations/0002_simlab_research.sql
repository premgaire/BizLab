-- SimLab Startup Journey: anonymous round snapshots for teaching research.
-- No names, emails, IP addresses, user agents or free text are stored.
-- respondent_id is the same random browser UUID as the Research Pulse (bizlab_respondent_id);
-- venture_id is a random UUID per venture, so one student's restarts stay separate.

CREATE TABLE IF NOT EXISTS simlab_runs (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  respondent_id  TEXT    NOT NULL,
  venture_id     TEXT    NOT NULL,
  engine_version INTEGER NOT NULL DEFAULT 1,
  venture_sector TEXT    NOT NULL,
  round_number   INTEGER NOT NULL,
  decisions_json TEXT    NOT NULL,
  cash_result    INTEGER NOT NULL,
  profit_result  INTEGER NOT NULL,
  trust_score    INTEGER NOT NULL,
  mistake_tags   TEXT    NOT NULL DEFAULT '[]',
  strength_tags  TEXT    NOT NULL DEFAULT '[]',
  completed_at   TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  UNIQUE (venture_id, round_number)
);
CREATE INDEX IF NOT EXISTS idx_simlab_round ON simlab_runs (round_number);
CREATE INDEX IF NOT EXISTS idx_simlab_completed ON simlab_runs (completed_at);
