'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Search, X } from 'lucide-react';
import { useSite } from '@/context/SiteContext';
import TemplateCard from '@/components/TemplateCard';
import {
  inferFlowerStyleForTemplate,
  KhmerCenterCrest,
  KhmerDiamondTimeline,
  KhmerPaperCard,
} from '@/components/KhmerStationeryFrame';
import type { WeddingTemplate } from '@/types';

export default function TemplatesPage() {
  const { bootstrap } = useSite();
  const templates = bootstrap?.templates || [];
  const [category, setCategory] = useState('ទាំងអស់');
  const [query, setQuery] = useState('');
  const [previewTpl, setPreviewTpl] = useState<WeddingTemplate | null>(null);

  const categories = useMemo(() => {
    const cats = Array.from(new Set(templates.map((t) => t.category)));
    return ['ទាំងអស់', ...cats];
  }, [templates]);

  const filtered = useMemo(() => {
    return templates.filter((t) => {
      const matchCat = category === 'ទាំងអស់' || t.category === category;
      const q = query.trim().toLowerCase();
      const matchQ =
        !q ||
        t.name.toLowerCase().includes(q) ||
        t.description?.toLowerCase().includes(q) ||
        (t.tags || []).some((tag) => tag.toLowerCase().includes(q));
      return matchCat && matchQ;
    });
  }, [templates, category, query]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
        <div>
          <span className="text-xs font-semibold text-[#7A1C24]">បណ្ណាល័យម៉ូដធៀបការ</span>
          <h1 className="mt-1 font-khmer-display text-2xl sm:text-3xl text-[#2B1B1D]">
            ម៉ូដធៀបការទាំងអស់
          </h1>
          <p className="mt-2 text-sm text-[#6E5659]">
            ជ្រើសរើសម៉ូដដែលអ្នកចូលចិត្ត។ អ្នកអាចប្តូរម៉ូដបានគ្រប់ពេលដោយមិនបាត់ទិន្នន័យ។
          </p>
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-[#8B7376] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ស្វែងរកម៉ូដធៀបការ..."
            className="w-full pl-10 pr-4 py-2.5 rounded-full bg-white border border-[#E5D8CE] text-sm focus:outline-none focus:border-[#7A1C24]"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-8">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`px-4 py-2 rounded-full text-xs font-semibold transition ${
              category === cat
                ? 'bg-[#7A1C24] text-white'
                : 'bg-white border border-[#E5D8CE] text-[#4B3B3D] hover:bg-[#F7EFEA]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-[#EDE3DA] text-sm text-[#6E5659]">
          មិនមានម៉ូដធៀបការដែលត្រូវនឹងការស្វែងរករបស់អ្នកទេ។
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filtered.map((tpl) => (
            <TemplateCard key={tpl.id} template={tpl} onPreview={setPreviewTpl} />
          ))}
        </div>
      )}

      {previewTpl && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setPreviewTpl(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-lg w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-[#EDE3DA] flex items-center justify-between shrink-0">
              <div>
                <h3 className="font-semibold text-[#2B1B1D]">{previewTpl.name}</h3>
                <p className="text-xs text-[#6E5659]">{previewTpl.category}</p>
              </div>
              <button
                onClick={() => setPreviewTpl(null)}
                className="p-1.5 rounded-full hover:bg-[#F7EFEA] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Unified Khmer Fine-Paper Stationery Preview with Big Top Hero Photo */}
            <div
              className="overflow-y-auto flex-1"
              style={{
                backgroundColor: previewTpl.palette.primary,
                backgroundImage:
                  'radial-gradient(circle at 50% 0%, rgba(255,255,255,0.12), rgba(0,0,0,0.25) 100%)',
              }}
            >
              {/* Big Top Couple Photo Hero */}
              <div className="relative w-full h-64 overflow-hidden flex items-end justify-center">
                <img
                  src="/images/couple-demo-1.jpg"
                  alt="សុខ ដារ៉ា & ចាន់ សុខា"
                  className="absolute inset-0 w-full h-full object-cover object-center"
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background: `linear-gradient(to bottom, rgba(0,0,0,0.22) 0%, rgba(0,0,0,0.62) 76%, ${previewTpl.palette.primary} 100%)`,
                  }}
                />
                <div className="relative z-10 pb-5 px-4 text-white text-center">
                  <div className="text-[10px] tracking-[0.22em] uppercase text-[#F5E6C8]">
                    សិរីមង្គលអាពាហ៍ពិពាហ៍
                  </div>
                  <div className="mt-1.5 font-khmer-display text-2xl leading-relaxed drop-shadow">
                    សុខ ដារ៉ា &amp; ចាន់ សុខា
                  </div>
                  <div className="mt-1 text-xs text-white/90">ថ្ងៃពុធ ទី១៨ ខែវិច្ឆិកា ឆ្នាំ២០២៦</div>
                </div>
              </div>

              <div className="p-4 sm:p-5 space-y-4">
                <KhmerPaperCard
                  inkColor={previewTpl.palette.primary}
                  paperColor="#F5F1E6"
                  flowerStyle={inferFlowerStyleForTemplate(previewTpl.id)}
                  compact
                  className="text-center"
                >
                  <div className="grid grid-cols-2 gap-3 text-[11px] leading-snug">
                    <div>
                      <div className="text-[#5A6475]">ឪពុកម្តាយកូនកំលោះ</div>
                      <div className="mt-1 font-medium text-[#222833]">
                        លោក សុខ វិបុល និង លោកស្រី លឹម សុភា
                      </div>
                    </div>
                    <div>
                      <div className="text-[#5A6475]">ឪពុកម្តាយកូនក្រមុំ</div>
                      <div className="mt-1 font-medium text-[#222833]">
                        លោក ចាន់ សំណាង និង លោកស្រី ពេជ្រ ម៉ាលី
                      </div>
                    </div>
                  </div>

                  <KhmerCenterCrest
                    color={previewTpl.palette.primary}
                    flowerStyle={inferFlowerStyleForTemplate(previewTpl.id)}
                    compact
                    className="my-4!"
                  />

                  <div
                    className="font-khmer-display text-base sm:text-lg leading-relaxed"
                    style={{ color: '#4A5568' }}
                  >
                    មានកិត្តិយសសូមគោរពអញ្ជើញ
                  </div>

                  <p className="mt-2.5 text-xs leading-relaxed text-[#2D3440]">
                    យើងខ្ញុំមានកិត្តិយសសូមគោរពអញ្ជើញចូលរួមជាអធិបតី និងជាភ្ញៀវកិត្តិយស
                    ដើម្បីប្រសិទ្ធពរជ័យសិរីមង្គលដល់គូស្វាមីភរិយាថ្មី។
                  </p>
                </KhmerPaperCard>

                <KhmerPaperCard
                  inkColor={previewTpl.palette.primary}
                  paperColor="#F5F1E6"
                  flowerStyle={inferFlowerStyleForTemplate(previewTpl.id)}
                  compact
                  className="text-center"
                >
                  <KhmerDiamondTimeline
                    items={[
                      { time: '០៧:០០', title: 'ពិធីហែជំនូន' },
                      { time: '១០:០០', title: 'ពិធីកាត់សក់បង្កក់សិរី' },
                      { time: '១១:០០', title: 'ពិធីសំពះផ្ទឹម' },
                      { time: '១៧:០០', title: 'ពិធីទទួលភ្ញៀវ និងពិសាភោជនាហារ' },
                    ]}
                    inkColor={previewTpl.palette.primary}
                    dateHeading="ថ្ងៃពុធ ទី១៨ ខែវិច្ឆិកា ឆ្នាំ២០២៦"
                    isKm
                  />
                </KhmerPaperCard>
              </div>
            </div>

            <div className="p-5 flex items-center justify-between gap-3 bg-[#FDFBF8] border-t border-[#EDE3DA] shrink-0">
              <div className="flex flex-wrap gap-1.5">
                {(previewTpl.tags || []).map((t) => (
                  <span
                    key={t}
                    className="px-2.5 py-0.5 rounded-full text-[11px] bg-[#F7EFEA] text-[#5E4B4E]"
                  >
                    #{t}
                  </span>
                ))}
              </div>
              <Link
                href={`/create?template=${encodeURIComponent(previewTpl.id)}`}
                className="px-5 py-2.5 rounded-full bg-[#7A1C24] hover:bg-[#5C1219] text-white text-xs font-semibold shrink-0"
              >
                ប្រើម៉ូដនេះ
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
