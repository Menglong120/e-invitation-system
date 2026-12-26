import { NextResponse } from 'next/server';
import { revokeUserToken } from '@/lib/db';

export async function POST(req: Request) {
  revokeUserToken(req);
  return NextResponse.json({ ok: true });
}
