import { NextResponse } from 'next/server';
import { loadDb, saveDb, verifyAdminRequest } from '@/lib/db';
import type { PricingPlan } from '@/types';

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!verifyAdminRequest(req)) {
    return NextResponse.json({ error: 'ត្រូវការការចូលប្រើរបស់ Admin' }, { status: 401 });
  }
  const { id } = await params;
  const db = await loadDb();
  const idx = db.pricing.findIndex((p) => p.id === id);
  if (idx === -1) return NextResponse.json({ error: 'រកមិនឃើញកញ្ចប់តម្លៃ' }, { status: 404 });
  const patch = (await req.json().catch(() => ({}))) as Partial<PricingPlan>;
  db.pricing[idx] = { ...db.pricing[idx], ...patch, id: db.pricing[idx].id };
  await saveDb(db);
  return NextResponse.json(db.pricing[idx]);
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!verifyAdminRequest(req)) {
    return NextResponse.json({ error: 'ត្រូវការការចូលប្រើរបស់ Admin' }, { status: 401 });
  }
  const { id } = await params;
  const db = await loadDb();
  db.pricing = db.pricing.filter((p) => p.id !== id);
  await saveDb(db);
  return NextResponse.json({ ok: true });
}
