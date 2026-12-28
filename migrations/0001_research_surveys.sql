-- BizLab research surveys (Cloudflare D1 / SQLite).
-- Anonymous by design: no names, emails, IP addresses or user agents are stored.
-- respondent_id is a random UUID made in the visitor's browser.

CREATE TABLE IF NOT EXISTS survey_responses (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  theme_id       TEXT    NOT NULL,
  respondent_id  TEXT    NOT NULL,
  question_id    TEXT    NOT NULL,
  construct      TEXT    NOT NULL,
  response_value TEXT    NOT NULL,
  answered_at    TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  UNIQUE (theme_id, respondent_id, question_id)
);
CREATE INDEX IF NOT EXISTS idx_responses_theme_resp ON survey_responses (theme_id, respondent_id);

-- Research paper repository: one row per respondent per theme.
-- is_complete = 1 once every item of the theme is answered by an eligible respondent;
-- full_record_json then holds the frozen record {construct: value}.
CREATE TABLE IF NOT EXISTS survey_completions (
  theme_id         TEXT    NOT NULL,
  respondent_id    TEXT    NOT NULL,
  sector           TEXT,
  region           TEXT,
  total_items      INTEGER NOT NULL DEFAULT 0,
  is_complete      INTEGER NOT NULL DEFAULT 0,
  completed_at     TEXT,
  full_record_json TEXT,
  PRIMARY KEY (theme_id, respondent_id)
);
CREATE INDEX IF NOT EXISTS idx_completions_theme_done ON survey_completions (theme_id, is_complete);

-- Printable template usage: anonymous daily counters only.
CREATE TABLE IF NOT EXISTS template_usage (
  template_id TEXT    NOT NULL,
  day         TEXT    NOT NULL,
  uses        INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (template_id, day)
);
