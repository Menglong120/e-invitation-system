import { NextResponse } from 'next/server';
import { loadDb, makeId, saveDb } from '@/lib/db';
import type { GuestStatus } from '@/types';

export async function POST(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const db = await loadDb();
  const inv = db.invitations.find((i) => i.slug === slug);
  if (!inv) return NextResponse.json({ error: 'រកមិនឃើញធៀបការ' }, { status: 404 });

  const body = (await req.json().catch(() => ({}))) as {
    name?: string;
    status?: GuestStatus;
    partySize?: number;
    needShuttle?: boolean;
    mealNotes?: string;
    songRequest?: string;
  };
  if (!body.name?.trim()) {
    return NextResponse.json({ error: 'សូមបញ្ចូលឈ្មោះភ្ញៀវ' }, { status: 400 });
  }

  const now = new Date().toISOString();
  const cleanName = body.name.trim();
  let guest = db.guests.find(
    (g) => g.invitationId === inv.id && g.name.toLowerCase() === cleanName.toLowerCase()
  );

  if (guest) {
    guest.status = body.status || 'attending';
    guest.partySize = Number(body.partySize) || 1;
    guest.needShuttle = Boolean(body.needShuttle);
    guest.mealNotes = body.mealNotes || '';
    guest.songRequest = body.songRequest || '';
    guest.updatedAt = now;
  } else {
    guest = {
      id: makeId('guest'),
      invitationId: inv.id,
      name: cleanName,
      group: 'ឆ្លើយតបអនឡាញ',
      greeting: '',
      status: body.status || 'attending',
      partySize: Number(body.partySize) || 1,
      needShuttle: Boolean(body.needShuttle),
      mealNotes: body.mealNotes || '',
      songRequest: body.songRequest || '',
      updatedAt: now,
    };
    db.guests.unshift(guest);
  }
  await saveDb(db);
  return NextResponse.json({ ok: true, guest });
}
