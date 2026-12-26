import { NextResponse } from 'next/server';
import { resetDb, verifyAdminRequest } from '@/lib/db';

export async function POST(req: Request) {
  if (!verifyAdminRequest(req)) {
    return NextResponse.json({ error: 'ត្រូវការការចូលប្រើរបស់ Admin' }, { status: 401 });
  }
  const fresh = await resetDb();
  return NextResponse.json({ ok: true, templates: fresh.templates.length });
}
