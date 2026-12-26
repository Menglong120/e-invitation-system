import { NextResponse } from 'next/server';
import { loadDb, saveDb, verifyAdminRequest } from '@/lib/db';

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!verifyAdminRequest(req)) {
    return NextResponse.json({ error: 'ត្រូវការការចូលប្រើរបស់ Admin' }, { status: 401 });
  }
  const { id } = await params;
  const db = await loadDb();
  db.guides = db.guides.filter((g) => g.id !== id);
  await saveDb(db);
  return NextResponse.json({ ok: true });
}
