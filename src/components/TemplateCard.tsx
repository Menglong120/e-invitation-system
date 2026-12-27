'use client';

import Link from 'next/link';
import { Eye, Flame, Sparkles } from 'lucide-react';
import {
  inferFlowerStyleForTemplate,
  KhmerCenterCrest,
  KhmerPaperCard,
} from '@/components/KhmerStationeryFrame';
import type { WeddingTemplate } from '@/types';

interface TemplateCardProps {
  template: WeddingTemplate;
  onPreview?: (template: WeddingTemplate) => void;
  compact?: boolean;
}

export default function TemplateCard({ template, onPreview, compact = false }: TemplateCardProps) {
  const ink = template.palette.primary;
  const flowerStyle = inferFlowerStyleForTemplate(template.id);

  return (
    <div className="group flex flex-col rounded-2xl overflow-hidden bg-white border border-[#ECE4DC] shadow-[0_2px_12px_rgba(30,20,15,0.05)] hover:shadow-[0_14px_34px_rgba(30,20,15,0.12)] transition-all duration-300 hover:-translate-y-1">
      {/* Unified Khmer Fine-Paper Stationery Preview tinted to this template's palette */}
      <div
        className={`relative w-full overflow-hidden flex flex-col ${
          compact ? 'h-[285px]' : 'h-[330px]'
        }`}
        style={{
          backgroundColor: ink,
          backgroundImage:
            'radial-gradient(circle at 50% 0%, rgba(255,255,255,0.12), rgba(0,0,0,0.22) 100%)',
        }}
      >
        <div className="w-full h-full flex flex-col transition-transform duration-500 ease-out group-hover:scale-[1.03]">
          {/* Big Top Hero Photo */}
          <div className={`relative w-full shrink-0 overflow-hidden ${compact ? 'h-[115px]' : 'h-[138px]'}`}>
            <img
              src="/images/couple-demo-1.jpg"
              alt={template.name}
              className="w-full h-full object-cover object-center"
            />
            <div
              className="absolute inset-0"
              style={{
                background: `linear-gradient(to bottom, rgba(0,0,0,0.15) 0%, rgba(0,0,0,0.55) 75%, ${ink} 100%)`,
              }}
            />
            <div className="absolute inset-x-2 bottom-2 text-center text-white">
              <div className="font-khmer-display text-xs leading-snug drop-shadow">
                សុខ ដារ៉ា &amp; ចាន់ សុខា
              </div>
            </div>
          </div>

          {/* Ivory Stationery Card Below */}
          <div className="flex-1 p-2.5 pt-1 flex items-stretch">
            <KhmerPaperCard
              inkColor={ink}
              paperColor="#F5F1E6"
              flowerStyle={flowerStyle}
              compact
              className="w-full h-full flex items-center justify-center"
              contentClassName="w-full h-full flex flex-col items-center justify-center text-center px-4! py-3!"
            >
              <div className="grid grid-cols-2 gap-1.5 w-full text-[7.5px] leading-tight text-[#4A5568]">
                <div className="truncate">ឪពុកម្តាយកូនកំលោះ</div>
                <div className="truncate">ឪពុកម្តាយកូនក្រមុំ</div>
              </div>

              <KhmerCenterCrest color={ink} flowerStyle={flowerStyle} compact className="my-1! scale-75" />

              <div
                className="font-khmer-display text-[10px] leading-relaxed"
                style={{ color: '#4A5568' }}
              >
                មានកិត្តិយសសូមគោរពអញ្ជើញ
              </div>

              <div className="mt-0.5 text-[8px] text-[#5E6776] tracking-wide">
                ១៨ · ១១ · ២០២៦
              </div>
            </KhmerPaperCard>
          </div>
        </div>

        {/* Minimalist Top-Right Badge */}
        {(template.isPopular || template.isNew) && (
          <div className="absolute top-2.5 right-2.5 z-20 flex gap-1.5">
            {template.isPopular && (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#2B1B1D]/85 backdrop-blur-xs text-white shadow-xs inline-flex items-center gap-1">
                <Flame className="w-2.5 h-2.5 text-amber-300" /> Hot
              </span>
            )}
            {template.isNew && (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#7A1C24]/90 backdrop-blur-xs text-white shadow-xs inline-flex items-center gap-1">
                <Sparkles className="w-2.5 h-2.5 text-amber-200" /> ថ្មី
              </span>
            )}
          </div>
        )}
      </div>

      {/* Clean Footer Below Preview */}
      <div className="flex flex-col gap-2.5 p-3.5 bg-white border-t border-[#F2ECE5]">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="font-semibold text-[13px] text-[#23191A] leading-snug truncate">
              {template.name}
            </h3>
            <p className="text-[11px] text-[#8B7B75] mt-0.5 truncate">
              {template.category}
              {template.tags && template.tags.length > 0
                ? ` · ${template.tags.slice(0, 2).join(' · ')}`
                : ''}
            </p>
          </div>
          <span
            className="w-4 h-4 rounded-full shrink-0 mt-0.5 border border-black/10"
            style={{ backgroundColor: template.palette.primary }}
            title={template.name}
          />
        </div>

        <div className="flex items-center gap-2">
          <Link
            href={`/create?template=${encodeURIComponent(template.id)}`}
            className="flex-1 text-center py-1.5 px-3 rounded-full bg-[#23191A] hover:bg-[#7A1C24] text-white text-xs font-semibold transition-colors"
          >
            ប្រើម៉ូដនេះ
          </Link>
          {onPreview && (
            <button
              type="button"
              onClick={() => onPreview(template)}
              className="py-1.5 px-3 rounded-full border border-[#E5DBD1] hover:border-[#23191A] bg-[#FAF7F2] hover:bg-white text-[#23191A] text-xs font-medium inline-flex items-center gap-1 transition-colors cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5" /> មើល
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
