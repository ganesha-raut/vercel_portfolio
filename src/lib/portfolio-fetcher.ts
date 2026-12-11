import { db } from '@/lib/db';
import { safeJsonParse } from '@/lib/json-utils';
import { unstable_cache } from 'next/cache';
import { CACHE_TAGS } from '@/lib/cache-utils';
import {
  personalInfo as FALLBACK_PERSONAL_INFO,
  projects as FALLBACK_PROJECTS,
  skillCategories as FALLBACK_SKILL_CATEGORIES,
  services as FALLBACK_SERVICES,
  certificates as FALLBACK_CERTIFICATES,
  testimonials as FALLBACK_TESTIMONIALS,
  timeline as FALLBACK_TIMELINE,
  stats as FALLBACK_STATS,
} from '@/lib/portfolio-data';

const slugifyFallback = (text: string) =>
  text.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

const FALLBACK_PROJECTS_WITH_SLUGS = FALLBACK_PROJECTS.map((p, idx) => ({
  ...p,
  slug: (p as any).slug || slugifyFallback(p.title),
  order: idx,
}));

const FALLBACK_SKILLS_FLAT = FALLBACK_SKILL_CATEGORIES.flatMap((cat, cIdx) =>
  cat.skills.map((s, sIdx) => ({
    id: `fb-skill-${cIdx}-${sIdx}`,
    name: s.name,
    category: cat.name,
    icon: '',
    level: s.level,
    order: sIdx,
  }))
);

const FALLBACK_SKILL_CATS_MAP = FALLBACK_SKILL_CATEGORIES.reduce(
  (acc: Record<string, any[]>, cat, cIdx) => {
    acc[cat.name] = cat.skills.map((s, sIdx) => ({
      id: `fb-skill-${cIdx}-${sIdx}`,
      name: s.name,
      category: cat.name,
      icon: '',
      level: s.level,
      order: sIdx,
    }));
    return acc;
  },
  {}
);

const FALLBACK_CERTIFICATES_WITH_SLUGS = FALLBACK_CERTIFICATES.map((c, idx) => ({
  ...c,
  slug: (c as any).slug || slugifyFallback(c.title),
  order: idx,
}));

const CACHE_TTL = 3600;

const devCache: Record<string, { data: any; expiry: number }> = {};

const FALLBACK_DATA: Record<string, any> = {
  'portfolio-projects': FALLBACK_PROJECTS_WITH_SLUGS,
  'portfolio-skills': { skills: FALLBACK_SKILLS_FLAT, skillCategories: FALLBACK_SKILL_CATS_MAP },
  'portfolio-certificates': FALLBACK_CERTIFICATES_WITH_SLUGS,
  'portfolio-services': FALLBACK_SERVICES,
  'portfolio-service-detail': null,
  'portfolio-testimonials': FALLBACK_TESTIMONIALS,
  'portfolio-socialLinks': Object.entries(FALLBACK_PERSONAL_INFO.social).map(([platform, url], idx) => ({
    id: `fb-soc-${idx}`,
    platform,
    url,
    icon: '',
    order: idx,
    visible: true,
  })),
  'portfolio-timeline': FALLBACK_TIMELINE,
  'portfolio-siteConfig': {
    stats: FALLBACK_STATS,
    personalInfo: {
      name: "Ganesha Raut",
      title: "Full Stack AI Developer",
      email: "ganeshraut.contact@gmail.com",
      phone: "+91 9370691334",
      location: "Yeola, Nashik, Maharashtra, India",
      bio: "Passionate software engineer and AI developer building intelligent full-stack applications.",
      availability: "Available for freelance & full-time roles",
      status: "Open for Opportunities",
      social: { github: "https://github.com", linkedin: "https://linkedin.com", twitter: "https://twitter.com" }
    }
  }
};

// Helper to bypass cache in development mode to avoid stale/empty cache states
// Uses a 5-second short-lived in-memory cache in development to eliminate remote Supabase DB latency during hot reloads and navigations
function cacheWrapper<T extends (...args: any[]) => Promise<any>>(
  fn: T,
  keyParts: string[],
  options: { tags: string[]; revalidate: number }
): T {
  const cacheKey = keyParts.join('-');
  
  if (process.env.NODE_ENV === 'development') {
    return (async (...args: any[]) => {
      const argCacheKey = args.length ? `${cacheKey}:${args.map(String).join(':')}` : cacheKey;
      const now = Date.now();
      const cached = devCache[argCacheKey];
      if (cached && cached.expiry > now) {
        return cached.data;
      }
      try {
        const data = await fn(...args);
        devCache[argCacheKey] = { data, expiry: now + 5000 }; // 5-second TTL
        return data;
      } catch (e) {
        console.error(`[Dev Cache Database Error] Failed to fetch key ${argCacheKey}:`, e);
        return FALLBACK_DATA[cacheKey] !== undefined ? FALLBACK_DATA[cacheKey] : [];
      }
    }) as unknown as T;
  }
  
  // Production wrapper wrapping unstable_cache
  const cachedFn = unstable_cache(
    async (...args: any[]) => {
      try {
        return await fn(...args);
      } catch (e) {
        console.error(`[Prod Cache Database Error] Failed to fetch key ${cacheKey}:`, e);
        return FALLBACK_DATA[cacheKey] !== undefined ? FALLBACK_DATA[cacheKey] : [];
      }
    },
    keyParts,
    options
  );

  return (async (...args: any[]) => {
    try {
      return await cachedFn(...args);
    } catch (e) {
      console.error(`[unstable_cache Exception] ${cacheKey}:`, e);
      return FALLBACK_DATA[cacheKey] !== undefined ? FALLBACK_DATA[cacheKey] : [];
    }
  }) as unknown as T;
}

export const getCachedProjects = cacheWrapper(
  async () => {
    if (!process.env.DATABASE_URL) return FALLBACK_PROJECTS_WITH_SLUGS;
    const projects = await db.project.findMany({ orderBy: { order: 'asc' } });
    return projects.map((p) => ({
      ...p,
      techStack: safeJsonParse<string[]>(p.techStack, []),
      features: safeJsonParse<string[]>(p.features, []),
      images: safeJsonParse<string[]>(p.images, []),
    }));
  },
  ['portfolio-projects'],
  { tags: [CACHE_TAGS.PROJECTS], revalidate: CACHE_TTL }
);

export const getCachedSkills = cacheWrapper(
  async () => {
    if (!process.env.DATABASE_URL) return FALLBACK_DATA['portfolio-skills'];
    const skills = await db.skill.findMany({ orderBy: [{ category: 'asc' }, { order: 'asc' }] });
    const skillCategories = skills.reduce((acc: Record<string, any[]>, skill: any) => {
      if (!acc[skill.category]) {
        acc[skill.category] = [];
      }
      acc[skill.category].push(skill);
      return acc;
    }, {} as Record<string, any[]>);
    return { skills, skillCategories };
  },
  ['portfolio-skills'],
  { tags: [CACHE_TAGS.SKILLS], revalidate: CACHE_TTL }
);

export const getCachedCertificates = cacheWrapper(
  async () => {
    if (!process.env.DATABASE_URL) return FALLBACK_CERTIFICATES_WITH_SLUGS;
    return db.certificate.findMany({ orderBy: { order: 'asc' } });
  },
  ['portfolio-certificates'],
  { tags: [CACHE_TAGS.CERTIFICATES], revalidate: CACHE_TTL }
);

export const SERVICE_DEFAULTS: Record<string, any> = {
  'full-stack-websites': {
    heroData: {
      title: "High-Performance Full-Stack Websites",
      subtitle: "Modern, fast, and secure web solutions",
      description: "We build premium full-stack websites using Next.js, React, and Node.js. Tailored for conversion, scalability, and absolute speed."
    },
    benefits: [
      { title: "Ultra-Fast Load Times", description: "Built using React Server Components and ISR for near-instant rendering." },
      { title: "SEO Optimized", description: "Structured data schemas, correct meta hierarchies, and search-optimized URL routing." },
      { title: "Mobile Responsive", description: "Looks stunning and functions perfectly on every viewport size." }
    ],
    process: [
      { title: "Discovery & Planning", description: "Analyzing your goals, audience, and architecture requirements.", icon: "🔍" },
      { title: "Design & UI Prototyping", description: "Crafting a premium user interface in Figma for your review.", icon: "🎨" },
      { title: "Frontend & API Integration", description: "Developing clean code with Next.js, React, and backend services.", icon: "💻" },
      { title: "Deployment & SEO Audit", description: "Deploying to Vercel/AWS and running full audits for performance.", icon: "🚀" }
    ],
    pricingPlans: [
      { name: "Starter Plan", description: "Simple single-page application or landing page.", price: "₹14,999", features: ["1-3 Pages React Design", "Basic Contact Form", "SEO Setup", "1 Month Support"], popular: false },
      { name: "Business Pro", description: "Multi-page dynamic business website with CMS.", price: "₹24,999", features: ["Up to 8 Pages Next.js", "Admin Dashboard Integration", "Advanced SEO & Schema", "3 Months Support"], popular: true }
    ],
    techStack: [
      { name: "Next.js", category: "Framework", icon: "▲" },
      { name: "React", category: "Library", icon: "⚛️" },
      { name: "Prisma", category: "Database ORM", icon: "💎" },
      { name: "PostgreSQL", category: "Database", icon: "🗄️" }
    ],
    relatedProjects: ["2", "3"],
    faqs: [
      { question: "What hosting do you recommend?", answer: "For Next.js applications, we recommend Vercel for serverless edge rendering. For databases, PostgreSQL on Supabase or Neon is excellent." },
      { question: "Is custom development SEO friendly?", answer: "Yes, our websites export correct metadata and JSON-LD schemas automatically, making them highly indexable by search engines." }
    ],
    serviceTestimonials: [
      { name: "Sarah J.", role: "Marketing Director", content: "The website load time dropped to under 1 second, and our organic search rankings improved within weeks!", rating: 5, avatar: "" }
    ],
    ctaData: {
      title: "Ready to build your next project?",
      subtitle: "Let's discuss your requirements and design a custom solution.",
      primaryButton: { label: "Contact Me", url: "/contact" },
      whatsappButton: { enabled: true, url: "https://wa.me/919876543210" }
    }
  },
  'ai-ecommerce': {
    heroData: {
      title: "AI-Powered Intelligent E-commerce",
      subtitle: "Sell smarter with machine learning solutions",
      description: "Next-generation store builders with integrated product recommendation engines, semantic search, and secure payment pathways."
    },
    benefits: [
      { title: "Personalized Recommendations", description: "Increase average order value using AI recommendations." },
      { title: "Secure Transactions", description: "Seamless payment gateway integrations (Stripe, Razorpay)." },
      { title: "Conversion Rate Optimization", description: "Checkout experience optimized to reduce cart abandonment." }
    ],
    process: [
      { title: "Catalog Analysis", description: "Structuring products and detailing category hierarchies.", icon: "📊" },
      { title: "ML Model Fine-Tuning", description: "Integrating recommendation APIs and catalog indexing.", icon: "🧠" },
      { title: "E-Commerce Checkout Assembly", description: "Setting up carts, user sessions, and payment pipelines.", icon: "🛍️" }
    ],
    pricingPlans: [
      { name: "Standard Store", description: "Turnkey e-commerce platform.", price: "₹29,999", features: ["Product Listings & Categories", "Shopping Cart & Checkout", "Standard Payments Setup", "SEO & Metadata"], popular: false },
      { name: "AI Advanced Store", description: "Intelligent, personalized store.", price: "₹49,999", features: ["Product Recommendation System", "AI Semantic Search", "Analytics Dashboard", "Secure Payment Suite", "6 Months Support"], popular: true }
    ],
    techStack: [
      { name: "Next.js", category: "Framework", icon: "▲" },
      { name: "React", category: "Library", icon: "⚛️" },
      { name: "Stripe", category: "Payment Gateway", icon: "💳" },
      { name: "TensorFlow", category: "AI/ML", icon: "🧠" }
    ],
    relatedProjects: ["2"],
    faqs: [
      { question: "Can I connect my existing product database?", answer: "Yes, we build custom sync scripts to ingest product catalogs from CSV, Shopify, or custom legacy databases." }
    ],
    serviceTestimonials: [
      { name: "Michael C.", role: "Retail Founder", content: "Our conversion rate grew by 22% after implementing the AI recommendation system.", rating: 5, avatar: "" }
    ],
    ctaData: {
      title: "Scale your sales with AI",
      subtitle: "Launch your intelligent store. Get in touch to schedule a demo.",
      primaryButton: { label: "Get Quote", url: "/contact" },
      whatsappButton: { enabled: true, url: "https://wa.me/919876543210" }
    }
  },
  'agentic-ai': {
    heroData: {
      title: "Agentic AI & Autonomous Workflows",
      subtitle: "Let AI agents handle your business operations",
      description: "We deploy autonomous AI agents capable of planning, using tools, and executing complex workflows without human intervention."
    },
    benefits: [
      { title: "24/7 Operations", description: "AI agents execute tasks automatically all day and night." },
      { title: "Tool Integration", description: "Agents can read files, write code, query databases, and fetch APIs." },
      { title: "Cost Efficiency", description: "Reduce manual entry and human coordination overhead by 90%." }
    ],
    process: [
      { title: "Operations Mapping", description: "Documenting manual business steps and decision structures.", icon: "📋" },
      { title: "Agent Routing", description: "Creating multi-agent workflows with LangChain or CrewAI.", icon: "🔗" },
      { title: "Tool Binding", description: "Connecting databases, APIs, and file-parsing utilities.", icon: "🛠️" }
    ],
    pricingPlans: [
      { name: "Single Agent Task", description: "Single-purpose automation agent.", price: "₹49,999", features: ["LangChain/OpenAI Setup", "API Access Integration", "Logging & Error Reports", "1 Month Support"], popular: false },
      { name: "Autonomous Multi-Agent Team", description: "Team of agents communicating to execute multi-step workflows.", price: "₹99,999", features: ["Multi-Agent Architecture", "Complex Tool Binding", "Human-in-the-loop Controls", "Comprehensive Logs Panel", "6 Months Support"], popular: true }
    ],
    techStack: [
      { name: "LangChain", category: "AI Framework", icon: "🔗" },
      { name: "Python", category: "Language", icon: "🐍" },
      { name: "OpenAI", category: "LLM", icon: "🤖" },
      { name: "Docker", category: "DevOps", icon: "🐳" }
    ],
    relatedProjects: ["1", "5"],
    faqs: [
      { question: "What is Agentic AI?", answer: "Agentic AI refers to LLM-powered systems that make decisions on what tools to use, plan execution routes, and iterate when errors occur, rather than following rigid static scripts." }
    ],
    serviceTestimonials: [
      { name: "David P.", role: "Operations VP", content: "Our data sorting pipeline is now fully automated. The multi-agent crew saves us hundreds of hours weekly.", rating: 5, avatar: "" }
    ],
    ctaData: {
      title: "Hire a virtual AI crew",
      subtitle: "Free your team from repetitive tasks. Automate with agents today.",
      primaryButton: { label: "Hire Agent", url: "/contact" },
      whatsappButton: { enabled: true, url: "https://wa.me/919876543210" }
    }
  },
  'ai-chatbot': {
    heroData: {
      title: "Conversational AI Systems",
      subtitle: "Engage visitors and automate support",
      description: "Intelligent customer service agents and chatbots integrated with WhatsApp, Slack, and your proprietary knowledge bases."
    },
    benefits: [
      { title: "Instant Support", description: "Answer user queries with sub-second latency, avoiding long support queues." },
      { title: "RAG Integration", description: "Chatbots answer queries using context fetched directly from your manuals and docs." },
      { title: "Multi-Channel Sync", description: "Deploy on Web, WhatsApp, Telegram, or Slack using the same engine." }
    ],
    process: [
      { title: "Knowledge Ingestion", description: "Parsing and indexing documents, PDFs, and web pages into a vector database.", icon: "🗄️" },
      { title: "Prompt Crafting", description: "Designing safety guardrails and fine-tuning response personality.", icon: "📝" },
      { title: "API & Deployment Integration", description: "Building chat UI embeds and connecting channels.", icon: "🌐" }
    ],
    pricingPlans: [
      { name: "Knowledge Support Chat", description: "Website customer service chatbot.", price: "₹12,999", features: ["Web Widget Embed", "PDF Knowledge Base Sync", "1500 chats/mo Included", "SEO Meta Structure"], popular: false },
      { name: "Omnichannel Support Suite", description: "Professional support system across multiple channels.", price: "₹24,999", features: ["Web + WhatsApp/Slack Channels", "Vector DB & RAG Setup", "Admin Dashboard Analytics", "CRM Lead Capture System", "3 Months Support"], popular: true }
    ],
    techStack: [
      { name: "React", category: "Library", icon: "⚛️" },
      { name: "LangChain", category: "AI Framework", icon: "🔗" },
      { name: "MongoDB", category: "Database", icon: "🍃" },
      { name: "OpenAI", category: "LLM", icon: "🤖" }
    ],
    relatedProjects: ["1"],
    faqs: [
      { question: "How does the chatbot know about my business?", answer: "We implement Retrieval-Augmented Generation (RAG). Your company documents are parsed, chunked, embedded into vectors, and stored. When a user asks a question, we retrieve matching text to ground the LLM's answer." }
    ],
    serviceTestimonials: [
      { name: "Emily R.", role: "Product Manager", content: "Our support tickets dropped by 65% since launching this chatbot. Visitors love the instant responses.", rating: 5, avatar: "" }
    ],
    ctaData: {
      title: "Automate your support desk",
      subtitle: "Launch a custom RAG chatbot today. Start a free consultation.",
      primaryButton: { label: "Create Bot", url: "/contact" },
      whatsappButton: { enabled: true, url: "https://wa.me/919876543210" }
    }
  },
  'business-automation': {
    heroData: {
      title: "Business Process Automation",
      subtitle: "Streamline operations and eliminate manual labor",
      description: "We write custom integrations and workflows to automate lead qualification, approval routes, scheduling, and invoice reconciliation."
    },
    benefits: [
      { title: "Zero Errors", description: "Eliminate human input mistakes in inventory, logging, and invoicing." },
      { title: "Instant Alerts", description: "Notify teams on Slack/Email immediately when critical actions occur." },
      { title: "Centralized Reporting", description: "Consolidate multiple tool logs into a clean administrative dashboard." }
    ],
    process: [
      { title: "Workflow Audit", description: "Identifying bottlenecks in your current business pipeline.", icon: "🔍" },
      { title: "Integration Building", description: "Wiring APIs together with custom cron-jobs and error checks.", icon: "⚙️" },
      { title: "User Acceptance Testing", description: "Validating outputs with staging dry runs.", icon: "🧪" }
    ],
    pricingPlans: [
      { name: "Workflow Starter", description: "Automate a single repetitive workflow.", price: "₹24,999", features: ["Connect 2-3 Tools via API", "Webhooks & Email Alerts", "Error Logging Dashboard", "1 Month Support"], popular: false },
      { name: "Enterprise Automation Suite", description: "Complete process mapping and automated pipelines.", price: "₹49,999", features: ["Multi-system Syncing", "Advanced Error Handling & Retries", "Custom Admin Dashboard Panel", "Slack/Teams Bot Notifications", "6 Months Support"], popular: true }
    ],
    techStack: [
      { name: "Node.js", category: "Language", icon: "🟢" },
      { name: "Prisma", category: "Database ORM", icon: "💎" },
      { name: "Supabase", category: "Backend", icon: "⚡" },
      { name: "Redis", category: "Caching", icon: "🔴" }
    ],
    relatedProjects: ["4"],
    faqs: [
      { question: "Can you automate legacy tools without APIs?", answer: "If your legacy tools do not have public APIs, we can explore web-scraping scripts or headless automation routes (using Playwright/Puppeteer) to interact with them." }
    ],
    serviceTestimonials: [
      { name: "Sarah J.", role: "CEO", content: "Our client onboarding is now completely touchless. The automated triggers save our sales team hours daily.", rating: 5, avatar: "" }
    ],
    ctaData: {
      title: "Optimize your workflow",
      subtitle: "Eliminate manual spreadsheet work. Get an automation audit today.",
      primaryButton: { label: "Schedule Audit", url: "/contact" },
      whatsappButton: { enabled: true, url: "https://wa.me/919876543210" }
    }
  },
  'saas-development': {
    heroData: {
      title: "SaaS Application Development",
      subtitle: "Launch your software startup with confidence",
      description: "Secure, scalable, and responsive cloud software. Includes authentication, multi-tenancy, and subscription payment frameworks."
    },
    benefits: [
      { title: "Scalable Cloud Hosting", description: "Designed using serverless and containerized paradigms to handle high loads." },
      { title: "Secure Subscriptions", description: "Fully integrated billing systems with Stripe for monthly/yearly plans." },
      { title: "Robust Auth Systems", description: "Equipped with JWT session keys, social log-ins, and 2-Factor Authentication." }
    ],
    process: [
      { title: "Database Normalization", description: "Architecting clean, relational tables with strict indexing rules.", icon: "🗄️" },
      { title: "API Core Engineering", description: "Writing highly performant, type-safe REST/GraphQL interfaces.", icon: "⚙️" },
      { title: "UI Assembly & Billing", description: "Building interactive dashboards and integrating Stripe billing.", icon: "💳" }
    ],
    pricingPlans: [
      { name: "MVP Build", description: "Fast-track software to validate market fit.", price: "₹79,999", features: ["Next.js UI & Express Backend", "Basic Email/Password Auth", "Stripe Checkout Integration", "SEO Landing Page Included"], popular: false },
      { name: "Custom Production SaaS", description: "Enterprise-ready software with absolute scaling controls.", price: "₹1,49,999", features: ["Advanced Multi-tenant Database", "Social Log-ins & 2FA Auth", "Sub-billing & Invoices Suite", "High Scale Serverless Setup", "1 Year Support"], popular: true }
    ],
    techStack: [
      { name: "Next.js", category: "Framework", icon: "▲" },
      { name: "TypeScript", category: "Language", icon: "📘" },
      { name: "PostgreSQL", category: "Database", icon: "🗄️" },
      { name: "Docker", category: "DevOps", icon: "🐳" }
    ],
    relatedProjects: ["2", "3", "6"],
    faqs: [
      { question: "How do you handle security?", answer: "We enforce strict database access control policies, secure HTTP-only cookies for JWT session management, input validation, rate limiting, and standard encryption for credentials in transit and rest." }
    ],
    serviceTestimonials: [
      { name: "Michael C.", role: "Founder", content: "Ganesha built a secure and highly responsive MVP that allowed us to secure our pre-seed funding.", rating: 5, avatar: "" }
    ],
    ctaData: {
      title: "Build your dream software",
      subtitle: "From napkin sketch to live cloud deployment. Let's partner today.",
      primaryButton: { label: "Start Project", url: "/contact" },
      whatsappButton: { enabled: true, url: "https://wa.me/919876543210" }
    }
  }
};

function parseField<T>(val: any, fallback: T): T {
  if (val === null || val === undefined || val === '') return fallback;
  if (typeof val === 'string') return safeJsonParse<T>(val, fallback);
  return val as T;
}

function parseService(s: any) {
  const parsed = {
    ...s,
    galleryImages: parseField<string[]>(s.galleryImages, []),
    heroData: parseField(s.heroData, {}),
    features: parseField(s.features, []),
    benefits: parseField(s.benefits, []),
    process: parseField(s.process, []),
    pricingPlans: parseField(s.pricingPlans, []),
    techStack: parseField(s.techStack, []),
    relatedProjects: parseField<string[]>(s.relatedProjects, []),
    serviceTestimonials: parseField(s.serviceTestimonials, []),
    faqs: parseField(s.faqs, []),
    ctaData: parseField(s.ctaData, {}),
    seoJsonLd: parseField(s.seoJsonLd, {}),
  };

  // SEO Fallback Content Enrichment if DB fields are empty
  const defaults = SERVICE_DEFAULTS[parsed.slug];
  if (defaults) {
    if (!parsed.heroData || Object.keys(parsed.heroData).length === 0 || parsed.heroData.title === undefined) {
      parsed.heroData = defaults.heroData;
    }
    if (!parsed.benefits || parsed.benefits.length === 0) {
      parsed.benefits = defaults.benefits;
    }
    if (!parsed.process || parsed.process.length === 0) {
      parsed.process = defaults.process;
    }
    if (!parsed.pricingPlans || parsed.pricingPlans.length === 0) {
      parsed.pricingPlans = defaults.pricingPlans;
    }
    if (!parsed.techStack || parsed.techStack.length === 0) {
      parsed.techStack = defaults.techStack;
    }
    if (!parsed.relatedProjects || parsed.relatedProjects.length === 0) {
      parsed.relatedProjects = defaults.relatedProjects;
    }
    if (!parsed.serviceTestimonials || parsed.serviceTestimonials.length === 0) {
      parsed.serviceTestimonials = defaults.serviceTestimonials;
    }
    if (!parsed.faqs || parsed.faqs.length === 0) {
      parsed.faqs = defaults.faqs;
    }
    if (!parsed.ctaData || Object.keys(parsed.ctaData).length === 0 || parsed.ctaData.title === undefined) {
      parsed.ctaData = defaults.ctaData;
    }
  }

  return parsed;
}

export const getCachedServices = cacheWrapper(
  async () => {
    if (!process.env.DATABASE_URL) {
      return FALLBACK_SERVICES.map((s) => parseService({ ...s, ...(SERVICE_DEFAULTS[s.slug] || {}) }));
    }
    const services = await db.service.findMany({ orderBy: { order: 'asc' } });
    return services.map(parseService);
  },
  ['portfolio-services'],
  { tags: [CACHE_TAGS.SERVICES], revalidate: CACHE_TTL }
);

const getCachedServiceBySlugFetcher = cacheWrapper(
  async (slug: string) => {
    if (!process.env.DATABASE_URL) {
      const fb = FALLBACK_SERVICES.find((s) => s.slug === slug);
      return fb ? parseService({ ...fb, ...(SERVICE_DEFAULTS[fb.slug] || {}) }) : null;
    }
    console.log(`[DEBUG FETCH] Querying DB for service slug: "${slug}"`);
    const s = await db.service.findUnique({ where: { slug } });
    console.log(`[DEBUG FETCH] Result for slug "${slug}":`, s ? `Found (ID: ${s.id}, Title: ${s.title})` : 'Not Found');
    if (!s) return null;
    return parseService(s);
  },
  ['portfolio-service-detail'],
  { tags: [CACHE_TAGS.SERVICE_DETAIL], revalidate: CACHE_TTL }
);

export const getCachedServiceBySlug = (slug: string) => {
  return getCachedServiceBySlugFetcher(slug);
};

export const getCachedTestimonials = cacheWrapper(
  async () => {
    if (!process.env.DATABASE_URL) return FALLBACK_TESTIMONIALS;
    return db.testimonial.findMany({ where: { status: 'approved' }, orderBy: { createdAt: 'desc' } });
  },
  ['portfolio-testimonials'],
  { tags: [CACHE_TAGS.TESTIMONIALS], revalidate: CACHE_TTL }
);

export const getCachedSocialLinks = cacheWrapper(
  async () => {
    if (!process.env.DATABASE_URL) return FALLBACK_DATA['portfolio-socialLinks'];
    return db.socialLink.findMany({ where: { visible: true }, orderBy: { order: 'asc' } });
  },
  ['portfolio-socialLinks'],
  { tags: [CACHE_TAGS.SOCIAL_LINKS], revalidate: CACHE_TTL }
);

export const getCachedTimeline = cacheWrapper(
  async () => {
    if (!process.env.DATABASE_URL) return FALLBACK_TIMELINE;
    return db.timeline.findMany({ orderBy: { order: 'asc' } });
  },
  ['portfolio-timeline'],
  { tags: [CACHE_TAGS.TIMELINE], revalidate: CACHE_TTL }
);

export const getCachedSiteConfig = cacheWrapper(
  async () => {
    if (!process.env.DATABASE_URL) return FALLBACK_DATA['portfolio-siteConfig'];
    const siteConfigs = await db.siteConfig.findMany();
    const configMap: Record<string, unknown> = {};
    for (const config of siteConfigs) {
      configMap[config.key] = safeJsonParse(config.value, config.value);
    }
    return configMap;
  },
  ['portfolio-siteConfig'],
  { tags: [CACHE_TAGS.SITE_CONFIG], revalidate: CACHE_TTL }
);

export async function getPortfolioData() {
  const [
    projects,
    skillsData,
    certificates,
    services,
    testimonials,
    socialLinks,
    timeline,
    siteConfig
  ] = await Promise.all([
    getCachedProjects(),
    getCachedSkills(),
    getCachedCertificates(),
    getCachedServices(),
    getCachedTestimonials(),
    getCachedSocialLinks(),
    getCachedTimeline(),
    getCachedSiteConfig()
  ]);

  return {
    projects,
    skills: skillsData.skills,
    skillCategories: skillsData.skillCategories,
    certificates,
    services,
    testimonials,
    socialLinks,
    timeline,
    siteConfig,
  };
}
