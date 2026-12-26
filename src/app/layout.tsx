import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { Kantumruy_Pro, Moul, Pinyon_Script } from 'next/font/google';
import './globals.css';
import { SiteProvider } from '@/context/SiteContext';
import { AuthProvider } from '@/context/AuthContext';
import AppShell from '@/components/AppShell';

const kantumruy = Kantumruy_Pro({
  subsets: ['khmer', 'latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-kantumruy',
});

const moul = Moul({
  subsets: ['khmer', 'latin'],
  weight: ['400'],
  variable: '--font-moul',
});

const pinyon = Pinyon_Script({
  subsets: ['latin'],
  weight: ['400'],
  variable: '--font-pinyon',
});

export const metadata: Metadata = {
  title: 'សិរីមង្គល | បង្កើតធៀបការអនឡាញទំនើប និងឥតគិតថ្លៃ',
  description:
    'បង្កើតធៀបការឌីជីថលដ៏ស្រស់ស្អាត ដាក់ឈ្មោះភ្ញៀវផ្ទាល់ខ្លួន ផែនទី Google Maps ប្រអប់ចំណងដៃ KHQR និងគ្រប់គ្រង RSVP។',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="km" className={`${kantumruy.variable} ${moul.variable} ${pinyon.variable}`}>
      <body className="antialiased">
        <AuthProvider>
          <SiteProvider>
            <AppShell>{children}</AppShell>
          </SiteProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
