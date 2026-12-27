import { NextResponse } from 'next/server';
import { loadDb, makeId, saveDb, verifyAdminRequest } from '@/lib/db';
import { FREE_GUEST_LIMIT, isInvitationPaid } from '@/lib/payment';
import type { Guest } from '@/types';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const db = await loadDb();
  const { searchParams } = new URL(req.url);
  const invitationId = searchParams.get('invitationId');
  const list = invitationId
    ? db.guests.filter((g) => g.invitationId === invitationId)
    : db.guests;
  return NextResponse.json(list);
}

export async function POST(req: Request) {
  const db = await loadDb();
  const body = (await req.json().catch(() => ({}))) as Partial<Guest>;
  if (!body.invitationId || !body.name?.trim()) {
    return NextResponse.json({ error: 'ត្រូវការ invitationId និងឈ្មោះភ្ញៀវ' }, { status: 400 });
  }

  const inv = db.invitations.find((i) => i.id === body.invitationId);
  if (!inv) {
    return NextResponse.json({ error: 'រកមិនឃើញធៀបការនេះទេ' }, { status: 404 });
  }

  const isAdmin = Boolean(verifyAdminRequest(req));
  if (!isAdmin && !isInvitationPaid(inv.status)) {
    const existingCount = db.guests.filter((g) => g.invitationId === inv.id).length;
    if (existingCount >= FREE_GUEST_LIMIT) {
      return NextResponse.json(
        {
          error: `ធៀបការមិនទាន់បង់ប្រាក់អាចបញ្ចូលភ្ញៀវបានត្រឹម ${FREE_GUEST_LIMIT} នាក់ប៉ុណ្ណោះ។ សូមបង់ប្រាក់តាម Telegram ដើម្បីបញ្ចូលភ្ញៀវគ្មានដែនកំណត់!`,
          code: 'PAYMENT_REQUIRED',
          limit: FREE_GUEST_LIMIT,
        },
        { status: 402 }
      );
    }
  }

  const guest: Guest = {
    id: makeId('guest'),
    invitationId: body.invitationId,
    name: body.name.trim(),
    group: body.group || 'ទូទៅ',
    greeting: body.greeting || `សូមគោរពអញ្ជើញ ${body.name.trim()} ចូលរួមពិធីមង្គលការរបស់យើងខ្ញុំ!`,
    status: body.status || 'pending',
    partySize: Number(body.partySize) || 1,
    needShuttle: Boolean(body.needShuttle),
    mealNotes: body.mealNotes || '',
    songRequest: body.songRequest || '',
    updatedAt: new Date().toISOString(),
  };
  db.guests.unshift(guest);
  await saveDb(db);
  return NextResponse.json(guest, { status: 201 });
}
