import { NextResponse } from 'next/server';
import { loadDb, saveDb, slugify, verifyAdminRequest, verifyUserRequest } from '@/lib/db';
import type { Invitation } from '@/types';

export const dynamic = 'force-dynamic';

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const adminSession = verifyAdminRequest(req);
  const userSession = verifyUserRequest(req);
  if (!userSession && !adminSession) {
    return NextResponse.json({ error: 'សូមចូលប្រព័ន្ធជាមុនសិន' }, { status: 401 });
  }

  const { id } = await params;
  const db = await loadDb();
  const idx = db.invitations.findIndex((i) => i.id === id);
  if (idx === -1) return NextResponse.json({ error: 'រកមិនឃើញធៀបការ' }, { status: 404 });

  const patch = (await req.json().catch(() => ({}))) as Partial<Invitation>;
  const existing = db.invitations[idx];

  // Security: Only Admin tokens may modify payment status or view counters.
  const safePatch: Partial<Invitation> = adminSession
    ? patch
    : (() => {
        const { status: _blockedStatus, views: _blockedViews, ...rest } = patch;
        return rest;
      })();

  const updated: Invitation = {
    ...existing,
    ...safePatch,
    id: existing.id,
    status: adminSession && safePatch.status ? safePatch.status : existing.status,
    views: adminSession && typeof safePatch.views === 'number' ? safePatch.views : existing.views,
    slug: safePatch.slug ? slugify(safePatch.slug) : existing.slug,
    updatedAt: new Date().toISOString(),
  };
  db.invitations[idx] = updated;
  await saveDb(db);
  return NextResponse.json(updated);
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const adminSession = verifyAdminRequest(req);
  const userSession = verifyUserRequest(req);
  if (!userSession && !adminSession) {
    return NextResponse.json({ error: 'សូមចូលប្រព័ន្ធជាមុនសិន' }, { status: 401 });
  }
  const { id } = await params;
  const db = await loadDb();
  db.invitations = db.invitations.filter((i) => i.id !== id);
  db.guests = db.guests.filter((g) => g.invitationId !== id);
  await saveDb(db);
  return NextResponse.json({ ok: true });
}
