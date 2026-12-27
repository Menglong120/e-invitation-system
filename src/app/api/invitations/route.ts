import { NextResponse } from 'next/server';
import { loadDb, makeId, saveDb, slugify, verifyAdminRequest, verifyUserRequest } from '@/lib/db';
import type { Invitation } from '@/types';

export const dynamic = 'force-dynamic';

export async function GET() {
  const db = await loadDb();
  const list = db.invitations.map((inv) => {
    const guests = db.guests.filter((g) => g.invitationId === inv.id);
    return {
      ...inv,
      stats: {
        totalGuests: guests.length,
        attending: guests.filter((g) => g.status === 'attending').length,
        declined: guests.filter((g) => g.status === 'declined').length,
        pending: guests.filter((g) => g.status === 'pending').length,
      },
    };
  });
  return NextResponse.json(list);
}

export async function POST(req: Request) {
  const userSession = verifyUserRequest(req);
  const adminSession = verifyAdminRequest(req);
  if (!userSession && !adminSession) {
    return NextResponse.json(
      { error: 'សូមចូលប្រព័ន្ធជាមុនសិន ដើម្បីបង្កើតធៀបការអនឡាញ' },
      { status: 401 }
    );
  }
  const db = await loadDb();
  const body = (await req.json().catch(() => ({}))) as Partial<Invitation>;
  const baseSlug = slugify(body.slug || `${body.groomName || 'groom'}-and-${body.brideName || 'bride'}`);
  let slug = baseSlug;
  let counter = 2;
  while (db.invitations.some((i) => i.slug === slug)) {
    slug = `${baseSlug}-${counter++}`;
  }

  const now = new Date().toISOString();
  const invitation: Invitation = {
    id: makeId('inv'),
    slug,
    templateId: body.templateId || db.templates[0]?.id || 'tpl-khmer-royal-gold',
    envelopeImage:
      body.envelopeImage ||
      '/images/vecteezy_cream-envelope-with-red-wax-seal-isolated-on-transparent_68082563.png',
    design: body.design,
    music: body.music,
    status: 'trial',
    coverMode: body.coverMode || 'frame',
    couplePhotoUrl:
      body.couplePhotoUrl ||
      (Array.isArray(body.photos) && body.photos[0]) ||
      'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=900&q=80',
    agenda:
      Array.isArray(body.agenda) && body.agenda.length > 0
        ? body.agenda
        : [
          { time: '០៧:០០ ព្រឹក', title: 'ពិធីហែជំនូន (កំណត់)' },
          { time: '០៨:៣០ ព្រឹក', title: 'ពិធីសូត្រមន្តចម្រើនព្រះបរិត្ត' },
          { time: '០៩:៣០ ព្រឹក', title: 'ពិធីកាត់សក់បង្កក់សិរី' },
          { time: '១០:៣០ ព្រឹក', title: 'ពិធីសំពះផ្ទឹម ចងដៃ និងបង្វិលពពិល' },
          { time: '០៥:០០ ល្ងាច', title: 'ពិធីពិសាភោជនាហារពេលល្ងាច' },
        ],
    isBilingual: Boolean(body.isBilingual),
    secondaryLanguage: body.secondaryLanguage || 'English',
    groomName: body.groomName || 'ឈ្មោះកូនកំលោះ',
    brideName: body.brideName || 'ឈ្មោះកូនក្រមុំ',
    groomParents: body.groomParents || '',
    brideParents: body.brideParents || '',
    weddingDate: body.weddingDate || '2026-12-20',
    ceremonyTime: body.ceremonyTime || '០៧:០០ ព្រឹក',
    receptionTime: body.receptionTime || '០៥:០០ ល្ងាច',
    venueName: body.venueName || 'មជ្ឈមណ្ឌលកោះពេជ្រ',
    venueAddress: body.venueAddress || '',
    mapUrl: body.mapUrl || 'https://maps.google.com',
    loveStory: body.loveStory || '',
    greetingMessage:
      body.greetingMessage ||
      'យើងខ្ញុំមានកិត្តិយសសូមគោរពអញ្ជើញលោកអ្នកចូលរួមពិធីមង្គលការរបស់យើងខ្ញុំ។',
    photos:
      Array.isArray(body.photos) && body.photos.length > 0
        ? body.photos
        : [
          'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=900&q=80',
        ],
    giftBox: {
      enabled: body.giftBox?.enabled ?? true,
      bankName: body.giftBox?.bankName || 'ABA Bank',
      accountName: body.giftBox?.accountName || '',
      accountNumber: body.giftBox?.accountNumber || '',
      note: body.giftBox?.note || 'សូមអរគុណទឹកចិត្តដ៏ថ្លៃថ្លារបស់លោកអ្នក។',
    },
    rsvpQuestions: {
      askShuttle: body.rsvpQuestions?.askShuttle ?? true,
      askMealNotes: body.rsvpQuestions?.askMealNotes ?? true,
      askSongRequest: body.rsvpQuestions?.askSongRequest ?? true,
    },
    wishes: [],
    views: 0,
    ownerEmail:
      userSession?.phone ||
      (userSession?.telegramUsername ? `@${userSession.telegramUsername}` : '') ||
      body.ownerEmail ||
      '',
    createdAt: now,
    updatedAt: now,
  };

  db.invitations.unshift(invitation);
  await saveDb(db);
  return NextResponse.json(invitation, { status: 201 });
}
