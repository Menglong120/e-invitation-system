import type {
  ChungDoiCoverStyle,
  DesignOptions,
  InvitationPageLayout,
  TemplatePalette,
} from '@/types';

export const COVER_STYLE_OPTIONS: {
  id: ChungDoiCoverStyle;
  label: string;
  subtitle: string;
}[] = [
  { id: 'khmer-gold-frame', label: 'ស៊ុមមាសប្រណីត', subtitle: 'Royal Gold Double-Border Arch' },
  { id: 'lotus-watercolor', label: 'ផ្កាឈូកពណ៌ទឹក', subtitle: 'Lotus V2 Green Style' },
  { id: 'curved-banner', label: 'ក្បាលកោងសុភមង្គល', subtitle: 'Double Happiness Green / Red' },
  { id: 'envelope-polaroid', label: 'ស្រោមសំបុត្រ & រូបភាព', subtitle: 'Minimalism Dark Red / Brown' },
  { id: 'taped-polaroid', label: 'រូបភាពបិទស្កុត', subtitle: 'Taped Polaroid & Wax Seal' },
  { id: 'scalloped-arch', label: 'ស៊ុមនាគហង្សប្រពៃណី', subtitle: 'Dragon Phoenix V3 Red' },
  { id: 'baroque-mirror', label: 'កញ្ចក់រាជវាំងបារ៉ូក', subtitle: 'Baroque II Royal Mirror' },
  { id: 'oval-wreath', label: 'កម្រងផ្ការាងពងក្រពើ', subtitle: 'Calla Lily / Jasmine Oval' },
  { id: 'glass-ribbon', label: 'សួនកញ្ចក់ & បូសូត្រ', subtitle: 'Glass Garden / Silk Ribbon' },
  { id: 'couple-circles', label: 'រូបរង្វង់គូស្នេហ៍', subtitle: 'Couple Circles & Ribbon' },
  { id: 'shuangxi-pattern', label: 'លំនាំ囍សុភមង្គល', subtitle: 'Double Happiness Pattern' },
  { id: 'porcelain-plate', label: 'ចានប៉សឺឡែនខៀវស', subtitle: 'Blue & White Porcelain' },
  { id: 'moorish-keyhole', label: 'ខ្លោងទ្វារវាំងអារ៉ាប់', subtitle: 'Qasr Palace Keyhole' },
  { id: 'mandap-pavilion', label: 'រោងមណ្ឌប & កម្រងផ្កា', subtitle: 'Mandap Marigold Arch' },
  { id: 'moon-gate-blossom', label: 'ទ្វារព្រះចន្ទ & ផ្កាសាគូរ៉ា', subtitle: 'Cherry Blossom Moon Gate' },
  { id: 'santorini-dome', label: 'ដំបូលខៀវសមុទ្រ', subtitle: 'Santorini / Riviera Dome' },
  { id: 'papel-picado', label: 'ទង់ក្រដាសពិធីបុណ្យ', subtitle: 'Papel Picado Fiesta' },
  { id: 'royal-brocade', label: 'ក្រណាត់ព្រែរាជវាំង', subtitle: 'Royal Brocade Damask' },
  { id: 'marble-painterly', label: 'ថ្មម៉ាប & គំនូរប្រេង', subtitle: 'Marble / Impasto Art' },
  { id: 'pixel-retro', label: 'ហ្គេមភីកសែល', subtitle: 'Pixel Retro Game' },
  { id: 'lace-doily', label: 'ស៊ុមដាន់តែលពណ៌ស', subtitle: 'Applique Lace Doily' },
  { id: 'boho-dried', label: 'ផ្កាស្ងួតបូហូ', subtitle: 'Boho Dried Flower Arch' },
  { id: 'stained-glass', label: 'បង្អួចកញ្ចក់ពណ៌', subtitle: 'Crystal / Chateau Glass' },
  { id: 'editorial-minimal', label: 'ទស្សនាវដ្តីសាមញ្ញ', subtitle: 'Minimalism V3 Editorial' },
];

export const PAGE_LAYOUT_STYLES: {
  id: InvitationPageLayout;
  label: string;
  subtitle: string;
  previewBg: string;
  previewAccent: string;
}[] = [
  {
    id: 'classic-khmer',
    label: 'ប្រពៃណីខ្មែរប្រណីត',
    subtitle: 'ស៊ុមមាសខ្មែរ & ក្បាច់ប្រពៃណី',
    previewBg: '#FAF5F0',
    previewAccent: '#7A1C24',
  },
  {
    id: 'editorial-magazine',
    label: 'ទស្សនាវដ្តីទំនើប (Editorial)',
    subtitle: 'រូបភាពពេញអេក្រង់ បែប Pinterest',
    previewBg: '#F9F8F6',
    previewAccent: '#23201D',
  },
  {
    id: 'romantic-arch',
    label: 'ខ្លោងទ្វារផ្ការ៉ូមែនទិក',
    subtitle: 'ស៊ុមរូបកោង Arch & ទន់ភ្លន់',
    previewBg: '#FFF7FA',
    previewAccent: '#B85D78',
  },
  {
    id: 'modern-velvet',
    label: 'វ៉ែលវ៉េតងងឹតប្រណីត (Velvet)',
    subtitle: 'ផ្ទៃងងឹតរាត្រី & អក្សរមាសភ្លឺ',
    previewBg: '#1D1417',
    previewAccent: '#E5C687',
  },
];

export interface ColorMoodPreset {
  id: string;
  label: string;
  palette?: TemplatePalette;
}

export const COLOR_MOOD_PRESETS: ColorMoodPreset[] = [
  { id: 'default', label: 'តាមម៉ូដដើម' },
  {
    id: 'royal-burgundy',
    label: 'ក្រហមមាសរាជវាំង',
    palette: {
      bg: '#FAF5F0',
      surface: '#FFFFFF',
      primary: '#7A1C24',
      accent: '#C9A25B',
      text: '#2B1B1D',
      muted: '#6E5659',
    },
  },
  {
    id: 'sage-garden',
    label: 'សួនបៃតងធម្មជាតិ',
    palette: {
      bg: '#F3F7F4',
      surface: '#FFFFFF',
      primary: '#2F5D46',
      accent: '#A9C4B1',
      text: '#1B2E24',
      muted: '#536D5F',
    },
  },
  {
    id: 'blush-rose',
    label: 'ផ្កាកុលាបផ្អែមល្ហែម',
    palette: {
      bg: '#FFF6F9',
      surface: '#FFFFFF',
      primary: '#A84E6A',
      accent: '#E2A9BC',
      text: '#381E27',
      muted: '#7B5A65',
    },
  },
  {
    id: 'midnight-navy',
    label: 'ខៀវចាស់ប្រណីត',
    palette: {
      bg: '#F3F6FB',
      surface: '#FFFFFF',
      primary: '#1C315E',
      accent: '#9CB3D8',
      text: '#142038',
      muted: '#546482',
    },
  },
  {
    id: 'champagne-gold',
    label: 'មាសស្រាលប្រណីត',
    palette: {
      bg: '#FCF9F1',
      surface: '#FFFFFF',
      primary: '#8E6A20',
      accent: '#D8B66B',
      text: '#322714',
      muted: '#7A6B4F',
    },
  },
];

export const KHMER_DIVIDERS = [
  { id: 'd2', label: 'ក្បាច់ទី ១', src: '/images/divider_2.png' },
  { id: 'd3', label: 'ក្បាច់ទី ២', src: '/images/divider_3.png' },
  { id: 'd4', label: 'ក្បាច់ទី ៣', src: '/images/divider_4.png' },
  { id: 'd5', label: 'ក្បាច់ទី ៤', src: '/images/divider_5.png' },
  { id: 'd6', label: 'ក្បាច់ទី ៥', src: '/images/divider_6.png' },
];

export const DEFAULT_DESIGN: Required<DesignOptions> = {
  pageLayout: 'classic-khmer',
  coverStyle: 'khmer-gold-frame',
  sectionTheme: 'auto',
  countdownStyle: 'boxes',
  agendaStyle: 'cards',
  colorPreset: 'default',
  backdropStyle: 'botanical',
  cardStyle: 'rounded',
  galleryStyle: 'skiper16',
  dividerImage: '/images/divider_2.png',
  showPetals: true,
  sections: {
    countdown: true,
    agenda: true,
    story: true,
    gallery: true,
    rsvp: true,
    guestbook: true,
  },
};

export function resolveDesign(design?: DesignOptions): Required<DesignOptions> {
  return {
    ...DEFAULT_DESIGN,
    ...(design || {}),
    sections: {
      ...DEFAULT_DESIGN.sections,
      ...(design?.sections || {}),
    },
  };
}

export function resolvePalette(
  templatePalette: TemplatePalette,
  design?: DesignOptions
): TemplatePalette {
  const presetId = design?.colorPreset;
  if (presetId && presetId !== 'default') {
    const found = COLOR_MOOD_PRESETS.find((p) => p.id === presetId);
    if (found?.palette) return found.palette;
  }
  return templatePalette;
}
