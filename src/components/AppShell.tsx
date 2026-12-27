'use client';

import type { ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { useSite } from '@/context/SiteContext';
import Navbar from './Navbar';
import Footer from './Footer';

export default function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { bootstrap } = useSite();
  const hidePublicChrome = pathname.startsWith('/i/') || pathname.startsWith('/admin');

  return (
    <div className="min-h-screen flex flex-col bg-[#FDFBF8]">
      {!hidePublicChrome && <Navbar settings={bootstrap?.settings} />}

      {!hidePublicChrome && bootstrap?.settings?.maintenanceMode && (
        <div className="bg-amber-100 border-b border-amber-300 text-amber-900 text-xs py-2 px-4 text-center font-medium">
          ប្រព័ន្ធកំពុងស្ថិតក្នុងរបៀបថែទាំ (Maintenance Mode) — អាចបិទបាននៅក្នុងផ្ទាំង Admin។
        </div>
      )}

      <main className="flex-1">{children}</main>

      {!hidePublicChrome && <Footer settings={bootstrap?.settings} />}
    </div>
  );
}
