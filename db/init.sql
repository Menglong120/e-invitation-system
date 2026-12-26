-- Khmer E-Invitation & ChungDoi Platform PostgreSQL Schema

CREATE TABLE IF NOT EXISTS admin_users (
  id INTEGER PRIMARY KEY DEFAULT 1,
  email TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  name TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  phone TEXT UNIQUE,
  email TEXT UNIQUE,
  telegram_id TEXT UNIQUE,
  telegram_username TEXT,
  telegram_photo_url TEXT,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS site_settings (
  id INTEGER PRIMARY KEY DEFAULT 1,
  data JSONB NOT NULL
);

CREATE TABLE IF NOT EXISTS templates (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  tags JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_new BOOLEAN NOT NULL DEFAULT FALSE,
  is_popular BOOLEAN NOT NULL DEFAULT FALSE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  palette JSONB NOT NULL,
  font_style TEXT NOT NULL DEFAULT 'moul',
  seal_text TEXT NOT NULL DEFAULT '♥',
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS invitations (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  template_id TEXT NOT NULL,
  envelope_image TEXT,
  design JSONB,
  music JSONB,
  status TEXT NOT NULL DEFAULT 'trial',
  cover_mode TEXT DEFAULT 'frame',
  couple_photo_url TEXT,
  agenda JSONB DEFAULT '[]'::jsonb,
  is_bilingual BOOLEAN NOT NULL DEFAULT TRUE,
  secondary_language TEXT NOT NULL DEFAULT 'English',
  groom_name TEXT NOT NULL,
  bride_name TEXT NOT NULL,
  groom_parents TEXT NOT NULL DEFAULT '',
  bride_parents TEXT NOT NULL DEFAULT '',
  wedding_date TEXT NOT NULL,
  ceremony_time TEXT NOT NULL DEFAULT '',
  reception_time TEXT NOT NULL DEFAULT '',
  venue_name TEXT NOT NULL DEFAULT '',
  venue_address TEXT NOT NULL DEFAULT '',
  map_url TEXT NOT NULL DEFAULT '',
  love_story TEXT NOT NULL DEFAULT '',
  greeting_message TEXT NOT NULL DEFAULT '',
  photos JSONB NOT NULL DEFAULT '[]'::jsonb,
  gift_box JSONB NOT NULL DEFAULT '{}'::jsonb,
  rsvp_questions JSONB NOT NULL DEFAULT '{}'::jsonb,
  wishes JSONB NOT NULL DEFAULT '[]'::jsonb,
  views INTEGER NOT NULL DEFAULT 0,
  owner_email TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS guests (
  id TEXT PRIMARY KEY,
  invitation_id TEXT NOT NULL REFERENCES invitations(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  group_name TEXT NOT NULL DEFAULT 'ទូទៅ',
  greeting TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending',
  party_size INTEGER NOT NULL DEFAULT 1,
  need_shuttle BOOLEAN NOT NULL DEFAULT FALSE,
  meal_notes TEXT NOT NULL DEFAULT '',
  song_request TEXT NOT NULL DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_guests_invitation_id ON guests(invitation_id);

CREATE TABLE IF NOT EXISTS pricing_plans (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  price TEXT NOT NULL,
  local_price TEXT NOT NULL DEFAULT '',
  period TEXT NOT NULL DEFAULT '',
  badge TEXT NOT NULL DEFAULT '',
  highlighted BOOLEAN NOT NULL DEFAULT FALSE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  features JSONB NOT NULL DEFAULT '[]'::jsonb,
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS faqs (
  id TEXT PRIMARY KEY,
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS wedding_guides (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  read_time TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL DEFAULT '',
  summary TEXT NOT NULL DEFAULT '',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0
);
