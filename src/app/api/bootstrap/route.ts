import { NextResponse } from 'next/server';
import { loadDb } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  const db = await loadDb();
  return NextResponse.json({
    settings: db.settings,
    templates: db.templates.filter((t) => t.isActive),
    pricing: db.pricing.filter((p) => p.isActive),
    faqs: db.faqs.filter((f) => f.isActive),
    guides: db.guides.filter((g) => g.isActive),
  });
}
