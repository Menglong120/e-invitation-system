import { NextResponse } from 'next/server';
import { loadDb, makeId, saveDb } from '@/lib/db';

export async function POST(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const db = await loadDb();
  const inv = db.invitations.find((i) => i.slug === slug);
  if (!inv) return NextResponse.json({ error: 'រកមិនឃើញធៀបការ' }, { status: 404 });

  const body = (await req.json().catch(() => ({}))) as { author?: string; message?: string };
  if (!body.author?.trim() || !body.message?.trim()) {
    return NextResponse.json({ error: 'សូមបញ្ចូលឈ្មោះ និងពាក្យជូនពរ' }, { status: 400 });
  }

  const wish = {
    id: makeId('wish'),
    author: body.author.trim(),
    message: body.message.trim(),
    createdAt: new Date().toISOString(),
  };
  inv.wishes = [wish, ...(inv.wishes || [])];
  await saveDb(db);
  return NextResponse.json(wish, { status: 201 });
}
