import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import './globals.css';
import { SiteProvider } from '@/context/SiteContext';
import { AuthProvider } from '@/context/AuthContext';
import AppShell from '@/components/AppShell';

export const metadata: Metadata = {
  title: 'សិរីមង្គល | បង្កើតធៀបការអនឡាញទំនើប និងឥតគិតថ្លៃ',
  description:
    'បង្កើតធៀបការឌីជីថលដ៏ស្រស់ស្អាត ដាក់ឈ្មោះភ្ញៀវផ្ទាល់ខ្លួន ផែនទី Google Maps ប្រអប់ចំណងដៃ KHQR និងគ្រប់គ្រង RSVP។',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="km">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Kantumruy+Pro:wght@300;400;500;600;700&family=Moul&family=Pinyon+Script&display=swap"
        />
      </head>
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
