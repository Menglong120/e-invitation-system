import { NextResponse } from 'next/server';
import { loadDb, saveDb, verifyAdminRequest, verifyUserRequest } from '@/lib/db';
import type { Guest } from '@/types';

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!verifyUserRequest(req) && !verifyAdminRequest(req)) {
    return NextResponse.json({ error: 'សូមចូលប្រព័ន្ធជាមុនសិន' }, { status: 401 });
  }
  const { id } = await params;
  const db = await loadDb();
  const idx = db.guests.findIndex((g) => g.id === id);
  if (idx === -1) return NextResponse.json({ error: 'រកមិនឃើញភ្ញៀវ' }, { status: 404 });
  const patch = (await req.json().catch(() => ({}))) as Partial<Guest>;
  db.guests[idx] = {
    ...db.guests[idx],
    ...patch,
    id: db.guests[idx].id,
    updatedAt: new Date().toISOString(),
  };
  await saveDb(db);
  return NextResponse.json(db.guests[idx]);
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!verifyUserRequest(req) && !verifyAdminRequest(req)) {
    return NextResponse.json({ error: 'សូមចូលប្រព័ន្ធជាមុនសិន' }, { status: 401 });
  }
  const { id } = await params;
  const db = await loadDb();
  db.guests = db.guests.filter((g) => g.id !== id);
  await saveDb(db);
  return NextResponse.json({ ok: true });
}
