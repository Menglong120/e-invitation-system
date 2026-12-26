-- Migration: Switch user accounts from email to Telegram phone number + Telegram Login
-- Run this once in Supabase Dashboard -> SQL Editor

ALTER TABLE public.users
  ALTER COLUMN email DROP NOT NULL,
  ADD COLUMN IF NOT EXISTS phone TEXT UNIQUE,
  ADD COLUMN IF NOT EXISTS telegram_id TEXT UNIQUE,
  ADD COLUMN IF NOT EXISTS telegram_username TEXT,
  ADD COLUMN IF NOT EXISTS telegram_photo_url TEXT;

NOTIFY pgrst, 'reload schema';
