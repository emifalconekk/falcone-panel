export type Env = {
  DB: D1Database;
  BACKUPS: KVNamespace;
  APP_VERSION: string;
  TIMEZONE: string;
  GARMIN_URL?: string;
  GARMIN_KEY?: string;
  OPENGYM_URL?: string;
  OPENGYM_TOKEN?: string;
  ANTHROPIC_API_KEY?: string;
  WEIGHT_TOKEN?: string;
  SETUP_CODE?: string;
  VAPID_PUBLIC_KEY?: string;
  VAPID_PRIVATE_KEY?: string;
  VAPID_SUBJECT?: string;
};

export type AppEnv = { Bindings: Env };
