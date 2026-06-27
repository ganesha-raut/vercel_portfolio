// ─── Service Sub-Types ──────────────────────────────────────────────────────

export interface ServiceFeature {
  icon: string;
  title: string;
  description: string;
}

export interface ServiceBenefit {
  icon: string;
  title: string;
  description: string;
}

export interface ServiceProcess {
  icon: string;
  title: string;
  description: string;
}

export interface PricingFeature {
  text: string;
  included: boolean;
}

export interface PricingPlan {
  id: string;
  name: string;
  price: string;
  description: string;
  features: PricingFeature[];
  buttonText: string;
  popular: boolean;
  ctaUrl: string;
}

export interface TechStackItem {
  name: string;
  icon: string;
  category: string;
}

export interface ServiceTestimonial {
  id: string;
  name: string;
  company: string;
  position: string;
  review: string;
  rating: number;
  profileImage: string;
}

export interface ServiceFAQ {
  id: string;
  question: string;
  answer: string;
}

export interface ServiceCTAButton {
  text: string;
  url: string;
  enabled: boolean;
}

export interface ServiceCTA {
  heading: string;
  description: string;
  primaryButton: ServiceCTAButton;
  secondaryButton: ServiceCTAButton;
  whatsappButton: ServiceCTAButton;
  calendlyButton: ServiceCTAButton;
}

export interface ServiceHeroStat {
  label: string;
  value: string;
  icon: string;
}

export interface ServiceHero {
  badge: string;
  title: string;
  subtitle: string;
  description: string;
  illustration: string;
  cta1: ServiceCTAButton;
  cta2: ServiceCTAButton;
  statistics: ServiceHeroStat[];
}

// ─── Main Service Type ──────────────────────────────────────────────────────

export interface Service {
  id: string;
  // Basic Info
  title: string;
  slug: string;
  shortDescription: string;
  longDescription: string;
  category: string;
  icon: string;
  featuredImage: string;
  galleryImages: string[];
  video: string;
  badge: string;
  isPopular: boolean;
  order: number;
  status: 'draft' | 'published' | 'archived';
  startingPrice: string;
  currency: string;
  deliveryTime: string;
  publishedAt: string | null;
  // Legacy compat
  description: string;
  posterImage: string;
  price: string;
  popular: boolean;
  // Sections
  heroData: ServiceHero;
  features: ServiceFeature[];
  benefits: ServiceBenefit[];
  process: ServiceProcess[];
  pricingPlans: PricingPlan[];
  techStack: TechStackItem[];
  relatedProjects: string[];
  serviceTestimonials: ServiceTestimonial[];
  faqs: ServiceFAQ[];
  ctaData: ServiceCTA;
  // SEO
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string;
  seoCanonical: string;
  seoOgImage: string;
  seoTwitterCard: string;
  seoRobots: string;
  seoJsonLd: Record<string, unknown>;
  // Timestamps
  createdAt: string;
  updatedAt: string;
}

// ─── Service Card (lightweight for grids) ────────────────────────────────────

export interface ServiceCard {
  id: string;
  title: string;
  slug: string;
  shortDescription: string;
  category: string;
  icon: string;
  featuredImage: string;
  badge: string;
  isPopular: boolean;
  status: string;
  startingPrice: string;
  currency: string;
  deliveryTime: string;
  features: ServiceFeature[];
  order: number;
  // Legacy
  description: string;
  posterImage: string;
  price: string;
  popular: boolean;
}

// ─── Admin Form Types ────────────────────────────────────────────────────────

export interface ServiceFormData {
  // Step 1: General
  title: string;
  slug: string;
  shortDescription: string;
  longDescription: string;
  category: string;
  icon: string;
  badge: string;
  status: 'draft' | 'published' | 'archived';
  order: number;
  isPopular: boolean;
  startingPrice: string;
  currency: string;
  deliveryTime: string;
  featuredImage: string;
  video: string;
  galleryImages: string[];
  // Step 2: Hero
  heroData: ServiceHero;
  // Step 3: Features
  features: ServiceFeature[];
  // Step 4: Benefits
  benefits: ServiceBenefit[];
  // Step 5: Process
  process: ServiceProcess[];
  // Step 6: Pricing
  pricingPlans: PricingPlan[];
  // Step 7: Tech Stack
  techStack: TechStackItem[];
  // Step 8: Projects
  relatedProjects: string[];
  // Step 9: Testimonials
  serviceTestimonials: ServiceTestimonial[];
  // Step 10: FAQ
  faqs: ServiceFAQ[];
  // Step 11: CTA
  ctaData: ServiceCTA;
  // Step 12: SEO
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string;
  seoCanonical: string;
  seoOgImage: string;
  seoTwitterCard: string;
  seoRobots: string;
  seoJsonLd: Record<string, unknown>;
}

// ─── Default Values ──────────────────────────────────────────────────────────

export const defaultServiceCTAButton: ServiceCTAButton = {
  text: '',
  url: '',
  enabled: false,
};

export const defaultServiceCTA: ServiceCTA = {
  heading: 'Ready to Get Started?',
  description: "Let's build something amazing together.",
  primaryButton: { text: 'Get Started', url: '/contact', enabled: true },
  secondaryButton: { text: 'View Portfolio', url: '/projects', enabled: true },
  whatsappButton: { text: 'WhatsApp Me', url: '', enabled: false },
  calendlyButton: { text: 'Schedule a Call', url: '', enabled: false },
};

export const defaultServiceHero: ServiceHero = {
  badge: 'New Service',
  title: 'Professional Service Title',
  subtitle: 'Delivering Excellence',
  description: 'Service description goes here.',
  illustration: '',
  cta1: { text: 'Get Started', url: '/contact', enabled: true },
  cta2: { text: 'Learn More', url: '#features', enabled: true },
  statistics: [
    { label: 'Lighthouse Score', value: '95+', icon: '⚡' },
    { label: 'Responsive', value: '100%', icon: '📱' },
    { label: 'SEO Optimized', value: '✓', icon: '🔍' },
    { label: 'Delivery', value: '2-4 Wks', icon: '🚀' },
  ],
};

export const defaultServiceFormData: ServiceFormData = {
  title: '',
  slug: '',
  shortDescription: '',
  longDescription: '',
  category: '',
  icon: '🚀',
  badge: '',
  status: 'draft',
  order: 0,
  isPopular: false,
  startingPrice: '',
  currency: 'USD',
  deliveryTime: '',
  featuredImage: '',
  video: '',
  galleryImages: [],
  heroData: defaultServiceHero,
  features: [],
  benefits: [],
  process: [],
  pricingPlans: [],
  techStack: [],
  relatedProjects: [],
  serviceTestimonials: [],
  faqs: [],
  ctaData: defaultServiceCTA,
  seoTitle: '',
  seoDescription: '',
  seoKeywords: '',
  seoCanonical: '',
  seoOgImage: '',
  seoTwitterCard: 'summary_large_image',
  seoRobots: 'index,follow',
  seoJsonLd: {},
};

// ─── API Response Types ───────────────────────────────────────────────────────

export interface ServicesApiResponse {
  services: Service[];
  total: number;
  page: number;
  limit: number;
}

export interface ServiceApiError {
  error: string;
  details?: string;
}
