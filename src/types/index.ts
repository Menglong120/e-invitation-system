export interface TemplatePalette {
  bg: string;
  surface: string;
  primary: string;
  accent: string;
  text: string;
  muted: string;
}

export interface WeddingTemplate {
  id: string;
  name: string;
  category: string;
  description: string;
  tags: string[];
  isNew: boolean;
  isPopular: boolean;
  isActive: boolean;
  palette: TemplatePalette;
  fontStyle: 'moul' | 'script';
  sealText: string;
}

export interface GiftBoxInfo {
  enabled: boolean;
  bankName: string;
  accountName: string;
  accountNumber: string;
  note: string;
  qrImageUrl?: string;
}

export interface RsvpQuestions {
  askShuttle: boolean;
  askMealNotes: boolean;
  askSongRequest: boolean;
}

export interface Wish {
  id: string;
  author: string;
  message: string;
  createdAt: string;
}

export interface CeremonyAgendaItem {
  time: string;
  title: string;
  description?: string;
}

export type InvitationPageLayout =
  | 'classic-khmer'
  | 'editorial-magazine'
  | 'romantic-arch'
  | 'modern-velvet';

export type ChungDoiCoverStyle =
  | 'khmer-gold-frame'
  | 'envelope-polaroid'
  | 'taped-polaroid'
  | 'scalloped-arch'
  | 'lotus-watercolor'
  | 'curved-banner'
  | 'couple-circles'
  | 'baroque-mirror'
  | 'oval-wreath'
  | 'glass-ribbon'
  | 'shuangxi-pattern'
  | 'porcelain-plate'
  | 'moorish-keyhole'
  | 'mandap-pavilion'
  | 'moon-gate-blossom'
  | 'santorini-dome'
  | 'papel-picado'
  | 'royal-brocade'
  | 'marble-painterly'
  | 'pixel-retro'
  | 'lace-doily'
  | 'boho-dried'
  | 'stained-glass'
  | 'editorial-minimal';

export type SectionThemeId =
  | 'classic'
  | 'imperial-red'
  | 'lotus-garden'
  | 'porcelain'
  | 'palace-gold'
  | 'mandap'
  | 'sakura'
  | 'seaside'
  | 'fiesta'
  | 'pixel'
  | 'lace'
  | 'boho'
  | 'cathedral'
  | 'editorial'
  | 'scrapbook';

export type KhmerFlowerStyle =
  | 'pkha-chhouk'
  | 'romduol'
  | 'kbach-phni-tes'
  | 'pkha-chan'
  | 'pkha-mali'
  | 'kbach-krong';

export type CountdownStyle =
  | 'boxes'
  | 'circles'
  | 'minimal'
  | 'diamonds'
  | 'arch'
  | 'solid-royal';

export type AgendaStyle =
  | 'timeline'
  | 'cards'
  | 'numbered'
  | 'centered'
  | 'two-column';

export interface DesignOptions {
  pageLayout?: InvitationPageLayout;
  coverStyle?: ChungDoiCoverStyle;
  /** Styling of the content sections; 'auto' follows the cover style. */
  sectionTheme?: SectionThemeId | 'auto';
  /** Khmer floral corner & crest ornament style. */
  flowerStyle?: KhmerFlowerStyle;
  countdownStyle?: CountdownStyle;
  agendaStyle?: AgendaStyle;
  colorPreset?: string;
  backdropStyle?: 'botanical' | 'linen' | 'silk-gradient';
  cardStyle?: 'rounded' | 'sharp' | 'glass';
  galleryStyle?: 'skiper16' | 'editorial' | 'grid' | 'carousel';
  dividerImage?: string;
  showPetals?: boolean;
  sections?: {
    countdown?: boolean;
    agenda?: boolean;
    story?: boolean;
    gallery?: boolean;
    rsvp?: boolean;
    guestbook?: boolean;
  };
}

export type InvitationStatus = 'trial' | 'paid' | 'draft' | 'suspended';

export interface WeddingMusicInfo {
  enabled: boolean;
  title?: string;
  url: string;
}

export interface Invitation {
  id: string;
  slug: string;
  templateId: string;
  envelopeImage?: string;
  design?: DesignOptions;
  music?: WeddingMusicInfo;
  status: InvitationStatus;
  coverMode?: 'frame' | 'text';
  couplePhotoUrl?: string;
  agenda?: CeremonyAgendaItem[];
  isBilingual: boolean;
  secondaryLanguage: string;
  groomName: string;
  brideName: string;
  groomParents: string;
  brideParents: string;
  weddingDate: string;
  ceremonyTime: string;
  receptionTime: string;
  venueName: string;
  venueAddress: string;
  mapUrl: string;
  loveStory: string;
  greetingMessage: string;
  photos: string[];
  giftBox: GiftBoxInfo;
  rsvpQuestions: RsvpQuestions;
  wishes: Wish[];
  views: number;
  ownerEmail: string;
  createdAt: string;
  updatedAt: string;
  stats?: {
    totalGuests: number;
    attending: number;
    declined: number;
    pending: number;
  };
}

export type GuestStatus = 'pending' | 'attending' | 'declined';

export interface Guest {
  id: string;
  invitationId: string;
  name: string;
  group: string;
  greeting: string;
  status: GuestStatus;
  partySize: number;
  needShuttle: boolean;
  mealNotes: string;
  songRequest: string;
  updatedAt: string;
}

export interface PricingPlan {
  id: string;
  name: string;
  price: string;
  localPrice: string;
  period: string;
  badge: string;
  highlighted: boolean;
  isActive: boolean;
  features: string[];
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  isActive: boolean;
}

export interface WeddingGuide {
  id: string;
  title: string;
  readTime: string;
  category: string;
  summary: string;
  isActive: boolean;
}

export interface SiteSettings {
  brandName: string;
  brandSuffix: string;
  tagline: string;
  heroQuote: string;
  heroSubtitle: string;
  heroBadge: string;
  announcementEnabled: boolean;
  announcementText: string;
  supportReplyTime: string;
  supportNote: string;
  contactEmail: string;
  paymentTelegram?: string;
  trialDays: number;
  defaultCurrency: string;
  bilingualEnabled: boolean;
  videoExportEnabled: boolean;
  resellerEnabled: boolean;
  maintenanceMode: boolean;
  languages: string[];
}

export interface AdminUser {
  email: string;
  passwordHash: string;
  name: string;
}

export interface TelegramAuthPayload {
  id: number | string;
  first_name: string;
  last_name?: string;
  username?: string;
  photo_url?: string;
  auth_date: number | string;
  hash: string;
}

export interface UserAccount {
  id: string;
  name: string;
  phone: string;
  email?: string;
  telegramId?: string;
  telegramUsername?: string;
  telegramPhotoUrl?: string;
  passwordHash: string;
  createdAt: string;
}

export interface PublicUser {
  id: string;
  name: string;
  phone: string;
  telegramId?: string;
  telegramUsername?: string;
  telegramPhotoUrl?: string;
  createdAt: string;
}

export interface Database {
  admin: AdminUser;
  users?: UserAccount[];
  settings: SiteSettings;
  templates: WeddingTemplate[];
  invitations: Invitation[];
  guests: Guest[];
  pricing: PricingPlan[];
  faqs: FaqItem[];
  guides: WeddingGuide[];
  /** Bumped when new built-in templates ship, so existing databases receive them once. */
  seedTemplatesVersion?: number;
}

export interface BootstrapData {
  settings: SiteSettings;
  templates: WeddingTemplate[];
  pricing: PricingPlan[];
  faqs: FaqItem[];
  guides: WeddingGuide[];
}

export interface AdminOverviewData {
  kpis: {
    totalInvitations: number;
    paidInvitations: number;
    trialInvitations: number;
    activeTemplates: number;
    totalTemplates: number;
    totalGuests: number;
    attendingGuests: number;
    rsvpRate: number;
    totalViews: number;
    estimatedRevenueUsd: number;
  };
  settings: SiteSettings;
  templates: WeddingTemplate[];
  invitations: Invitation[];
  guests: Guest[];
  pricing: PricingPlan[];
  faqs: FaqItem[];
  guides: WeddingGuide[];
}
