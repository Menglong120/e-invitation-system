'use client';

import Link from 'next/link';
import { Eye, Flame, Sparkles } from 'lucide-react';
import {
  ChungDoiCoverRenderer,
  inferCoverStyleForTemplate,
} from '@/components/ChungDoiCoverRenderer';
import type { WeddingTemplate } from '@/types';

interface TemplateCardProps {
  template: WeddingTemplate;
  onPreview?: (template: WeddingTemplate) => void;
  compact?: boolean;
}

export default function TemplateCard({ template, onPreview, compact = false }: TemplateCardProps) {
  const coverStyle = inferCoverStyleForTemplate(template.id);

  return (
    <div className="group flex flex-col rounded-2xl overflow-hidden bg-white border border-[#ECE4DC] shadow-[0_2px_12px_rgba(30,20,15,0.05)] hover:shadow-[0_14px_34px_rgba(30,20,15,0.12)] transition-all duration-300 hover:-translate-y-1">
      {/* Unobstructed Pinterest / E-Weds style invitation preview */}
      <div
        className={`relative w-full overflow-hidden bg-[#FAF7F2] ${
          compact ? 'h-[285px]' : 'h-[330px]'
        }`}
      >
        <div className="w-full h-full transition-transform duration-500 ease-out group-hover:scale-[1.03]">
          <ChungDoiCoverRenderer
            style={coverStyle}
            palette={template.palette}
            groomName="សុខ ដារ៉ា"
            brideName="ចាន់ សុខា"
            sealText={template.sealText}
            compact
          />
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

      {/* Clean E-Weds / Pinterest Footer Below Preview (Never Covers Couple Names) */}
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
