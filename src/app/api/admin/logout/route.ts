import { NextResponse } from 'next/server';
import { revokeAdminToken } from '@/lib/db';

export async function POST(req: Request) {
  revokeAdminToken(req);
  return NextResponse.json({ ok: true });
}
