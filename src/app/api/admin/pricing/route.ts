import { NextResponse } from 'next/server';
import { loadDb, makeId, saveDb, verifyAdminRequest } from '@/lib/db';
import type { PricingPlan } from '@/types';

export async function POST(req: Request) {
  if (!verifyAdminRequest(req)) {
    return NextResponse.json({ error: 'ត្រូវការការចូលប្រើរបស់ Admin' }, { status: 401 });
  }
  const db = await loadDb();
  const body = (await req.json().catch(() => ({}))) as Partial<PricingPlan>;
  const plan: PricingPlan = {
    id: makeId('plan'),
    name: body.name || 'កញ្ចប់ថ្មី',
    price: body.price || '$19.99',
    localPrice: body.localPrice || '៨០,០០០ រៀល',
    period: body.period || 'បង់តែម្តង',
    badge: body.badge || '',
    highlighted: Boolean(body.highlighted),
    isActive: body.isActive ?? true,
    features: Array.isArray(body.features) ? body.features : [],
  };
  db.pricing.push(plan);
  await saveDb(db);
  return NextResponse.json(plan, { status: 201 });
}
