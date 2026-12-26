'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Heart, LogIn, LogOut, Menu, Sparkles, User, X } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import type { SiteSettings } from '@/types';

export default function Navbar({ settings }: { settings?: SiteSettings }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const { user, logout } = useAuth();

  const navItems = [
    { label: 'ម៉ូដធៀបការ', href: '/templates' },
    { label: 'ធៀបការរបស់ខ្ញុំ', href: '/dashboard' },
    { label: 'ភ្ញៀវ & RSVP', href: '/guests' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-[#FDFBF8]/95 backdrop-blur border-b border-[#EFE6DE]">
      {settings?.announcementEnabled && settings?.announcementText && (
        <div className="bg-[#7A1C24] text-[#FDFBF8] text-xs sm:text-sm py-2 px-4 text-center">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <Sparkles className="w-3.5 h-3.5 text-[#E5C687] shrink-0" />
            {settings.announcementText}
          </span>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-full bg-[#7A1C24] text-white flex items-center justify-center shadow-sm group-hover:scale-105 transition">
            <Heart className="w-4 h-4 fill-current" />
          </div>
          <span className="font-khmer-display text-lg sm:text-xl text-[#2B1B1D]">
            {settings?.brandName || 'សិរីមង្គល'}
            <span className="text-[#7A1C24] font-sans font-bold text-base">
              {settings?.brandSuffix || '.com'}
            </span>
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          {navItems.map((item) => {
            const active =
              pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`px-3.5 py-2 rounded-full text-sm font-medium transition flex items-center gap-1.5 ${
                  active
                    ? 'bg-[#F5E8E6] text-[#7A1C24]'
                    : 'text-[#4B3B3D] hover:text-[#7A1C24] hover:bg-[#F7EFEA]'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden md:flex items-center gap-2.5">
          {user ? (
            <div className="flex items-center gap-2">
              <Link
                href="/dashboard"
                className="px-3 py-1.5 rounded-full bg-[#F7EFEA] text-[#2B1B1D] text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <User className="w-3.5 h-3.5 text-[#7A1C24]" />
                <span className="max-w-[120px] truncate">{user.name}</span>
              </Link>
              <button
                onClick={() => logout()}
                className="p-2 rounded-full border border-[#E5D8CE] hover:bg-[#F7EFEA] text-[#5E4B4E] cursor-pointer"
                title="ចាកចេញ"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="px-4 py-2 rounded-full border border-[#E5D8CE] hover:bg-[#F7EFEA] text-[#2B1B1D] text-sm font-semibold inline-flex items-center gap-1.5 transition"
            >
              <LogIn className="w-4 h-4 text-[#7A1C24]" /> ចូលប្រព័ន្ធ
            </Link>
          )}
          <Link
            href="/create"
            className="px-5 py-2.5 rounded-full bg-[#7A1C24] hover:bg-[#5C1219] text-white text-sm font-semibold shadow-sm transition"
          >
            បង្កើតធៀបការ
          </Link>
        </div>

        <button
          onClick={() => setOpen((v) => !v)}
          className="md:hidden p-2 rounded-lg text-[#4B3B3D] hover:bg-[#F7EFEA]"
          aria-label="បើកម៉ឺនុយ"
        >
          {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {open && (
        <div className="md:hidden border-t border-[#EFE6DE] bg-[#FDFBF8] px-4 py-3 space-y-2">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className="block px-3 py-2 rounded-lg text-sm font-medium text-[#2B1B1D] hover:bg-[#F7EFEA]"
            >
              {item.label}
            </Link>
          ))}
          {user ? (
            <button
              onClick={() => {
                logout();
                setOpen(false);
              }}
              className="w-full text-left px-3 py-2 rounded-lg text-sm font-medium text-rose-700 hover:bg-rose-50"
            >
              ចាកចេញ ({user.name})
            </button>
          ) : (
            <Link
              href="/login"
              onClick={() => setOpen(false)}
              className="block px-3 py-2 rounded-lg text-sm font-semibold text-[#7A1C24] hover:bg-[#F7EFEA]"
            >
              ចូលប្រព័ន្ធ / ចុះឈ្មោះ
            </Link>
          )}
          <Link
            href="/create"
            onClick={() => setOpen(false)}
            className="block text-center px-4 py-2.5 rounded-full bg-[#7A1C24] text-white text-sm font-semibold"
          >
            បង្កើតធៀបការ
          </Link>
        </div>
      )}
    </header>
  );
}
