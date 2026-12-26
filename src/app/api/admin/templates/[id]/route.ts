import { NextResponse } from 'next/server';
import { loadDb, saveDb, verifyAdminRequest } from '@/lib/db';
import type { WeddingTemplate } from '@/types';

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!verifyAdminRequest(req)) {
    return NextResponse.json({ error: 'ត្រូវការការចូលប្រើរបស់ Admin' }, { status: 401 });
  }
  const { id } = await params;
  const db = await loadDb();
  const idx = db.templates.findIndex((t) => t.id === id);
  if (idx === -1) return NextResponse.json({ error: 'រកមិនឃើញម៉ូដធៀបការ' }, { status: 404 });
  const patch = (await req.json().catch(() => ({}))) as Partial<WeddingTemplate>;
  db.templates[idx] = { ...db.templates[idx], ...patch, id: db.templates[idx].id };
  await saveDb(db);
  return NextResponse.json(db.templates[idx]);
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!verifyAdminRequest(req)) {
    return NextResponse.json({ error: 'ត្រូវការការចូលប្រើរបស់ Admin' }, { status: 401 });
  }
  const { id } = await params;
  const db = await loadDb();
  db.templates = db.templates.filter((t) => t.id !== id);
  await saveDb(db);
  return NextResponse.json({ ok: true });
}
