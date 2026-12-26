'use client';

import { Suspense } from 'react';
import { useParams } from 'next/navigation';
import InvitationBuilder from '@/components/InvitationBuilder';

export default function EditInvitationPage() {
  const params = useParams<{ id: string }>();
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm">កំពុងផ្ទុក...</div>}>
      <InvitationBuilder invitationId={params?.id} />
    </Suspense>
  );
}
