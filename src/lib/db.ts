import crypto from 'node:crypto';
import { Pool, type PoolClient } from 'pg';
import type {
  Database,
  FaqItem,
  Guest,
  Invitation,
  PricingPlan,
  SiteSettings,
  UserAccount,
  WeddingGuide,
  WeddingTemplate,
} from '@/types';
import { createSeedData } from './seedData';

const DATABASE_URL =
  process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/khmer_einv';

const AUTH_SECRET = process.env.AUTH_SECRET || 'khmer-e-invitation-change-me-in-prod';

interface AdminSession {
  role: 'admin';
  email: string;
  name: string;
  exp: number;
}

interface UserSession {
  role: 'user';
  id: string;
  email: string;
  name: string;
  exp: number;
}

const globalForPg = globalThis as unknown as {
  __pgPool?: Pool;
  __pgInitialized?: Promise<void>;
};

export function getPool(): Pool {
  if (!globalForPg.__pgPool) {
    globalForPg.__pgPool = new Pool({
      connectionString: DATABASE_URL,
      max: 10,
    });
  }
  return globalForPg.__pgPool;
}

const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS admin_users (
  id INTEGER PRIMARY KEY DEFAULT 1,
  email TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  name TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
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
`;

async function writeFullDatabase(client: PoolClient, data: Database): Promise<void> {
  await client.query(
    `INSERT INTO admin_users (id, email, password_hash, name)
     VALUES (1, $1, $2, $3)
     ON CONFLICT (id) DO UPDATE
     SET email = EXCLUDED.email, password_hash = EXCLUDED.password_hash, name = EXCLUDED.name`,
    [data.admin.email, data.admin.passwordHash, data.admin.name]
  );

  await client.query(
    `INSERT INTO site_settings (id, data)
     VALUES (1, $1::jsonb)
     ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data`,
    [JSON.stringify(data.settings)]
  );

  // Sync users
  await client.query('DELETE FROM users');
  for (const u of data.users || []) {
    await client.query(
      `INSERT INTO users (id, name, email, password_hash, created_at)
       VALUES ($1, $2, $3, $4, $5)`,
      [u.id, u.name, u.email, u.passwordHash, u.createdAt || new Date().toISOString()]
    );
  }

  // Sync templates
  await client.query('DELETE FROM templates');
  for (let i = 0; i < data.templates.length; i++) {
    const t = data.templates[i];
    await client.query(
      `INSERT INTO templates
       (id, name, category, description, tags, is_new, is_popular, is_active, palette, font_style, seal_text, sort_order)
       VALUES ($1,$2,$3,$4,$5::jsonb,$6,$7,$8,$9::jsonb,$10,$11,$12)`,
      [
        t.id,
        t.name,
        t.category,
        t.description || '',
        JSON.stringify(t.tags || []),
        Boolean(t.isNew),
        Boolean(t.isPopular),
        Boolean(t.isActive),
        JSON.stringify(t.palette),
        t.fontStyle || 'moul',
        t.sealText || '♥',
        i,
      ]
    );
  }

  // Sync invitations & guests
  await client.query('DELETE FROM guests');
  await client.query('DELETE FROM invitations');
  const invIds = new Set<string>();
  for (const inv of data.invitations) {
    invIds.add(inv.id);
    await client.query(
      `INSERT INTO invitations
       (id, slug, template_id, envelope_image, design, music, status, cover_mode, couple_photo_url,
        agenda, is_bilingual, secondary_language, groom_name, bride_name, groom_parents, bride_parents,
        wedding_date, ceremony_time, reception_time, venue_name, venue_address, map_url, love_story,
        greeting_message, photos, gift_box, rsvp_questions, wishes, views, owner_email, created_at, updated_at)
       VALUES
       ($1,$2,$3,$4,$5::jsonb,$6::jsonb,$7,$8,$9,$10::jsonb,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24,$25::jsonb,$26::jsonb,$27::jsonb,$28::jsonb,$29,$30,$31,$32)`,
      [
        inv.id,
        inv.slug,
        inv.templateId,
        inv.envelopeImage || null,
        inv.design ? JSON.stringify(inv.design) : null,
        inv.music ? JSON.stringify(inv.music) : null,
        inv.status || 'trial',
        inv.coverMode || 'frame',
        inv.couplePhotoUrl || null,
        JSON.stringify(inv.agenda || []),
        Boolean(inv.isBilingual),
        inv.secondaryLanguage || 'English',
        inv.groomName,
        inv.brideName,
        inv.groomParents || '',
        inv.brideParents || '',
        inv.weddingDate || '',
        inv.ceremonyTime || '',
        inv.receptionTime || '',
        inv.venueName || '',
        inv.venueAddress || '',
        inv.mapUrl || '',
        inv.loveStory || '',
        inv.greetingMessage || '',
        JSON.stringify(inv.photos || []),
        JSON.stringify(inv.giftBox || {}),
        JSON.stringify(inv.rsvpQuestions || {}),
        JSON.stringify(inv.wishes || []),
        Number(inv.views) || 0,
        inv.ownerEmail || '',
        inv.createdAt || new Date().toISOString(),
        inv.updatedAt || new Date().toISOString(),
      ]
    );
  }

  for (const g of data.guests) {
    if (!invIds.has(g.invitationId)) continue;
    await client.query(
      `INSERT INTO guests
       (id, invitation_id, name, group_name, greeting, status, party_size, need_shuttle, meal_notes, song_request, updated_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)`,
      [
        g.id,
        g.invitationId,
        g.name,
        g.group || 'ទូទៅ',
        g.greeting || '',
        g.status || 'pending',
        Number(g.partySize) || 1,
        Boolean(g.needShuttle),
        g.mealNotes || '',
        g.songRequest || '',
        g.updatedAt || new Date().toISOString(),
      ]
    );
  }

  // Sync pricing
  await client.query('DELETE FROM pricing_plans');
  for (let i = 0; i < data.pricing.length; i++) {
    const plan = data.pricing[i];
    await client.query(
      `INSERT INTO pricing_plans (id, name, price, local_price, period, badge, highlighted, is_active, features, sort_order)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9::jsonb,$10)`,
      [
        plan.id,
        plan.name,
        plan.price,
        plan.localPrice || '',
        plan.period || '',
        plan.badge || '',
        Boolean(plan.highlighted),
        Boolean(plan.isActive),
        JSON.stringify(plan.features || []),
        i,
      ]
    );
  }

  // Sync faqs
  await client.query('DELETE FROM faqs');
  for (let i = 0; i < data.faqs.length; i++) {
    const faq = data.faqs[i];
    await client.query(
      `INSERT INTO faqs (id, question, answer, is_active, sort_order)
       VALUES ($1,$2,$3,$4,$5)`,
      [faq.id, faq.question, faq.answer, Boolean(faq.isActive), i]
    );
  }

  // Sync guides
  await client.query('DELETE FROM wedding_guides');
  for (let i = 0; i < data.guides.length; i++) {
    const g = data.guides[i];
    await client.query(
      `INSERT INTO wedding_guides (id, title, read_time, category, summary, is_active, sort_order)
       VALUES ($1,$2,$3,$4,$5,$6,$7)`,
      [g.id, g.title, g.readTime || '', g.category || '', g.summary || '', Boolean(g.isActive), i]
    );
  }
}

async function ensureInitialized(): Promise<void> {
  if (!globalForPg.__pgInitialized) {
    globalForPg.__pgInitialized = (async () => {
      try {
        const pool = getPool();
        await pool.query(SCHEMA_SQL);
        const { rows } = await pool.query('SELECT COUNT(*)::int AS count FROM site_settings');
        if ((rows[0]?.count ?? 0) === 0) {
          const client = await pool.connect();
          try {
            await client.query('BEGIN');
            await writeFullDatabase(client, createSeedData());
            await client.query('COMMIT');
          } catch (err) {
            await client.query('ROLLBACK');
            throw err;
          } finally {
            client.release();
          }
        }
      } catch (err) {
        // Clear cached promise so next request retries once Postgres is up
        globalForPg.__pgInitialized = undefined;
        throw err;
      }
    })();
  }
  return globalForPg.__pgInitialized;
}

export async function loadDb(): Promise<Database> {
  await ensureInitialized();
  const pool = getPool();

  const [
    adminRes,
    usersRes,
    settingsRes,
    templatesRes,
    invRes,
    guestsRes,
    pricingRes,
    faqsRes,
    guidesRes,
  ] = await Promise.all([
    pool.query('SELECT email, password_hash, name FROM admin_users WHERE id = 1'),
    pool.query('SELECT id, name, email, password_hash, created_at FROM users ORDER BY created_at DESC'),
    pool.query('SELECT data FROM site_settings WHERE id = 1'),
    pool.query('SELECT * FROM templates ORDER BY sort_order ASC'),
    pool.query('SELECT * FROM invitations ORDER BY created_at DESC'),
    pool.query('SELECT * FROM guests ORDER BY updated_at DESC'),
    pool.query('SELECT * FROM pricing_plans ORDER BY sort_order ASC'),
    pool.query('SELECT * FROM faqs ORDER BY sort_order ASC'),
    pool.query('SELECT * FROM wedding_guides ORDER BY sort_order ASC'),
  ]);

  const seed = createSeedData();
  const adminRow = adminRes.rows[0];
  const settingsRow = settingsRes.rows[0];

  const users: UserAccount[] = usersRes.rows.map((r) => ({
    id: r.id,
    name: r.name,
    email: r.email,
    passwordHash: r.password_hash,
    createdAt: new Date(r.created_at).toISOString(),
  }));

  const templates: WeddingTemplate[] = templatesRes.rows.map((r) => ({
    id: r.id,
    name: r.name,
    category: r.category,
    description: r.description,
    tags: r.tags || [],
    isNew: Boolean(r.is_new),
    isPopular: Boolean(r.is_popular),
    isActive: Boolean(r.is_active),
    palette: r.palette,
    fontStyle: r.font_style === 'script' ? 'script' : 'moul',
    sealText: r.seal_text,
  }));

  const invitations: Invitation[] = invRes.rows.map((r) => ({
    id: r.id,
    slug: r.slug,
    templateId: r.template_id,
    envelopeImage: r.envelope_image || undefined,
    design: r.design || undefined,
    music: r.music || undefined,
    status: r.status,
    coverMode: r.cover_mode || 'frame',
    couplePhotoUrl: r.couple_photo_url || undefined,
    agenda: r.agenda || [],
    isBilingual: Boolean(r.is_bilingual),
    secondaryLanguage: r.secondary_language,
    groomName: r.groom_name,
    brideName: r.bride_name,
    groomParents: r.groom_parents,
    brideParents: r.bride_parents,
    weddingDate: r.wedding_date,
    ceremonyTime: r.ceremony_time,
    receptionTime: r.reception_time,
    venueName: r.venue_name,
    venueAddress: r.venue_address,
    mapUrl: r.map_url,
    loveStory: r.love_story,
    greetingMessage: r.greeting_message,
    photos: r.photos || [],
    giftBox: r.gift_box || {
      enabled: false,
      bankName: '',
      accountName: '',
      accountNumber: '',
      note: '',
    },
    rsvpQuestions: r.rsvp_questions || {
      askShuttle: true,
      askMealNotes: true,
      askSongRequest: true,
    },
    wishes: r.wishes || [],
    views: Number(r.views) || 0,
    ownerEmail: r.owner_email,
    createdAt: new Date(r.created_at).toISOString(),
    updatedAt: new Date(r.updated_at).toISOString(),
  }));

  const guests: Guest[] = guestsRes.rows.map((r) => ({
    id: r.id,
    invitationId: r.invitation_id,
    name: r.name,
    group: r.group_name,
    greeting: r.greeting,
    status: r.status,
    partySize: Number(r.party_size) || 1,
    needShuttle: Boolean(r.need_shuttle),
    mealNotes: r.meal_notes,
    songRequest: r.song_request,
    updatedAt: new Date(r.updated_at).toISOString(),
  }));

  const pricing: PricingPlan[] = pricingRes.rows.map((r) => ({
    id: r.id,
    name: r.name,
    price: r.price,
    localPrice: r.local_price,
    period: r.period,
    badge: r.badge,
    highlighted: Boolean(r.highlighted),
    isActive: Boolean(r.is_active),
    features: r.features || [],
  }));

  const faqs: FaqItem[] = faqsRes.rows.map((r) => ({
    id: r.id,
    question: r.question,
    answer: r.answer,
    isActive: Boolean(r.is_active),
  }));

  const guides: WeddingGuide[] = guidesRes.rows.map((r) => ({
    id: r.id,
    title: r.title,
    readTime: r.read_time,
    category: r.category,
    summary: r.summary,
    isActive: Boolean(r.is_active),
  }));

  return {
    admin: adminRow
      ? { email: adminRow.email, passwordHash: adminRow.password_hash, name: adminRow.name }
      : seed.admin,
    users,
    settings: (settingsRow?.data as SiteSettings) || seed.settings,
    templates,
    invitations,
    guests,
    pricing,
    faqs,
    guides,
  };
}

export async function saveDb(data: Database): Promise<void> {
  await ensureInitialized();
  const pool = getPool();
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await writeFullDatabase(client, data);
    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

export async function resetDb(): Promise<Database> {
  const seed = createSeedData();
  await saveDb(seed);
  return seed;
}

export function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function slugify(text: string): string {
  return (
    String(text || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || `wedding-${Date.now().toString(36)}`
  );
}

// ---------- STATELESS HMAC-SHA256 SIGNED TOKENS (Docker & Multi-Instance Safe) ----------
function signPayload(payload: object): string {
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', AUTH_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyToken<T extends { exp: number }>(token: string | null): T | null {
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', AUTH_SECRET).update(encoded).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as T;
    if (typeof parsed.exp !== 'number' || parsed.exp < Date.now()) return null;
    return parsed;
  } catch {
    return null;
  }
}

const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

export function createAdminSession(email: string, name: string): string {
  return signPayload({ role: 'admin', email, name, exp: Date.now() + SESSION_TTL_MS });
}

export function verifyAdminRequest(req: Request): AdminSession | null {
  const parsed = verifyToken<AdminSession>(req.headers.get('x-admin-token'));
  return parsed?.role === 'admin' ? parsed : null;
}

export function revokeAdminToken(_req: Request): void {
  // Stateless token is cleared client-side on logout
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 32).toString('hex');
  return `scrypt:${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  if (!stored.startsWith('scrypt:')) {
    return password === stored;
  }
  const [, salt, expectedHex] = stored.split(':');
  if (!salt || !expectedHex) return false;
  const derived = crypto.scryptSync(password, salt, 32);
  const expected = Buffer.from(expectedHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

export function createUserSession(user: { id: string; email: string; name: string }): string {
  return signPayload({
    role: 'user',
    id: user.id,
    email: user.email,
    name: user.name,
    exp: Date.now() + SESSION_TTL_MS,
  });
}

export function verifyUserRequest(req: Request): UserSession | null {
  const parsed = verifyToken<UserSession>(req.headers.get('x-user-token'));
  return parsed?.role === 'user' ? parsed : null;
}

export function revokeUserToken(_req: Request): void {
  // Stateless token is cleared client-side on logout
}
