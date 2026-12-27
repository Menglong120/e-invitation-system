import crypto from 'node:crypto';
import type { SupabaseClient } from '@supabase/supabase-js';
import type {
  Database,
  FaqItem,
  Guest,
  Invitation,
  PricingPlan,
  PublicUser,
  SiteSettings,
  UserAccount,
  WeddingGuide,
  WeddingTemplate,
} from '@/types';
import { createSeedData } from './seedData';
import { getSupabaseAdmin } from './supabase/server';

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
  phone: string;
  name: string;
  telegramUsername?: string;
  exp: number;
}

const globalForDb = globalThis as unknown as {
  __supabaseInitialized?: Promise<void>;
  __supabaseSaveQueue?: Promise<void>;
};

async function syncTable(
  supabase: SupabaseClient,
  table: string,
  rows: Array<Record<string, unknown>>
): Promise<void> {
  const { data: existing, error: fetchErr } = await supabase.from(table).select('id');
  if (fetchErr) {
    throw new Error(`[supabase:${table}] failed to read existing ids: ${fetchErr.message}`);
  }

  const nextIds = new Set(rows.map((r) => String(r.id)));
  const removedIds = (existing || [])
    .map((r) => String((r as { id: string }).id))
    .filter((id) => !nextIds.has(id));

  if (removedIds.length > 0) {
    const { error: delErr } = await supabase.from(table).delete().in('id', removedIds);
    if (delErr) {
      throw new Error(`[supabase:${table}] failed to delete removed rows: ${delErr.message}`);
    }
  }

  if (rows.length > 0) {
    const { error: upsertErr } = await supabase.from(table).upsert(rows, { onConflict: 'id' });
    if (upsertErr) {
      throw new Error(`[supabase:${table}] failed to upsert rows: ${upsertErr.message}`);
    }
  }
}

async function writeFullDatabase(supabase: SupabaseClient, data: Database): Promise<void> {
  const { error: adminErr } = await supabase.from('admin_users').upsert(
    {
      id: 1,
      email: data.admin.email,
      password_hash: ensurePasswordHashed(data.admin.passwordHash),
      name: data.admin.name,
    },
    { onConflict: 'id' }
  );
  if (adminErr) {
    throw new Error(`[supabase:admin_users] upsert failed: ${adminErr.message}`);
  }

  const { error: settingsErr } = await supabase.from('site_settings').upsert(
    {
      id: 1,
      data: data.settings,
    },
    { onConflict: 'id' }
  );
  if (settingsErr) {
    throw new Error(`[supabase:site_settings] upsert failed: ${settingsErr.message}`);
  }

  // Sync users
  const userRows = (data.users || []).map((u) => ({
    id: u.id,
    name: u.name,
    phone: u.phone ? normalizePhone(u.phone) : null,
    email: u.email || null,
    telegram_id: u.telegramId || null,
    telegram_username: u.telegramUsername || null,
    telegram_photo_url: u.telegramPhotoUrl || null,
    password_hash: ensurePasswordHashed(u.passwordHash),
    created_at: u.createdAt || new Date().toISOString(),
  }));
  await syncTable(supabase, 'users', userRows);

  // Sync templates
  const templateRows = data.templates.map((t, i) => ({
    id: t.id,
    name: t.name,
    category: t.category,
    description: t.description || '',
    tags: t.tags || [],
    is_new: Boolean(t.isNew),
    is_popular: Boolean(t.isPopular),
    is_active: Boolean(t.isActive),
    palette: t.palette,
    font_style: t.fontStyle || 'moul',
    seal_text: t.sealText || '♥',
    sort_order: i,
  }));
  await syncTable(supabase, 'templates', templateRows);

  // Sync invitations & guests (respecting guests.invitation_id foreign key)
  const invIds = new Set(data.invitations.map((inv) => inv.id));
  const validGuestRows = data.guests
    .filter((g) => invIds.has(g.invitationId))
    .map((g) => ({
      id: g.id,
      invitation_id: g.invitationId,
      name: g.name,
      group_name: g.group || 'ទូទៅ',
      greeting: g.greeting || '',
      status: g.status || 'pending',
      party_size: Number(g.partySize) || 1,
      need_shuttle: Boolean(g.needShuttle),
      meal_notes: g.mealNotes || '',
      song_request: g.songRequest || '',
      updated_at: g.updatedAt || new Date().toISOString(),
    }));

  // Remove stale guests first
  const { data: existingGuests, error: existingGuestsErr } = await supabase
    .from('guests')
    .select('id');
  if (existingGuestsErr) {
    throw new Error(`[supabase:guests] failed to read existing ids: ${existingGuestsErr.message}`);
  }
  const nextGuestIds = new Set(validGuestRows.map((g) => g.id));
  const removedGuestIds = (existingGuests || [])
    .map((g) => String((g as { id: string }).id))
    .filter((id) => !nextGuestIds.has(id));
  if (removedGuestIds.length > 0) {
    const { error: delGuestsErr } = await supabase
      .from('guests')
      .delete()
      .in('id', removedGuestIds);
    if (delGuestsErr) {
      throw new Error(`[supabase:guests] failed to delete removed rows: ${delGuestsErr.message}`);
    }
  }

  const invitationRows = data.invitations.map((inv) => ({
    id: inv.id,
    slug: inv.slug,
    template_id: inv.templateId,
    envelope_image: inv.envelopeImage || null,
    design: inv.design ?? null,
    music: inv.music ?? null,
    status: inv.status || 'trial',
    cover_mode: inv.coverMode || 'frame',
    couple_photo_url: inv.couplePhotoUrl || null,
    agenda: inv.agenda || [],
    is_bilingual: Boolean(inv.isBilingual),
    secondary_language: inv.secondaryLanguage || 'English',
    groom_name: inv.groomName,
    bride_name: inv.brideName,
    groom_parents: inv.groomParents || '',
    bride_parents: inv.brideParents || '',
    wedding_date: inv.weddingDate || '',
    ceremony_time: inv.ceremonyTime || '',
    reception_time: inv.receptionTime || '',
    venue_name: inv.venueName || '',
    venue_address: inv.venueAddress || '',
    map_url: inv.mapUrl || '',
    love_story: inv.loveStory || '',
    greeting_message: inv.greetingMessage || '',
    photos: inv.photos || [],
    gift_box: inv.giftBox || {},
    rsvp_questions: inv.rsvpQuestions || {},
    wishes: inv.wishes || [],
    views: Number(inv.views) || 0,
    owner_email: inv.ownerEmail || '',
    created_at: inv.createdAt || new Date().toISOString(),
    updated_at: inv.updatedAt || new Date().toISOString(),
  }));
  await syncTable(supabase, 'invitations', invitationRows);

  if (validGuestRows.length > 0) {
    const { error: upsertGuestsErr } = await supabase
      .from('guests')
      .upsert(validGuestRows, { onConflict: 'id' });
    if (upsertGuestsErr) {
      throw new Error(`[supabase:guests] failed to upsert rows: ${upsertGuestsErr.message}`);
    }
  }

  // Sync pricing plans
  const pricingRows = data.pricing.map((plan, i) => ({
    id: plan.id,
    name: plan.name,
    price: plan.price,
    local_price: plan.localPrice || '',
    period: plan.period || '',
    badge: plan.badge || '',
    highlighted: Boolean(plan.highlighted),
    is_active: Boolean(plan.isActive),
    features: plan.features || [],
    sort_order: i,
  }));
  await syncTable(supabase, 'pricing_plans', pricingRows);

  // Sync FAQs
  const faqRows = data.faqs.map((faq, i) => ({
    id: faq.id,
    question: faq.question,
    answer: faq.answer,
    is_active: Boolean(faq.isActive),
    sort_order: i,
  }));
  await syncTable(supabase, 'faqs', faqRows);

  // Sync wedding guides
  const guideRows = data.guides.map((g, i) => ({
    id: g.id,
    title: g.title,
    read_time: g.readTime || '',
    category: g.category || '',
    summary: g.summary || '',
    is_active: Boolean(g.isActive),
    sort_order: i,
  }));
  await syncTable(supabase, 'wedding_guides', guideRows);
}

async function ensureInitialized(): Promise<void> {
  if (!globalForDb.__supabaseInitialized) {
    globalForDb.__supabaseInitialized = (async () => {
      try {
        const supabase = getSupabaseAdmin();
        const autoSeed = process.env.DATABASE_AUTO_SEED?.toLowerCase() !== 'false';
        if (!autoSeed) return;

        const { count, error } = await supabase
          .from('site_settings')
          .select('id', { count: 'exact', head: true });

        if (error) {
          throw new Error(`[supabase:site_settings] initialization check failed: ${error.message}`);
        }

        if ((count ?? 0) === 0) {
          await writeFullDatabase(supabase, createSeedData());
        }
      } catch (err) {
        globalForDb.__supabaseInitialized = undefined;
        throw err;
      }
    })();
  }
  return globalForDb.__supabaseInitialized;
}

export async function checkDbHealth(): Promise<void> {
  const supabase = getSupabaseAdmin();
  const { error } = await supabase
    .from('site_settings')
    .select('id', { count: 'exact', head: true });
  if (error) {
    throw new Error(error.message);
  }
}

export async function loadDb(): Promise<Database> {
  await ensureInitialized();
  const supabase = getSupabaseAdmin();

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
    supabase.from('admin_users').select('email, password_hash, name').eq('id', 1).maybeSingle(),
    supabase.from('users').select('*').order('created_at', { ascending: false }),
    supabase.from('site_settings').select('data').eq('id', 1).maybeSingle(),
    supabase.from('templates').select('*').order('sort_order', { ascending: true }),
    supabase.from('invitations').select('*').order('created_at', { ascending: false }),
    supabase.from('guests').select('*').order('updated_at', { ascending: false }),
    supabase.from('pricing_plans').select('*').order('sort_order', { ascending: true }),
    supabase.from('faqs').select('*').order('sort_order', { ascending: true }),
    supabase.from('wedding_guides').select('*').order('sort_order', { ascending: true }),
  ]);

  const errors = [
    ['admin_users', adminRes.error],
    ['users', usersRes.error],
    ['site_settings', settingsRes.error],
    ['templates', templatesRes.error],
    ['invitations', invRes.error],
    ['guests', guestsRes.error],
    ['pricing_plans', pricingRes.error],
    ['faqs', faqsRes.error],
    ['wedding_guides', guidesRes.error],
  ].filter(([, err]) => Boolean(err));

  if (errors.length > 0) {
    const details = errors
      .map(([table, err]) => `${String(table)}: ${(err as { message: string }).message}`)
      .join('; ');
    throw new Error(`Failed to load data from Supabase (${details})`);
  }

  const seed = createSeedData();
  const adminRow = adminRes.data;
  const settingsRow = settingsRes.data;

  const users: UserAccount[] = (usersRes.data || []).map((r) => ({
    id: r.id,
    name: r.name,
    phone: r.phone || '',
    email: r.email || undefined,
    telegramId: r.telegram_id || undefined,
    telegramUsername: r.telegram_username || undefined,
    telegramPhotoUrl: r.telegram_photo_url || undefined,
    passwordHash: r.password_hash,
    createdAt: new Date(r.created_at).toISOString(),
  }));

  const templates: WeddingTemplate[] = (templatesRes.data || []).map((r) => ({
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

  const invitations: Invitation[] = (invRes.data || []).map((r) => ({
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

  const guests: Guest[] = (guestsRes.data || []).map((r) => ({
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

  const pricing: PricingPlan[] = (pricingRes.data || []).map((r) => ({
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

  const faqs: FaqItem[] = (faqsRes.data || []).map((r) => ({
    id: r.id,
    question: r.question,
    answer: r.answer,
    isActive: Boolean(r.is_active),
  }));

  const guides: WeddingGuide[] = (guidesRes.data || []).map((r) => ({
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

export async function incrementInvitationViews(id: string, views: number): Promise<void> {
  const supabase = getSupabaseAdmin();
  const { error } = await supabase.from('invitations').update({ views }).eq('id', id);
  if (error) {
    console.error('[supabase:invitations] failed to increment views:', error.message);
  }
}

export async function updateInvitationStatusDirect(
  id: string,
  status: Invitation['status']
): Promise<string> {
  const supabase = getSupabaseAdmin();
  const updatedAt = new Date().toISOString();
  const { error } = await supabase
    .from('invitations')
    .update({ status, updated_at: updatedAt })
    .eq('id', id);
  if (error) {
    throw new Error(`[supabase:invitations] failed to update status: ${error.message}`);
  }
  return updatedAt;
}

export async function saveDb(data: Database): Promise<void> {
  await ensureInitialized();
  const supabase = getSupabaseAdmin();

  const previous = globalForDb.__supabaseSaveQueue ?? Promise.resolve();
  const current = previous.catch(() => {}).then(() => writeFullDatabase(supabase, data));
  globalForDb.__supabaseSaveQueue = current;
  return current;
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

export function ensurePasswordHashed(passwordOrHash: string): string {
  return passwordOrHash.startsWith('scrypt:') ? passwordOrHash : hashPassword(passwordOrHash);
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

export function normalizePhone(raw: string): string {
  const cleaned = String(raw || '')
    .trim()
    .replace(/[\s\-().]/g, '');
  if (!cleaned) return '';

  const hasPlus = cleaned.startsWith('+');
  const digits = cleaned.replace(/\D/g, '');
  if (!digits) return '';

  // Normalize Cambodia numbers: 012345678 / 85512345678 / +855012345678 -> +85512345678
  if (digits.startsWith('8550') && digits.length >= 12) {
    return `+855${digits.slice(4)}`;
  }
  if (digits.startsWith('855') && digits.length >= 11) {
    return `+${digits}`;
  }
  if (!hasPlus && digits.startsWith('0') && digits.length >= 8 && digits.length <= 10) {
    return `+855${digits.slice(1)}`;
  }
  return hasPlus ? `+${digits}` : digits;
}

export function isValidPhone(raw: string): boolean {
  const digits = normalizePhone(raw).replace(/\D/g, '');
  return digits.length >= 8 && digits.length <= 15;
}

export function toPublicUser(user: UserAccount): PublicUser {
  return {
    id: user.id,
    name: user.name,
    phone: user.phone || '',
    telegramId: user.telegramId,
    telegramUsername: user.telegramUsername,
    telegramPhotoUrl: user.telegramPhotoUrl,
    createdAt: user.createdAt,
  };
}

export function createUserSession(user: {
  id: string;
  phone: string;
  name: string;
  telegramUsername?: string;
}): string {
  return signPayload({
    role: 'user',
    id: user.id,
    phone: user.phone,
    name: user.name,
    telegramUsername: user.telegramUsername,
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
