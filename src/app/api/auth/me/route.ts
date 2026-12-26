import { NextResponse } from 'next/server';
import { loadDb, toPublicUser, verifyUserRequest } from '@/lib/db';

export async function GET(req: Request) {
  const session = verifyUserRequest(req);
  if (!session) {
    return NextResponse.json({ error: 'មិនទាន់បានចូលប្រព័ន្ធ' }, { status: 401 });
  }
  const db = await loadDb();
  const user = (db.users || []).find((u) => u.id === session.id);
  if (!user) {
    return NextResponse.json({ error: 'រកមិនឃើញគណនី' }, { status: 401 });
  }
  return NextResponse.json({
    user: toPublicUser(user),
  });
}
