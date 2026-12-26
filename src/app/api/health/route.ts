import { NextResponse } from 'next/server';
import { checkDbHealth } from '@/lib/db';

export async function GET() {
  try {
    await checkDbHealth();
    return NextResponse.json({
      ok: true,
      service: 'sereymongkol-nextjs-supabase',
      provider: 'supabase',
      database: 'connected',
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        service: 'sereymongkol-nextjs-supabase',
        provider: 'supabase',
        database: 'disconnected',
        error: err instanceof Error ? err.message : 'Supabase connection failed',
      },
      { status: 503 }
    );
  }
}
