'use client';

import Link from 'next/link';
import { Heart, Mail } from 'lucide-react';
import type { SiteSettings } from '@/types';

export default function Footer({ settings }: { settings?: SiteSettings }) {
  return (
    <footer className="bg-[#231719] text-[#EAE0DC] mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-4 gap-10">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2.5 mb-4">
            <div className="w-8 h-8 rounded-full bg-[#7A1C24] text-white flex items-center justify-center">
              <Heart className="w-4 h-4 fill-current" />
            </div>
            <span className="font-khmer-display text-xl text-white">
              {settings?.brandName || 'សិរីមង្គល'}
              <span className="text-[#C9A25B] font-sans font-bold text-base">
                {settings?.brandSuffix || '.com'}
              </span>
            </span>
          </div>
          <p className="text-sm text-[#C7B7B3] max-w-md leading-relaxed">
            បង្កើតធៀបការអនឡាញដ៏ប្រណីតដោយមិនចាំបាច់ចេះរចនា។ ប្តូរម៉ូដធៀបការបានគ្រប់ពេល
            ដាក់ឈ្មោះភ្ញៀវផ្ទាល់ខ្លួន និងតាមដានការឆ្លើយតប (RSVP) បានយ៉ាងងាយស្រួល។
          </p>
          <div className="mt-4 inline-flex items-center gap-2 text-sm text-[#E5C687]">
            <Mail className="w-4 h-4" />
            {settings?.contactEmail || 'hello@sereymongkol.com'}
          </div>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-white mb-4">សេវាកម្ម</h4>
          <ul className="space-y-2.5 text-sm text-[#C7B7B3]">
            <li>
              <Link href="/templates" className="hover:text-white transition">
                ម៉ូដធៀបការទាំងអស់
              </Link>
            </li>
            <li>
              <Link href="/create" className="hover:text-white transition">
                បង្កើតធៀបការថ្មី
              </Link>
            </li>
            <li>
              <Link href="/dashboard" className="hover:text-white transition">
                ធៀបការរបស់ខ្ញុំ
              </Link>
            </li>
            <li>
              <Link href="/guests" className="hover:text-white transition">
                គ្រប់គ្រងភ្ញៀវ &amp; RSVP
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-white mb-4">គំរូធៀបការ</h4>
          <ul className="space-y-2.5 text-sm text-[#C7B7B3]">
            <li>
              <Link
                href="/i/sokha-and-dara?guest=%E1%9E%9B%E1%9F%84%E1%9E%80+%E1%9E%9C%E1%9E%B7%E1%9E%85%E1%9E%B7%E1%9E%8F%E1%9F%92%E1%9E%9A"
                className="hover:text-white transition"
              >
                គំរូធៀបការផ្ទាល់ (សុខា &amp; ដារ៉ា)
              </Link>
            </li>
            <li>
              <Link href="/i/samnang-and-chantra" className="hover:text-white transition">
                គំរូធៀបការ (សំណាង &amp; ចន្ទ្រា)
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between text-xs text-[#A89590] gap-3">
          <p>
            © {new Date().getFullYear()} {settings?.brandName || 'សិរីមង្គល'} — ធៀបការអនឡាញទំនើប
          </p>
          <div className="flex flex-wrap gap-2">
            {(settings?.languages || ['ភាសាខ្មែរ', 'English']).slice(0, 6).map((lang) => (
              <span key={lang} className="px-2 py-0.5 rounded bg-white/5 text-[#D8C9C4]">
                {lang}
              </span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
