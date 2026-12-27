import { NextResponse } from 'next/server';
import { loadDb, makeId, saveDb, verifyAdminRequest } from '@/lib/db';
import { FREE_GUEST_LIMIT, isInvitationPaid } from '@/lib/payment';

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

  const inv = db.invitations.find((i) => i.id === body.invitationId);
  if (!inv) {
    return NextResponse.json({ error: 'រកមិនឃើញធៀបការនេះទេ' }, { status: 404 });
  }

  const cleanedNames = body.names.map((n) => String(n).trim()).filter(Boolean);
  if (cleanedNames.length === 0) {
    return NextResponse.json({ error: 'សូមបញ្ចូលឈ្មោះភ្ញៀវយ៉ាងតិច ១ នាក់' }, { status: 400 });
  }

  const isAdmin = Boolean(verifyAdminRequest(req));
  if (!isAdmin && !isInvitationPaid(inv.status)) {
    const existingCount = db.guests.filter((g) => g.invitationId === inv.id).length;
    const remaining = Math.max(0, FREE_GUEST_LIMIT - existingCount);
    if (remaining === 0) {
      return NextResponse.json(
        {
          error: `ធៀបការមិនទាន់បង់ប្រាក់អាចបញ្ចូលភ្ញៀវបានត្រឹម ${FREE_GUEST_LIMIT} នាក់ប៉ុណ្ណោះ។ សូមបង់ប្រាក់តាម Telegram ដើម្បីបញ្ចូលភ្ញៀវគ្មានដែនកំណត់!`,
          code: 'PAYMENT_REQUIRED',
          limit: FREE_GUEST_LIMIT,
          remaining: 0,
        },
        { status: 402 }
      );
    }
    if (cleanedNames.length > remaining) {
      return NextResponse.json(
        {
          error: `ធៀបការមិនទាន់បង់ប្រាក់នៅសល់កូតាភ្ញៀវតែ ${remaining} នាក់ទៀតប៉ុណ្ណោះ (អតិបរមា ${FREE_GUEST_LIMIT} នាក់)។ សូមបង់ប្រាក់តាម Telegram ដើម្បីបញ្ចូលភ្ញៀវគ្មានដែនកំណត់!`,
          code: 'PAYMENT_REQUIRED',
          limit: FREE_GUEST_LIMIT,
          remaining,
        },
        { status: 402 }
      );
    }
  }

  const now = new Date().toISOString();
  const created = cleanedNames.map((name) => ({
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
