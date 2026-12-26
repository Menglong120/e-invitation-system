'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BookHeart,
  Check,
  ChevronDown,
  Gift,
  Globe,
  Images,
  MapPin,
  Palette,
  PlayCircle,
  Smartphone,
  Sparkles,
  Users,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useSite } from '@/context/SiteContext';
import TemplateCard from '@/components/TemplateCard';
import { CouplePhotoFrame } from '@/components/CouplePhotoFrame';
import { LUXURY_EASE, RevealSection, StaggerItem } from '@/components/MotionPrimitives';

export default function HomePage() {
  const { bootstrap } = useSite();
  const settings = bootstrap?.settings;
  const templates = bootstrap?.templates || [];
  const pricing = bootstrap?.pricing || [];
  const faqs = bootstrap?.faqs || [];
  const guides = bootstrap?.guides || [];

  const [openFaq, setOpenFaq] = useState<string | null>('faq-1');
  const [switchDemoIdx, setSwitchDemoIdx] = useState(0);

  const popularTemplates = templates.filter((t) => t.isPopular).slice(0, 8);
  const demoTemplates = templates.slice(0, 6);
  const activeDemo = demoTemplates[switchDemoIdx] || templates[0];

  const features = [
    {
      icon: Smartphone,
      title: 'បង្ហាញស្អាតគ្រប់ទូរស័ព្ទ',
      desc: 'រចនាឡើងយ៉ាងប្រណីតសម្រាប់ទូរស័ព្ទដៃ ថេប្លេត និងកុំព្យូទ័រ ងាយស្រួលមើលគ្រប់ពេល។',
    },
    {
      icon: Palette,
      title: 'ម៉ូដធៀបការប្រណីតៗ',
      desc: 'មានចាប់ពីម៉ូដប្រពៃណីខ្មែរ រហូតដល់ម៉ូដសាមញ្ញទំនើប ស័ក្តិសមគ្រប់រសនិយម។',
    },
    {
      icon: MapPin,
      title: 'ផែនទី Google Maps',
      desc: 'ភ្ញៀវអាចចុចមើលផែនទី និងបើកផ្លូវទៅកាន់ទីតាំងពិធីមង្គលការបានភ្លាមៗក្នុងមួយចុច។',
    },
    {
      icon: Images,
      title: 'អាល់ប៊ុមរូបភាពអាពាហ៍ពិពាហ៍',
      desc: 'បង្ហាញរូបភាព Pre-Wedding ដ៏ស្រស់ស្អាតរបស់អ្នកជាមួយកម្រងរូបភាពដ៏ទាក់ទាញ។',
    },
    {
      icon: BookHeart,
      title: 'សៀវភៅជូនពរអនឡាញ',
      desc: 'ភ្ញៀវកិត្តិយសអាចសរសេរពាក្យជូនពរផ្ទាល់លើធៀបការឌីជីថលរបស់អ្នកបានភ្លាមៗ។',
    },
    {
      icon: Gift,
      title: 'ប្រអប់ចំណងដៃ KHQR / ធនាគារ',
      desc: 'ទទួលចំណងដៃតាម ABA, ACLEDA ឬ KHQR បានយ៉ាងងាយស្រួល និងមានរបៀបរៀបរយ។',
    },
  ];

  return (
    <div>
      {/* HERO */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#FBF4EE] via-[#FDFBF8] to-[#FDFBF8] pt-14 pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, ease: LUXURY_EASE }}
            className="lg:col-span-7"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#F5E8E6] text-[#7A1C24] text-xs font-semibold mb-6">
              <Sparkles className="w-3.5 h-3.5" />
              {settings?.tagline || 'ធៀបការអនឡាញទំនើប និងឥតគិតថ្លៃ'}
            </div>

            <h1 className="font-khmer-display text-2xl sm:text-4xl lg:text-[2.6rem] text-[#2B1B1D] leading-[1.6]">
              «{settings?.heroQuote || 'ពេលវេលាដើរលឿន ប៉ុន្តែសេចក្តីស្រឡាញ់តែងតែរកឃើញផ្លូវ'}»
            </h1>

            <p className="mt-6 text-base sm:text-lg text-[#5E4B4E] max-w-2xl leading-relaxed">
              {settings?.heroSubtitle ||
                'ធៀបការឌីជីថលបែបទំនើបរួមបញ្ចូលប្រពៃណី៖ ចែករំលែកថ្ងៃសិរីមង្គលរបស់អ្នកបានលឿន ងាយស្រួល និងទៅដល់ភ្ញៀវគ្រប់ទីកន្លែង។'}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                href="/create"
                className="px-7 py-3.5 rounded-full bg-[#7A1C24] hover:bg-[#5C1219] text-white font-semibold text-sm shadow-lg shadow-[#7A1C24]/20 inline-flex items-center gap-2 transition"
              >
                បង្កើតឥឡូវនេះ <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/i/sokha-and-dara?guest=%E1%9E%9B%E1%9F%84%E1%9E%80+%E1%9E%9C%E1%9E%B7%E1%9E%85%E1%9E%B7%E1%9E%8F%E1%9F%92%E1%9E%9A"
                className="px-6 py-3.5 rounded-full border border-[#DECFC4] bg-white hover:bg-[#F7EFEA] text-[#2B1B1D] font-semibold text-sm transition"
              >
                មើលគំរូធៀបការផ្ទាល់
              </Link>
            </div>

            <p className="mt-4 text-xs text-[#7D6669] font-medium">
              {settings?.heroBadge || 'បង្កើតដោយឥតគិតថ្លៃ · សាកល្បង ៣ ថ្ងៃ · បង់ប្រាក់តែពេលអ្នកពេញចិត្ត'}
            </p>
          </motion.div>

          {/* Phone Preview Mockup — Minimalism V3 Editorial Style */}
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.85, delay: 0.15, ease: LUXURY_EASE }}
            className="lg:col-span-5 flex justify-center"
          >
            <div className="w-[310px] sm:w-[340px] rounded-[2.5rem] bg-[#1F1A17] p-3 shadow-2xl border-4 border-[#3A2E2B] animate-float-slow">
              <div className="rounded-[2rem] bg-white overflow-hidden border border-[#C9A25B]/30">
                {/* Top Half: Full-Bleed Couple Photo + Vertical Khmer Date */}
                <div className="relative h-64 w-full overflow-hidden">
                  <img
                    src="https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=800&q=80"
                    alt="គូស្វាមីភរិយា"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-b from-black/15 via-transparent to-black/25" />
                  <span
                    className="absolute right-3 top-5 text-[10px] tracking-[0.28em] text-white/90 font-medium drop-shadow"
                    style={{ writingMode: 'vertical-rl' }}
                  >
                    ១៨ · ១១ · ២០២៦
                  </span>
                </div>

                {/* Bottom Half: Clean Editorial Typography + Gold Monogram */}
                <div className="p-6 text-left bg-white">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-[10px] tracking-[0.22em] text-[#8B7376]">
                        សិរីមង្គលអាពាហ៍ពិពាហ៍
                      </p>
                      <div className="w-10 h-[2px] bg-[#7A1C24] my-2.5" />
                      <div className="font-khmer-display text-xl text-[#7A1C24] leading-relaxed">
                        <div>សុខ ដារ៉ា</div>
                        <div>ចាន់ សុខា</div>
                      </div>
                    </div>
                    <span className="font-script text-5xl text-[#C9A25B]/60 leading-none select-none pt-3 pr-1">
                      ♥
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-2 text-[11px]">
                    <div className="p-2.5 rounded-xl bg-[#FAF5F0] border border-[#EDE3DA]">
                      <div className="text-[#8B7376]">ពិធីពេលព្រឹក</div>
                      <div className="font-semibold text-[#2B1B1D]">០៧:០០ ព្រឹក</div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-[#FAF5F0] border border-[#EDE3DA]">
                      <div className="text-[#8B7376]">ពិសាភោជនាហារ</div>
                      <div className="font-semibold text-[#2B1B1D]">០៥:០០ ល្ងាច</div>
                    </div>
                  </div>

                  <Link
                    href="/i/sokha-and-dara?guest=%E1%9E%9B%E1%9F%84%E1%9E%80+%E1%9E%9C%E1%9E%B7%E1%9E%85%E1%9E%B7%E1%9E%8F%E1%9F%92%E1%9E%9A"
                    className="mt-4 block w-full text-center py-2.5 rounded-full bg-[#7A1C24] text-white text-xs font-semibold hover:bg-[#5C1219] transition btn-shimmer"
                  >
                    បើកធៀបការពេញលេញ
                  </Link>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 24/7 SUPPORT */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-4 mb-16">
        <div className="rounded-2xl bg-white border border-[#EDE3DA] p-6 sm:p-8 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <h2 className="font-khmer-display text-xl text-[#2B1B1D]">
              ពេលអ្នកត្រូវការ យើងនៅទីនេះជានិច្ច
            </h2>
            <p className="mt-1.5 text-sm text-[#6E5659]">
              {settings?.supportNote ||
                'ក្រុមការងាររបស់យើងត្រៀមជួយអ្នក ២៤/៧។ ទាក់ទងមកយើងគ្រប់ពេលដែលអ្នកត្រូវការជំនួយ។'}
            </p>
          </div>
          <div className="flex flex-wrap gap-6 shrink-0">
            <div>
              <div className="text-xs text-[#8B7376]">រយៈពេលឆ្លើយតប</div>
              <div className="font-semibold text-[#7A1C24]">
                {settings?.supportReplyTime || 'ជាធម្មតាក្រោម ១ នាទី'}
              </div>
            </div>
            <div>
              <div className="text-xs text-[#8B7376]">ជួយកែសម្រួល</div>
              <div className="font-semibold text-[#2B1B1D]">រហូតដល់អ្នកពេញចិត្ត</div>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center max-w-2xl mx-auto">
          <span className="text-xs font-semibold text-[#7A1C24]">មុខងារពេញលេញ</span>
          <h2 className="mt-2 font-khmer-display text-2xl sm:text-3xl text-[#2B1B1D]">
            ធៀបការមួយ មានអ្វីគ្រប់យ៉ាងសម្រាប់ពិធីមង្គលការរបស់អ្នក
          </h2>
        </div>

        <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f, idx) => {
            const Icon = f.icon;
            return (
              <StaggerItem key={f.title} index={idx}>
                <div className="h-full p-6 rounded-2xl bg-white border border-[#EDE3DA] hover:border-[#C9A25B] hover:-translate-y-1 transition duration-300 shadow-sm hover:shadow-md">
                  <div className="w-11 h-11 rounded-xl bg-[#F5E8E6] text-[#7A1C24] flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-semibold text-base text-[#2B1B1D]">{f.title}</h3>
                  <p className="mt-2 text-sm text-[#6E5659] leading-relaxed">{f.desc}</p>
                </div>
              </StaggerItem>
            );
          })}
        </div>
      </section>

      {/* POPULAR TEMPLATES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-semibold text-[#7A1C24]">ពេញនិយមបំផុត</span>
            <h2 className="mt-1 font-khmer-display text-2xl sm:text-3xl text-[#2B1B1D]">
              ម៉ូដធៀបការប្រណីតៗ
            </h2>
            <p className="mt-1 text-sm text-[#6E5659]">
              ជ្រើសរើសម៉ូដធៀបការដែលអ្នកពេញចិត្ត — អាចបន្ថែម ឬកែសម្រួលផ្ទាល់ពីផ្ទាំង Admin។
            </p>
          </div>
          <Link
            href="/templates"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#7A1C24] hover:underline"
          >
            មើលម៉ូដទាំងអស់ ({templates.length}) <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {popularTemplates.map((tpl, idx) => (
            <StaggerItem key={tpl.id} index={idx}>
              <TemplateCard template={tpl} compact />
            </StaggerItem>
          ))}
        </div>
      </section>

      {/* INTERACTIVE TEMPLATE SWITCHER */}
      {activeDemo && (
        <section className="bg-[#F7EFEA] py-16 my-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6">
              <span className="text-xs font-semibold text-[#7A1C24]">ប្តូរម៉ូដបានដោយសេរី</span>
              <h2 className="mt-2 font-khmer-display text-2xl sm:text-3xl text-[#2B1B1D]">
                ប្តូរម៉ូដធៀបការដោយមិនបាច់វាយព័ត៌មានឡើងវិញ
              </h2>
              <p className="mt-4 text-sm sm:text-base text-[#5E4B4E] leading-relaxed">
                ជ្រើសរើសម៉ូដថ្មីបានគ្រប់ពេលដោយឥតគិតថ្លៃ។ ឈ្មោះគូស្វាមីភរិយា ឈ្មោះមាតាបិតា
                កាលបរិច្ឆេទ ទីតាំង និងរូបភាពទាំងអស់នៅរក្សាដដែល។
              </p>

              <div className="mt-6 flex flex-wrap gap-2">
                {demoTemplates.map((tpl, idx) => (
                  <button
                    key={tpl.id}
                    onClick={() => setSwitchDemoIdx(idx)}
                    className={`px-3.5 py-2 rounded-full text-xs font-semibold border transition flex items-center gap-2 ${idx === switchDemoIdx
                      ? 'bg-[#7A1C24] text-white border-[#7A1C24]'
                      : 'bg-white text-[#4B3B3D] border-[#E5D8CE] hover:border-[#7A1C24]'
                      }`}
                  >
                    <span
                      className="w-3 h-3 rounded-full border border-white/60"
                      style={{ backgroundColor: tpl.palette.primary }}
                    />
                    {tpl.name}
                  </button>
                ))}
              </div>
            </div>

            <RevealSection className="lg:col-span-6 flex justify-center">
              <motion.div
                key={activeDemo.id}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.45, ease: LUXURY_EASE }}
                className="w-full max-w-md rounded-3xl p-8 shadow-xl border text-center"
                style={{
                  backgroundColor: activeDemo.palette.bg,
                  borderColor: activeDemo.palette.accent,
                }}
              >
                <div
                  className="rounded-2xl p-8 border transition-all duration-300"
                  style={{
                    backgroundColor: activeDemo.palette.surface,
                    borderColor: `${activeDemo.palette.accent}88`,
                  }}
                >
                  <div className="text-xs" style={{ color: activeDemo.palette.muted }}>
                    សិរីមង្គលអាពាហ៍ពិពាហ៍
                  </div>
                  <div
                    className="mt-4 font-khmer-display text-2xl sm:text-3xl"
                    style={{ color: activeDemo.palette.primary }}
                  >
                    សុខ ដារ៉ា &amp; ចាន់ សុខា
                  </div>
                  <div className="mt-3 text-xs font-medium" style={{ color: activeDemo.palette.text }}>
                    ១៨ វិច្ឆិកា ២០២៦ · មជ្ឈមណ្ឌលកោះពេជ្រ
                  </div>
                  <div
                    className="mt-6 w-12 h-12 mx-auto rounded-full flex items-center justify-center text-white text-base border-2 shadow"
                    style={{
                      backgroundColor: activeDemo.palette.primary,
                      borderColor: activeDemo.palette.accent,
                    }}
                  >
                    {activeDemo.sealText || '♥'}
                  </div>
                </div>
              </motion.div>
            </RevealSection>
          </div>
        </section>
      )}

      {/* GUEST MANAGER & MULTI-LANGUAGE */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 lg:grid-cols-2 gap-10">
        <div className="rounded-3xl bg-white border border-[#EDE3DA] p-8 shadow-sm flex flex-col justify-between">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#7A1C24]">
              <Users className="w-4 h-4" /> គ្រប់គ្រងភ្ញៀវ និង RSVP
            </div>
            <h3 className="mt-2 font-khmer-display text-2xl text-[#2B1B1D]">
              ដឹងច្បាស់ថាអ្នកណាខ្លះនឹងចូលរួម
            </h3>
            <ul className="mt-5 space-y-3 text-sm text-[#5E4B4E]">
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[#7A1C24] mt-1 shrink-0" />
                បន្ថែមឈ្មោះភ្ញៀវម្តងម្នាក់ ឬម្តងច្រើននាក់ និងបែងចែកតាមក្រុម ឬលេខតុ។
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[#7A1C24] mt-1 shrink-0" />
                បង្កើតតំណភ្ជាប់ផ្ទាល់ខ្លួនសម្រាប់ភ្ញៀវម្នាក់ៗ ដោយបង្ហាញឈ្មោះភ្ញៀវលើស្រោមសំបុត្រ។
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[#7A1C24] mt-1 shrink-0" />
                តាមដានចំនួនភ្ញៀវចូលរួម មិនអាចចូលរួម ចំនួនកៅអី និងកំណត់ចំណាំម្ហូបអាហារ។
              </li>
            </ul>
          </div>
          <div className="mt-7">
            <Link
              href="/guests"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#7A1C24] text-white text-sm font-semibold hover:bg-[#5C1219] transition"
            >
              បើកប្រព័ន្ធគ្រប់គ្រងភ្ញៀវ <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        <div className="rounded-3xl bg-white border border-[#EDE3DA] p-8 shadow-sm flex flex-col justify-between">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#7A1C24]">
              <Globe className="w-4 h-4" /> គាំទ្រពហុភាសា
            </div>
            <h3 className="mt-2 font-khmer-display text-2xl text-[#2B1B1D]">
              ធៀបការ ២ ភាសាសម្រាប់ភ្ញៀវជាតិ និងអន្តរជាតិ
            </h3>
            <p className="mt-3 text-sm text-[#5E4B4E] leading-relaxed">
              បង្ហាញធៀបការរបស់អ្នកជាភាសាខ្មែរ និងភាសាអង់គ្លេស ឬភាសាផ្សេងៗទៀតក្នុងពេលតែមួយ។
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {(settings?.languages || []).map((lang) => (
                <span
                  key={lang}
                  className="px-3 py-1 rounded-full bg-[#F7EFEA] text-[#4B3B3D] text-xs font-medium"
                >
                  {lang}
                </span>
              ))}
            </div>
          </div>
          {settings?.videoExportEnabled && (
            <div className="mt-6 p-4 rounded-2xl bg-[#FBF4EE] border border-[#EDE3DA] flex items-center gap-3">
              <PlayCircle className="w-8 h-8 text-[#7A1C24] shrink-0" />
              <div className="text-xs text-[#5E4B4E]">
                <span className="font-semibold text-[#2B1B1D] block">
                  វីដេអូធៀបការ Full HD សម្រាប់ Stories &amp; Reels
                </span>
                ទាញយកវីដេអូធៀបការសម្រាប់ចែករំលែកលើ Facebook និង Telegram យ៉ាងងាយស្រួល។
              </div>
            </div>
          )}
        </div>
      </section>

      {/* PRICING */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14" id="pricing">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-semibold text-[#7A1C24]">តម្លៃសមរម្យ</span>
          <h2 className="mt-2 font-khmer-display text-2xl sm:text-3xl text-[#2B1B1D]">
            បង់ប្រាក់តែម្តង ប្រើប្រាស់ជារៀងរហូត
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {pricing.map((plan) => (
            <div
              key={plan.id}
              className={`rounded-3xl p-7 border flex flex-col justify-between ${plan.highlighted
                ? 'bg-[#2B1B1D] text-white border-[#C9A25B] shadow-xl'
                : 'bg-white text-[#2B1B1D] border-[#EDE3DA] shadow-sm'
                }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-bold text-lg">{plan.name}</h3>
                  {plan.badge && (
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold shrink-0 ${plan.highlighted
                        ? 'bg-[#C9A25B] text-[#2B1B1D]'
                        : 'bg-[#F5E8E6] text-[#7A1C24]'
                        }`}
                    >
                      {plan.badge}
                    </span>
                  )}
                </div>
                <div className="mt-4 flex items-baseline gap-2">
                  <span className="text-3xl font-bold">{plan.price}</span>
                  {plan.localPrice && (
                    <span
                      className={`text-xs ${plan.highlighted ? 'text-[#D6C3BE]' : 'text-[#8B7376]'
                        }`}
                    >
                      ({plan.localPrice})
                    </span>
                  )}
                </div>
                <p
                  className={`mt-1 text-xs ${plan.highlighted ? 'text-[#D6C3BE]' : 'text-[#6E5659]'
                    }`}
                >
                  {plan.period}
                </p>

                <ul className="mt-6 space-y-2.5 text-sm">
                  {(plan.features || []).map((feat, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <Check
                        className={`w-4 h-4 mt-1 shrink-0 ${plan.highlighted ? 'text-[#E5C687]' : 'text-[#7A1C24]'
                          }`}
                      />
                      <span className={plan.highlighted ? 'text-[#F3EAE6]' : 'text-[#4B3B3D]'}>
                        {feat}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <Link
                href="/create"
                className={`mt-8 block text-center py-3 rounded-full text-sm font-semibold transition ${plan.highlighted
                  ? 'bg-[#C9A25B] hover:bg-[#b89048] text-[#2B1B1D]'
                  : 'bg-[#7A1C24] hover:bg-[#5C1219] text-white'
                  }`}
              >
                ចាប់ផ្តើមឥឡូវនេះ
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* GUIDES */}
      {guides.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="mb-8">
            <span className="text-xs font-semibold text-[#7A1C24]">គន្លឹះមង្គលការ</span>
            <h2 className="mt-1 font-khmer-display text-2xl sm:text-3xl text-[#2B1B1D]">
              អត្ថបទណែនាំសម្រាប់ថ្ងៃសិរីមង្គលរបស់អ្នក
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {guides.map((g) => (
              <div
                key={g.id}
                className="p-5 rounded-2xl bg-white border border-[#EDE3DA] hover:shadow-md transition"
              >
                <div className="flex items-center justify-between text-[11px] font-semibold text-[#7A1C24] mb-2">
                  <span>{g.category}</span>
                  <span className="text-[#8B7376]">{g.readTime}</span>
                </div>
                <h3 className="font-semibold text-sm text-[#2B1B1D] leading-snug">{g.title}</h3>
                <p className="mt-2 text-xs text-[#6E5659] leading-relaxed">{g.summary}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* FAQ */}
      {faqs.length > 0 && (
        <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="text-center mb-10">
            <span className="text-xs font-semibold text-[#7A1C24]">សំណួរដែលសួរញឹកញាប់</span>
            <h2 className="mt-1 font-khmer-display text-2xl sm:text-3xl text-[#2B1B1D]">
              សំណួរ និងចម្លើយ (FAQ)
            </h2>
          </div>
          <div className="space-y-3">
            {faqs.map((f) => {
              const isOpen = openFaq === f.id;
              return (
                <div
                  key={f.id}
                  className="rounded-2xl bg-white border border-[#EDE3DA] overflow-hidden"
                >
                  <button
                    onClick={() => setOpenFaq(isOpen ? null : f.id)}
                    className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 font-semibold text-[#2B1B1D] text-sm sm:text-base"
                  >
                    <span>{f.question}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#7A1C24] transition-transform shrink-0 ${isOpen ? 'rotate-180' : ''
                        }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 text-sm text-[#5E4B4E] leading-relaxed border-t border-[#F5ECE4] pt-3">
                      {f.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
