import { NextResponse } from 'next/server';
import {
  loadDb,
  saveDb,
  updateInvitationStatusDirect,
  verifyAdminRequest,
} from '@/lib/db';
import type { Invitation } from '@/types';

export const dynamic = 'force-dynamic';

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!verifyAdminRequest(req)) {
    return NextResponse.json({ error: 'ត្រូវការការចូលប្រើរបស់ Admin' }, { status: 401 });
  }
  const { id } = await params;
  const patch = (await req.json().catch(() => ({}))) as Partial<Invitation>;

  // Fast-path single-row update when Admin changes invitation status (e.g. trial -> paid)
  const keys = Object.keys(patch);
  if (keys.length === 1 && keys[0] === 'status' && patch.status) {
    const updatedAt = await updateInvitationStatusDirect(id, patch.status);
    return NextResponse.json({ id, status: patch.status, updatedAt });
  }

  const db = await loadDb();
  const idx = db.invitations.findIndex((i) => i.id === id);
  if (idx === -1) return NextResponse.json({ error: 'រកមិនឃើញធៀបការ' }, { status: 404 });

  db.invitations[idx] = {
    ...db.invitations[idx],
    ...patch,
    id: db.invitations[idx].id,
    updatedAt: new Date().toISOString(),
  };
  await saveDb(db);
  return NextResponse.json(db.invitations[idx]);
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!verifyAdminRequest(req)) {
    return NextResponse.json({ error: 'ត្រូវការការចូលប្រើរបស់ Admin' }, { status: 401 });
  }
  const { id } = await params;
  const db = await loadDb();
  db.invitations = db.invitations.filter((i) => i.id !== id);
  db.guests = db.guests.filter((g) => g.invitationId !== id);
  await saveDb(db);
  return NextResponse.json({ ok: true });
}
