import { NextResponse } from 'next/server';
import { incrementInvitationViews, loadDb } from '@/lib/db';
import { createSeedData } from '@/lib/seedData';

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const db = await loadDb();
  const inv = db.invitations.find((i) => i.slug === slug);

  if (inv) {
    if (inv.status === 'suspended') {
      return NextResponse.json(
        { error: 'ធៀបការនេះត្រូវបានផ្អាកបណ្តោះអាសន្នដោយអ្នកគ្រប់គ្រងប្រព័ន្ធ។' },
        { status: 403 }
      );
    }
    inv.views = (inv.views || 0) + 1;
    await incrementInvitationViews(inv.id, inv.views);
    const template = db.templates.find((t) => t.id === inv.templateId) || db.templates[0];
    return NextResponse.json({ invitation: inv, template, settings: db.settings });
  }

  // Fallback to built-in Demo Invitations so Demo preview ALWAYS works even after clearing Admin data
  const seed = createSeedData();
  const demoInv = seed.invitations.find((i) => i.slug === slug);
  if (demoInv) {
    const template =
      db.templates.find((t) => t.id === demoInv.templateId) ||
      seed.templates.find((t) => t.id === demoInv.templateId) ||
      seed.templates[0];
    return NextResponse.json({ invitation: demoInv, template, settings: db.settings });
  }

  return NextResponse.json({ error: 'រកមិនឃើញធៀបការនេះទេ' }, { status: 404 });
}
