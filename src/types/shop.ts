export type Language = 'ja' | 'en' | 'zh';

export type ProductCategory = 'plugin' | 'color' | 'font' | 'sound';

export type SoftwareBadge = 'resolve' | 'lightroom' | 'camera' | 'font' | 'audio';

export type AccentColorKey = 'cobalt' | 'amber' | 'emerald' | 'crimson';

export interface BoxStyleConfig {
  bgFrom: string;
  bgTo: string;
  spineColor: string;
  textColor: 'light' | 'dark';
  badgeLabel: string;
  softwareBadge: SoftwareBadge;
}

export interface ProductTranslation {
  title?: string;
  subtitle?: string;
  description?: string;
  compatibility?: string;
}

export interface DigitalProduct {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  category: ProductCategory;
  categoryLabel: string;
  price: number;
  compareAtPrice?: number;
  imageUrl: string;
  use3DBox: boolean;
  boxStyle: BoxStyleConfig;
  compatibility: string;
  fileFormat: string;
  fileSize: string;
  tag?: string;
  description: string;
  includedFiles: string[];
  downloadPayloadText: string;
  customFileName?: string;
  customFileDataUrl?: string;
  featured: boolean;
  published: boolean;
  excludeFromSetDiscount?: boolean;
  supportsLutPreview?: boolean;
  lutFilterCss?: string;
  translations?: {
    en?: ProductTranslation;
    zh?: ProductTranslation;
  };
}

export interface NewsTranslation {
  title?: string;
  date?: string;
  summary?: string;
  body?: string;
}

export interface NewsItem {
  id: string;
  title: string;
  date: string;
  categoryLabel: string;
  summary: string;
  body: string;
  featured: boolean;
  translations?: {
    en?: NewsTranslation;
    zh?: NewsTranslation;
  };
}

export interface TutorialTranslation {
  title?: string;
  subtitle?: string;
  date?: string;
  content?: string;
}

export interface TutorialItem {
  id: string;
  type: 'video' | 'blog';
  title: string;
  subtitle: string;
  date?: string;
  duration?: string;
  productLabel: string;
  software: string;
  accentFrom: string;
  accentTo: string;
  content: string;
  translations?: {
    en?: TutorialTranslation;
    zh?: TutorialTranslation;
  };
}

export interface SetDiscountTranslation {
  eyebrow?: string;
  headline?: string;
  footnote?: string;
}

export interface SetDiscountConfig {
  enabled: boolean;
  eyebrow: string;
  headline: string;
  footnote: string;
  tier1Threshold: number;
  tier1DiscountPercent: number;
  tier2Threshold: number;
  tier2DiscountPercent: number;
  tier3Threshold: number;
  tier3DiscountPercent: number;
  translations?: {
    en?: SetDiscountTranslation;
    zh?: SetDiscountTranslation;
  };
}

export type PaymentMethodType = 'card' | 'applepay' | 'paypal' | 'bank';

export type AnimationIntensity = 'subtle' | 'standard' | 'dynamic';

export type CardRadiusStyle = 'rounded' | 'sharp' | 'soft';

export interface MouseAnimationConfig {
  enabled: boolean;
  intensity: AnimationIntensity;
  cardTilt: boolean;
  spotlightGlow: boolean;
  parallaxShowcase: boolean;
  magneticButtons: boolean;
}

export interface SectionVisibilityConfig {
  news: boolean;
  plugins: boolean;
  colors: boolean;
  setDiscount: boolean;
  tutorials: boolean;
}

export interface PaymentMethodsConfig {
  card: boolean;
  applePay: boolean;
  paypal: boolean;
  bankTransfer: boolean;
}

export interface TermsTranslation {
  title?: string;
  content?: string;
}

export interface TermsConfig {
  required: boolean;
  title: string;
  checkboxLabel: string;
  content: string;
  translations?: {
    en?: TermsTranslation;
    zh?: TermsTranslation;
  };
}

export interface CouponCode {
  id: string;
  code: string;
  discountPercent: number;
  active: boolean;
  description: string;
}

export interface MemberUser {
  id: string;
  name: string;
  email: string;
  createdAt: string;
}

export interface SiteSettingsTranslation {
  tagline?: string;
  announcementText?: string;
  tutorialsSubtitle?: string;
  footerDescription?: string;
}

export interface SiteSettings {
  brandName: string;
  tagline: string;
  announcementEnabled: boolean;
  announcementText: string;
  newsHeading: string;
  storeHeading: string;
  pluginsHeading: string;
  colorsHeading: string;
  storeScriptTagline: string;
  tutorialsEyebrow: string;
  tutorialsHeading: string;
  tutorialsSubtitle: string;
  footerDescription: string;
  copyrightText: string;
  supportEmail: string;
  orderPrefix: string;
  themeMode: 'light' | 'dark';
  accentColor: AccentColorKey;
  cardRadius: CardRadiusStyle;
  requireLoginForCheckout: boolean;
  allowRegistration: boolean;
  allowDemoLogin: boolean;
  downloadLicenseNote: string;
  mouseAnimations: MouseAnimationConfig;
  sectionVisibility: SectionVisibilityConfig;
  paymentMethods: PaymentMethodsConfig;
  terms: TermsConfig;
  translations?: {
    en?: SiteSettingsTranslation;
    zh?: SiteSettingsTranslation;
  };
}

export interface OrderItem {
  productId: string;
  title: string;
  categoryLabel: string;
  price: number;
  fileFormat: string;
  fileSize: string;
}

export interface DigitalOrder {
  id: string;
  orderNumber: string;
  userId?: string;
  customerName: string;
  customerEmail: string;
  paymentMethod?: PaymentMethodType;
  couponCode?: string;
  couponDiscountAmount?: number;
  termsAcceptedAt?: string;
  items: OrderItem[];
  subtotal: number;
  discountAmount: number;
  discountLabel: string;
  total: number;
  createdAt: string;
}

export interface StoreState {
  settings: SiteSettings;
  products: DigitalProduct[];
  news: NewsItem[];
  tutorials: TutorialItem[];
  setDiscount: SetDiscountConfig;
  coupons: CouponCode[];
  orders: DigitalOrder[];
}
