-- kbo-monitor MVP PostgreSQL DDL (v0)
-- 목적: 경기/이벤트/순위/리더보드 실시간 조회에 필요한 최소 스키마

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS teams (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code VARCHAR(16) NOT NULL UNIQUE,
  name_ko VARCHAR(64) NOT NULL,
  name_en VARCHAR(64),
  stadium VARCHAR(128),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS players (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id UUID REFERENCES teams(id) ON DELETE SET NULL,
  external_player_id VARCHAR(64),
  name_ko VARCHAR(64) NOT NULL,
  name_en VARCHAR(64),
  primary_position VARCHAR(32),
  jersey_number VARCHAR(8),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (external_player_id)
);

CREATE TABLE IF NOT EXISTS games (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  external_game_id VARCHAR(64) NOT NULL UNIQUE,
  season_year INT NOT NULL,
  game_date DATE NOT NULL,
  game_status VARCHAR(24) NOT NULL, -- scheduled | live | final | cancelled
  stadium VARCHAR(128),
  home_team_id UUID NOT NULL REFERENCES teams(id),
  away_team_id UUID NOT NULL REFERENCES teams(id),
  home_score INT NOT NULL DEFAULT 0,
  away_score INT NOT NULL DEFAULT 0,
  inning_half VARCHAR(8), -- top | bottom
  inning_number INT,
  started_at TIMESTAMPTZ,
  ended_at TIMESTAMPTZ,
  source_name VARCHAR(64) NOT NULL,
  source_fetched_at TIMESTAMPTZ NOT NULL,
  source_latency_ms INT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_games_date_status ON games (game_date, game_status);
CREATE INDEX IF NOT EXISTS idx_games_home_away ON games (home_team_id, away_team_id);

CREATE TABLE IF NOT EXISTS game_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  game_id UUID NOT NULL REFERENCES games(id) ON DELETE CASCADE,
  external_event_id VARCHAR(80) NOT NULL,
  sequence_no INT NOT NULL,
  event_type VARCHAR(32) NOT NULL, -- hit | hr | strikeout | walk | run | pitching_change ...
  inning_number INT NOT NULL,
  inning_half VARCHAR(8) NOT NULL,
  offense_team_id UUID REFERENCES teams(id),
  defense_team_id UUID REFERENCES teams(id),
  batter_player_id UUID REFERENCES players(id),
  pitcher_player_id UUID REFERENCES players(id),
  rbi INT,
  runs_scored INT,
  event_text_ko TEXT,
  occurred_at TIMESTAMPTZ,
  source_fetched_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (game_id, external_event_id),
  UNIQUE (game_id, sequence_no)
);

CREATE INDEX IF NOT EXISTS idx_game_events_game_seq ON game_events (game_id, sequence_no);
CREATE INDEX IF NOT EXISTS idx_game_events_type ON game_events (event_type);

CREATE TABLE IF NOT EXISTS standings_daily (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  season_year INT NOT NULL,
  as_of_date DATE NOT NULL,
  team_id UUID NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  rank INT NOT NULL,
  games_played INT NOT NULL,
  wins INT NOT NULL,
  losses INT NOT NULL,
  draws INT NOT NULL DEFAULT 0,
  win_pct NUMERIC(6,4) NOT NULL,
  games_behind NUMERIC(5,2),
  streak VARCHAR(16),
  recent_10 VARCHAR(16),
  source_name VARCHAR(64) NOT NULL,
  source_fetched_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (as_of_date, team_id)
);

CREATE INDEX IF NOT EXISTS idx_standings_as_of_rank ON standings_daily (as_of_date, rank);

CREATE TABLE IF NOT EXISTS player_stats_daily (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  season_year INT NOT NULL,
  as_of_date DATE NOT NULL,
  player_id UUID NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  team_id UUID REFERENCES teams(id) ON DELETE SET NULL,
  stat_scope VARCHAR(16) NOT NULL, -- batting | pitching
  games_played INT,
  avg NUMERIC(5,3),
  hr INT,
  rbi INT,
  era NUMERIC(5,2),
  wins INT,
  saves INT,
  strikeouts INT,
  whip NUMERIC(5,2),
  source_name VARCHAR(64) NOT NULL,
  source_fetched_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (as_of_date, player_id, stat_scope)
);

CREATE INDEX IF NOT EXISTS idx_player_stats_scope_asof ON player_stats_daily (stat_scope, as_of_date);
CREATE INDEX IF NOT EXISTS idx_player_stats_batting_rank ON player_stats_daily (as_of_date, avg DESC, hr DESC);
CREATE INDEX IF NOT EXISTS idx_player_stats_pitching_rank ON player_stats_daily (as_of_date, era ASC, strikeouts DESC);

CREATE TABLE IF NOT EXISTS source_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source_name VARCHAR(64) NOT NULL,
  job_name VARCHAR(64) NOT NULL,
  run_status VARCHAR(16) NOT NULL, -- success | partial | failed
  fetched_at TIMESTAMPTZ NOT NULL,
  latency_ms INT,
  records_in INT,
  records_out INT,
  error_code VARCHAR(64),
  error_message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_source_logs_source_fetched ON source_logs (source_name, fetched_at DESC);
CREATE INDEX IF NOT EXISTS idx_source_logs_status ON source_logs (run_status, fetched_at DESC);
