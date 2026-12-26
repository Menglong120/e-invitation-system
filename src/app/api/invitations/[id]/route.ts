import { NextResponse } from 'next/server';
import { loadDb, saveDb, slugify, verifyAdminRequest, verifyUserRequest } from '@/lib/db';
import type { Invitation } from '@/types';

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!verifyUserRequest(req) && !verifyAdminRequest(req)) {
    return NextResponse.json({ error: 'សូមចូលប្រព័ន្ធជាមុនសិន' }, { status: 401 });
  }
  const { id } = await params;
  const db = await loadDb();
  const idx = db.invitations.findIndex((i) => i.id === id);
  if (idx === -1) return NextResponse.json({ error: 'រកមិនឃើញធៀបការ' }, { status: 404 });

  const patch = (await req.json().catch(() => ({}))) as Partial<Invitation>;
  const existing = db.invitations[idx];
  const updated: Invitation = {
    ...existing,
    ...patch,
    id: existing.id,
    slug: patch.slug ? slugify(patch.slug) : existing.slug,
    updatedAt: new Date().toISOString(),
  };
  db.invitations[idx] = updated;
  await saveDb(db);
  return NextResponse.json(updated);
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!verifyUserRequest(req) && !verifyAdminRequest(req)) {
    return NextResponse.json({ error: 'សូមចូលប្រព័ន្ធជាមុនសិន' }, { status: 401 });
  }
  const { id } = await params;
  const db = await loadDb();
  db.invitations = db.invitations.filter((i) => i.id !== id);
  db.guests = db.guests.filter((g) => g.invitationId !== id);
  await saveDb(db);
  return NextResponse.json({ ok: true });
}
