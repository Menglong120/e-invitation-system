import { NextResponse } from 'next/server';
import { loadDb, makeId, saveDb, verifyAdminRequest } from '@/lib/db';
import type { WeddingTemplate } from '@/types';

export async function POST(req: Request) {
  if (!verifyAdminRequest(req)) {
    return NextResponse.json({ error: 'ត្រូវការការចូលប្រើរបស់ Admin' }, { status: 401 });
  }
  const db = await loadDb();
  const body = (await req.json().catch(() => ({}))) as Partial<WeddingTemplate>;
  const tpl: WeddingTemplate = {
    id: makeId('tpl'),
    name: body.name || 'ម៉ូដធៀបការថ្មី',
    category: body.category || 'ប្រពៃណី',
    description: body.description || '',
    tags: Array.isArray(body.tags) ? body.tags : ['ថ្មី'],
    isNew: body.isNew ?? true,
    isPopular: body.isPopular ?? false,
    isActive: body.isActive ?? true,
    palette: body.palette || {
      bg: '#FAF5F0',
      surface: '#FFFFFF',
      primary: '#7A1C24',
      accent: '#C9A25B',
      text: '#2B1B1D',
      muted: '#6E5659',
    },
    fontStyle: body.fontStyle || 'moul',
    sealText: body.sealText || '♥',
  };
  db.templates.unshift(tpl);
  await saveDb(db);
  return NextResponse.json(tpl, { status: 201 });
}
