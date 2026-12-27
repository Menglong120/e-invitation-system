import { NextResponse } from 'next/server';
import { loadDb, verifyAdminRequest } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  if (!verifyAdminRequest(req)) {
    return NextResponse.json({ error: 'ត្រូវការការចូលប្រើរបស់ Admin' }, { status: 401 });
  }
  const db = await loadDb();
  const totalViews = db.invitations.reduce((sum, i) => sum + (i.views || 0), 0);
  const paidCount = db.invitations.filter((i) => i.status === 'paid').length;
  const trialCount = db.invitations.filter((i) => i.status === 'trial').length;
  const totalGuests = db.guests.length;
  const attendingGuests = db.guests.filter((g) => g.status === 'attending').length;
  const repliedGuests = db.guests.filter((g) => g.status !== 'pending').length;

  return NextResponse.json({
    kpis: {
      totalInvitations: db.invitations.length,
      paidInvitations: paidCount,
      trialInvitations: trialCount,
      activeTemplates: db.templates.filter((t) => t.isActive).length,
      totalTemplates: db.templates.length,
      totalGuests,
      attendingGuests,
      rsvpRate: totalGuests ? Math.round((repliedGuests / totalGuests) * 100) : 0,
      totalViews,
      estimatedRevenueUsd: Number((paidCount * 19.99).toFixed(2)),
    },
    settings: db.settings,
    templates: db.templates,
    invitations: db.invitations,
    guests: db.guests,
    pricing: db.pricing,
    faqs: db.faqs,
    guides: db.guides,
  });
}
