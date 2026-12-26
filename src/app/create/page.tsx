import { Suspense } from 'react';
import InvitationBuilder from '@/components/InvitationBuilder';

export default function CreatePage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm">កំពុងផ្ទុក...</div>}>
      <InvitationBuilder />
    </Suspense>
  );
}
