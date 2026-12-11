-- One row per calendar day (America/Montevideo): sleep, recovery and energy from Garmin.
CREATE TABLE days (
  date TEXT PRIMARY KEY,
  sleep_score INTEGER,
  sleep_seconds INTEGER,
  deep_seconds INTEGER,
  light_seconds INTEGER,
  rem_seconds INTEGER,
  awake_seconds INTEGER,
  sleep_start TEXT,
  sleep_end TEXT,
  hrv_last_night INTEGER,
  hrv_weekly INTEGER,
  hrv_status TEXT,
  hrv_balanced_low INTEGER,
  hrv_balanced_high INTEGER,
  resting_hr INTEGER,
  body_battery_high INTEGER,
  body_battery_low INTEGER,
  body_battery_charged INTEGER,
  calories_total INTEGER,
  calories_active INTEGER,
  steps INTEGER,
  training_status TEXT,
  synced_at TEXT NOT NULL
);

CREATE TABLE activities (
  id TEXT PRIMARY KEY,
  date TEXT NOT NULL,
  start_local TEXT NOT NULL,
  sport TEXT NOT NULL CHECK (sport IN ('run', 'walk', 'strength', 'other')),
  surface TEXT CHECK (surface IN ('street', 'treadmill')),
  name TEXT NOT NULL,
  distance_m REAL,
  duration_s REAL,
  avg_hr INTEGER,
  max_hr INTEGER,
  calories INTEGER,
  elevation_gain REAL,
  training_load REAL,
  aerobic_te REAL,
  feel INTEGER,
  rpe INTEGER,
  temp_c REAL,
  effective_vdot REAL,
  analyzed_at TEXT
);
CREATE INDEX activities_date ON activities (date);

CREATE TABLE gym_sessions (
  id TEXT PRIMARY KEY,
  date TEXT NOT NULL,
  name TEXT NOT NULL,
  sets INTEGER NOT NULL,
  exercises TEXT NOT NULL
);
CREATE INDEX gym_sessions_date ON gym_sessions (date);

CREATE TABLE weights (
  date TEXT PRIMARY KEY,
  kg REAL NOT NULL
);

CREATE TABLE plan_sessions (
  id TEXT PRIMARY KEY,
  date TEXT NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('quality', 'long', 'easy', 'test')),
  title TEXT NOT NULL,
  detail TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'planned' CHECK (status IN ('planned', 'done', 'missed')),
  activity_id TEXT,
  moved_from TEXT
);
CREATE INDEX plan_sessions_date ON plan_sessions (date);

CREATE TABLE goals (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  kind TEXT NOT NULL CHECK (kind IN ('race', 'wake')),
  distance_m REAL,
  target_s INTEGER,
  date TEXT,
  surface TEXT CHECK (surface IN ('street', 'treadmill')),
  wake_time TEXT,
  created_at TEXT NOT NULL
);

CREATE TABLE memory (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  category TEXT NOT NULL,
  text TEXT NOT NULL,
  source TEXT NOT NULL CHECK (source IN ('ai', 'emilio')),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE threads (
  id TEXT PRIMARY KEY,
  kind TEXT NOT NULL CHECK (kind IN ('workout', 'week', 'own')),
  title TEXT NOT NULL,
  ref TEXT,
  unread INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE UNIQUE INDEX threads_ref ON threads (kind, ref) WHERE ref IS NOT NULL;

CREATE TABLE messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  thread_id TEXT NOT NULL REFERENCES threads (id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
  content TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX messages_thread ON messages (thread_id, id);

CREATE TABLE ai_costs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  at TEXT NOT NULL,
  model TEXT NOT NULL,
  purpose TEXT NOT NULL,
  input_tokens INTEGER NOT NULL,
  output_tokens INTEGER NOT NULL,
  cache_read_tokens INTEGER NOT NULL,
  cache_write_tokens INTEGER NOT NULL,
  usd REAL NOT NULL
);

CREATE TABLE settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

CREATE TABLE push_subscriptions (
  endpoint TEXT PRIMARY KEY,
  p256dh TEXT NOT NULL,
  auth TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE credentials (
  id TEXT PRIMARY KEY,
  public_key TEXT NOT NULL,
  counter INTEGER NOT NULL,
  transports TEXT,
  created_at TEXT NOT NULL
);

CREATE TABLE sessions (
  token_hash TEXT PRIMARY KEY,
  expires_at TEXT NOT NULL
);

CREATE TABLE sync_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  at TEXT NOT NULL,
  source TEXT NOT NULL,
  ok INTEGER NOT NULL,
  detail TEXT
);
