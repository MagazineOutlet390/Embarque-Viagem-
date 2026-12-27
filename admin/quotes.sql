CREATE TABLE IF NOT EXISTS quotes (
  id TEXT PRIMARY KEY,
  source TEXT NOT NULL CHECK(source IN ('simulation','portal')),
  data TEXT NOT NULL CHECK(json_valid(data)),
  stage TEXT NOT NULL DEFAULT 'new' CHECK(stage IN ('new','working','sent','won','closed')),
  version INTEGER NOT NULL DEFAULT 1,
  created TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  modified TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS quotes_stage_created ON quotes(stage,created);
