import { NextResponse } from 'next/server';
import { loadDb, makeId, saveDb } from '@/lib/db';

export async function POST(req: Request) {
  const db = await loadDb();
  const body = (await req.json().catch(() => ({}))) as {
    invitationId?: string;
    names?: string[];
    group?: string;
  };
  if (!body.invitationId || !Array.isArray(body.names)) {
    return NextResponse.json({ error: 'ត្រូវការ invitationId និងបញ្ជីឈ្មោះ' }, { status: 400 });
  }
  const now = new Date().toISOString();
  const created = body.names
    .map((n) => String(n).trim())
    .filter(Boolean)
    .map((name) => ({
      id: makeId('guest'),
      invitationId: body.invitationId!,
      name,
      group: body.group || 'ទូទៅ',
      greeting: `សូមគោរពអញ្ជើញ ${name} ចូលរួមពិធីមង្គលការរបស់យើងខ្ញុំ!`,
      status: 'pending' as const,
      partySize: 1,
      needShuttle: false,
      mealNotes: '',
      songRequest: '',
      updatedAt: now,
    }));
  db.guests = [...created, ...db.guests];
  await saveDb(db);
  return NextResponse.json(created, { status: 201 });
}
