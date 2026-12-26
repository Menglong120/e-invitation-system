import { NextResponse } from 'next/server';
import { getPool } from '@/lib/db';

export async function GET() {
  try {
    await getPool().query('SELECT 1');
    return NextResponse.json({
      ok: true,
      service: 'sereymongkol-nextjs-postgres',
      database: 'connected',
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        service: 'sereymongkol-nextjs-postgres',
        database: 'disconnected',
        error: err instanceof Error ? err.message : 'Database connection failed',
      },
      { status: 503 }
    );
  }
}
