const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const newServices = [
  {
    title: "High-Performance Full-Stack Websites",
    slug: "full-stack-websites",
    category: "Website Development",
    icon: "🚀",
    badge: "Most Popular",
    isPopular: true,
    popular: true,
    startingPrice: "₹14,999",
    currency: "INR",
    deliveryTime: "5–7 Days",
    status: "published",
    shortDescription: "Professional business websites with responsive UI, SEO optimization, fast performance and scalable architecture.",
    longDescription: "Deploy professional business websites and landing pages powered by modern tech stacks like Next.js, React, and Tailwind CSS. Built with speed, SEO, and visual excellence in mind, ensuring your visitors convert into clients.",
    featuredImage: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600",
    pricingPlans: [
      {
        name: "Starter Plan",
        price: "₹14,999",
        description: "Delivery: 5–7 Days",
        features: [
          { text: "Up to 5 Pages", included: true },
          { text: "Responsive Design", included: true },
          { text: "Modern UI", included: true },
          { text: "Contact Form", included: true },
          { text: "WhatsApp Integration", included: true },
          { text: "Basic SEO", included: true },
          { text: "Google Maps", included: true },
          { text: "SSL Setup", included: true },
          { text: "15 Days Support", included: true }
        ],
        buttonText: "Choose Starter",
        popular: false
      },
      {
        name: "Business Plan",
        price: "₹24,999",
        description: "Delivery: 7–10 Days",
        features: [
          { text: "Up to 12 Pages", included: true },
          { text: "Premium UI/UX", included: true },
          { text: "Admin Dashboard", included: true },
          { text: "CMS / Blog System", included: true },
          { text: "Advanced SEO", included: true },
          { text: "Performance Optimization", included: true },
          { text: "Google Analytics", included: true },
          { text: "Security Audited", included: true },
          { text: "30 Days Support", included: true }
        ],
        buttonText: "Choose Business",
        popular: true
      },
      {
        name: "Custom Solution",
        price: "Custom Quote",
        description: "Delivery: 10–15 Days",
        features: [
          { text: "Unlimited Pages", included: true },
          { text: "Custom Dashboard", included: true },
          { text: "AI Integration", included: true },
          { text: "API Integrations", included: true },
          { text: "Advanced Authentication", included: true },
          { text: "Database Design", included: true },
          { text: "Cloud Deployment", included: true },
          { text: "Premium SEO", included: true },
          { text: "Priority Support", included: true }
        ],
        buttonText: "Request Quote",
        popular: false
      }
    ],
    features: [
      { icon: "⚡", title: "Ultra Fast Load Times", description: "Optimized with Next.js static rendering and image optimization for sub-second page loads." },
      { icon: "📱", title: "Responsive & Mobile-First", description: "Stunning rendering across all screens—mobiles, tablets, and desktops." },
      { icon: "🎨", title: "Modern Dark/Light Glassmorphism", description: "Contemporary design utilizing sleek Apple-like typography and premium aesthetics." }
    ],
    benefits: [
      { icon: "📈", title: "Drive Sales", description: "Convert visitors with layouts designed specifically to optimize conversions." },
      { icon: "🔍", title: "SEO Ready", description: "Search engine friendly structure to rank higher on Google from day one." }
    ],
    process: [
      { icon: "1", title: "UI/UX Mockup", description: "Creating premium mockups to lock down structure and design aesthetics." },
      { icon: "2", title: "Development", description: "Clean, optimized coding using React, Next.js and TypeScript." },
      { icon: "3", title: "Deployment", description: "Deploying to production grade cloud servers (Vercel/AWS) with SSL." }
    ],
    techStack: [
      { name: "Next.js", icon: "🌐", category: "Frontend" },
      { name: "React", icon: "💻", category: "Frontend" },
      { name: "Tailwind CSS", icon: "🎨", category: "Frontend" },
      { name: "TypeScript", icon: "🛡️", category: "Language" }
    ],
    seoTitle: "High-Performance Full-Stack Website Development | Ganesha Raut",
    seoDescription: "Professional business websites with responsive UI, SEO optimization, fast performance and scalable architecture.",
    seoKeywords: "website development, nextjs developer, react developer, seo website, business website, admin dashboard"
  },
  {
    title: "AI-Powered Intelligent E-commerce",
    slug: "ai-ecommerce",
    category: "AI E-commerce",
    icon: "🛍️",
    badge: "AI Powered",
    isPopular: false,
    popular: false,
    startingPrice: "₹29,999",
    currency: "INR",
    deliveryTime: "7–10 Days",
    status: "published",
    shortDescription: "AI-powered e-commerce websites with intelligent shopping assistants, recommendations and secure payment integration.",
    longDescription: "Build modern, conversion-optimized online stores. Features built-in AI chatbots to guide customers, smart product recommendations, secure checkouts, and fully custom inventories.",
    featuredImage: "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=600",
    pricingPlans: [
      {
        name: "Starter Plan",
        price: "₹29,999",
        description: "Delivery: 7–10 Days",
        features: [
          { text: "AI Shopping Assistant", included: true },
          { text: "Product Catalog", included: true },
          { text: "Secure Checkout", included: true },
          { text: "Payment Gateway", included: true },
          { text: "Admin Dashboard", included: true },
          { text: "Inventory Management", included: true }
        ],
        buttonText: "Choose Starter",
        popular: false
      },
      {
        name: "Business Plan",
        price: "₹49,999",
        description: "Delivery: 10–14 Days",
        features: [
          { text: "Everything in Starter", included: true },
          { text: "Smart Recommendations", included: true },
          { text: "AI Product Search", included: true },
          { text: "Coupons & Discounts", included: true },
          { text: "Advanced Analytics", included: true },
          { text: "Order Tracking", included: true },
          { text: "Customer Management", included: true }
        ],
        buttonText: "Choose Business",
        popular: true
      },
      {
        name: "Custom Solution",
        price: "Custom Quote",
        description: "Delivery: 15–20 Days",
        features: [
          { text: "Multi Vendor Marketplace", included: true },
          { text: "ERP/CRM Integration", included: true },
          { text: "AI Business Analytics", included: true },
          { text: "Mobile App APIs", included: true },
          { text: "Enterprise Scale Features", included: true }
        ],
        buttonText: "Request Quote",
        popular: false
      }
    ],
    features: [
      { icon: "🤖", title: "AI Assistant Integration", description: "An intelligent secretary chatbot that can guide customers, suggest products, and book custom requests." },
      { icon: "💳", title: "Seamless Payments", description: "Integrated Stripe, Razorpay, or custom gateways for instant secure transactions." }
    ],
    benefits: [
      { icon: "🛒", title: "Increase Cart Size", description: "Recommend related products dynamically based on user patterns." }
    ],
    process: [
      { icon: "1", title: "Catalog Design", description: "Design inventory systems and categories." },
      { icon: "2", title: "AI Training", description: "Feed service details and product info to your virtual chatbot." }
    ],
    techStack: [
      { name: "Next.js", icon: "🌐", category: "Frontend" },
      { name: "OpenAI", icon: "🤖", category: "AI Integration" },
      { name: "Stripe", icon: "💳", category: "Payments" }
    ],
    seoTitle: "AI E-commerce Development | Ganesha Raut",
    seoDescription: "AI-powered e-commerce websites with intelligent shopping assistants, recommendations and secure payment integration.",
    seoKeywords: "ai ecommerce, online store, shopping website, ecommerce development"
  },
  {
    title: "Agentic AI & Autonomous Workflows",
    slug: "agentic-ai",
    category: "AI Automation",
    icon: "🤖",
    badge: "Automation Elite",
    isPopular: false,
    popular: false,
    startingPrice: "₹49,999",
    currency: "INR",
    deliveryTime: "10–15 Days",
    status: "published",
    shortDescription: "Autonomous AI agents for workflow automation, planning and business process execution.",
    longDescription: "Take your business automation to the next level with autonomous AI agents. Powered by multi-agent architectures (LangGraph, AutoGen) that can plan, execute tasks, and sync with your internal databases.",
    featuredImage: "https://images.unsplash.com/photo-1527474305487-b87b222841cc?w=600",
    pricingPlans: [
      {
        name: "Starter Plan",
        price: "₹49,999",
        description: "Delivery: 10–15 Days",
        features: [
          { text: "Single AI Agent", included: true },
          { text: "Workflow Automation", included: true },
          { text: "Basic API Integration", included: true },
          { text: "Task Execution Logs", included: true }
        ],
        buttonText: "Choose Starter",
        popular: false
      },
      {
        name: "Business Plan",
        price: "₹99,999",
        description: "Delivery: 15–20 Days",
        features: [
          { text: "Multi-Agent System", included: true },
          { text: "Long-term Memory Setup", included: true },
          { text: "RAG / Document Search", included: true },
          { text: "LangGraph Stateful agents", included: true },
          { text: "Custom Dashboard Panel", included: true }
        ],
        buttonText: "Choose Business",
        popular: true
      },
      {
        name: "Custom Solution",
        price: "Custom Quote",
        description: "Delivery: 20–30 Days",
        features: [
          { text: "Enterprise Level AI Setup", included: true },
          { text: "Private Cloud / Local LLMs", included: true },
          { text: "Custom Corporate Integrations", included: true },
          { text: "Real-time Monitoring & Safety", included: true }
        ],
        buttonText: "Request Quote",
        popular: false
      }
    ],
    features: [
      { icon: "⚙️", title: "Autonomous Planning", description: "Agents plan multi-step workflows autonomously and heal themselves from errors." },
      { icon: "📂", title: "RAG Integrations", description: "Search internally uploaded documents for intelligent response drafting." }
    ],
    benefits: [
      { icon: "⏳", title: "Reduce Workhours", description: "Let autonomous agents write drafts, sync databases, and verify orders." }
    ],
    process: [
      { icon: "1", title: "Workflow Analysis", description: "Identify bottlenecks in your business workflow." },
      { icon: "2", title: "Agentic Setup", description: "Design agents and graphs to simulate human operations." }
    ],
    techStack: [
      { name: "LangGraph", icon: "🦜", category: "AI Architecture" },
      { name: "Python", icon: "🐍", category: "Backend" },
      { name: "OpenAI", icon: "🤖", category: "LLM Provider" }
    ],
    seoTitle: "Agentic AI Development Services | Ganesha Raut",
    seoDescription: "Autonomous AI agents for workflow automation, planning and business process execution.",
    seoKeywords: "agentic ai, ai agents, langgraph, automation"
  },
  {
    title: "Conversational AI Systems",
    slug: "ai-chatbot",
    category: "AI Chatbot",
    icon: "💬",
    badge: "Top Support",
    isPopular: false,
    popular: false,
    startingPrice: "₹12,999",
    currency: "INR",
    deliveryTime: "3–5 Days",
    status: "published",
    shortDescription: "Intelligent AI chatbots with WhatsApp, knowledge base and customer support automation.",
    longDescription: "Implement conversational AI for websites or messaging platforms (WhatsApp, Slack). Automate FAQ answering, collect lead details, and schedule appointments with intelligent AI secretaries.",
    featuredImage: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=600",
    pricingPlans: [
      {
        name: "Starter Plan",
        price: "₹12,999",
        description: "Delivery: 3–5 Days",
        features: [
          { text: "Website Chatbot Widget", included: true },
          { text: "Static FAQ Bot", included: true },
          { text: "Basic Knowledge Base", included: true }
        ],
        buttonText: "Choose Starter",
        popular: false
      },
      {
        name: "Business Plan",
        price: "₹24,999",
        description: "Delivery: 5–7 Days",
        features: [
          { text: "WhatsApp Integration", included: true },
          { text: "RAG System (Docs Search)", included: true },
          { text: "CRM/Calendar Integration", included: true },
          { text: "Analytics Dashboard", included: true }
        ],
        buttonText: "Choose Business",
        popular: true
      },
      {
        name: "Custom Solution",
        price: "Custom Quote",
        description: "Delivery: 7–10 Days",
        features: [
          { text: "Voice AI Systems", included: true },
          { text: "Multilingual Support", included: true },
          { text: "Enterprise Level Support SLA", included: true }
        ],
        buttonText: "Request Quote",
        popular: false
      }
    ],
    features: [
      { icon: "📞", title: "Omnichannel Sync", description: "Chatbot works on web chat window, WhatsApp, and social media platforms." },
      { icon: "🗄️", title: "Dynamic Knowledge base", description: "Update FAQ sources easily without changing code." }
    ],
    benefits: [
      { icon: "💬", title: "24/7 Availability", description: "Reply immediately to visitor queries even while sleeping." }
    ],
    process: [
      { icon: "1", title: "Knowledge Extraction", description: "Load FAQ sources and documentation details." },
      { icon: "2", title: "Widget Setup", description: "Deploy chatbot and customize widgets." }
    ],
    techStack: [
      { name: "Next.js", icon: "🌐", category: "Frontend" },
      { name: "OpenAI API", icon: "🤖", category: "AI Logic" }
    ],
    seoTitle: "AI Chatbot Development | Ganesha Raut",
    seoDescription: "Intelligent AI chatbots with WhatsApp, knowledge base and customer support automation.",
    seoKeywords: "chatbot, ai chatbot, whatsapp chatbot, virtual assistant"
  },
  {
    title: "Business Process Automation",
    slug: "business-automation",
    category: "Automation",
    icon: "⚡",
    badge: "Process Optimizer",
    isPopular: false,
    popular: false,
    startingPrice: "₹24,999",
    currency: "INR",
    deliveryTime: "5–7 Days",
    status: "published",
    shortDescription: "Automate repetitive business tasks, approvals and workflows to improve productivity.",
    longDescription: "Automate repetitive processes, data entry, and manual steps. Connect scattered systems (ERP, CRM, emails, sheets) to streamline operations and save hours of administrative tasks.",
    featuredImage: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600",
    pricingPlans: [
      {
        name: "Starter Plan",
        price: "₹24,999",
        description: "Delivery: 5–7 Days",
        features: [
          { text: "Workflow Automation Setup", included: true },
          { text: "Email Automation rules", included: true },
          { text: "Basic PDF Reports setup", included: true }
        ],
        buttonText: "Choose Starter",
        popular: false
      },
      {
        name: "Business Plan",
        price: "₹49,999",
        description: "Delivery: 7–10 Days",
        features: [
          { text: "CRM Integrations", included: true },
          { text: "Task Approval Systems", included: true },
          { text: "Operational Dashboards", included: true },
          { text: "Multi-channel Notifications", included: true }
        ],
        buttonText: "Choose Business",
        popular: true
      },
      {
        name: "Custom Solution",
        price: "Custom Quote",
        description: "Delivery: 10–15 Days",
        features: [
          { text: "ERP Systems Integration", included: true },
          { text: "Enterprise Level Workflows", included: true },
          { text: "Custom API Integrations", included: true }
        ],
        buttonText: "Request Quote",
        popular: false
      }
    ],
    features: [
      { icon: "⚙️", title: "Task Pipelines", description: "Move customer inputs smoothly across emails, CRMs, and spreadsheets." },
      { icon: "📝", title: "Automated Documents", description: "Generate invoices, reports, and PDFs automatically based on system events." }
    ],
    benefits: [
      { icon: "🚀", title: "Zero Manual Errors", description: "Sync data instantly and accurately without human mistakes." }
    ],
    process: [
      { icon: "1", title: "Process Mapping", description: "Document your current operational pipelines." },
      { icon: "2", title: "Automation Setup", description: "Write scripts and configure triggers." }
    ],
    techStack: [
      { name: "Node.js", icon: "🌐", category: "Backend" },
      { name: "Zapier", icon: "⚡", category: "Integrations" }
    ],
    seoTitle: "Business Automation Services | Ganesha Raut",
    seoDescription: "Automate repetitive business tasks, approvals and workflows to improve productivity.",
    seoKeywords: "business automation, workflow automation, crm integration"
  },
  {
    title: "SaaS Application Development",
    slug: "saas-development",
    category: "SaaS",
    icon: "⚙️",
    badge: "Scale Specialist",
    isPopular: false,
    popular: false,
    startingPrice: "₹79,999",
    currency: "INR",
    deliveryTime: "15–20 Days",
    status: "published",
    shortDescription: "Scalable cloud-native SaaS platforms with subscription billing and enterprise architecture.",
    longDescription: "Turn your software ideas into a multi-tenant business model. Get scalable cloud-native architectures, subscription payment configurations, custom dashboards, and user management interfaces.",
    featuredImage: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=600",
    pricingPlans: [
      {
        name: "Starter Plan",
        price: "₹79,999",
        description: "Delivery: 15–20 Days",
        features: [
          { text: "Secure Authentication Setup", included: true },
          { text: "Basic Admin Dashboard", included: true },
          { text: "Subscription Gateways", included: true },
          { text: "User Management Interface", included: true }
        ],
        buttonText: "Choose Starter (MVP)",
        popular: false
      },
      {
        name: "Business Plan",
        price: "₹1,49,999",
        description: "Delivery: 20–30 Days",
        features: [
          { text: "Multi-Tenant Database Design", included: true },
          { text: "Metered Billing / Payments", included: true },
          { text: "Advanced Analytics Panel", included: true },
          { text: "External Integration APIs", included: true }
        ],
        buttonText: "Choose Business",
        popular: true
      },
      {
        name: "Custom Solution",
        price: "Custom Quote",
        description: "Delivery: 30–45 Days",
        features: [
          { text: "Enterprise Class SaaS Setup", included: true },
          { text: "Custom API Module Setup", included: true },
          { text: "Multi-region Cloud Deployment", included: true },
          { text: "Priority Development SLA", included: true }
        ],
        buttonText: "Request Quote",
        popular: false
      }
    ],
    features: [
      { icon: "🔐", title: "Tenant Isolation", description: "Robust data architectures to keep tenant details safely isolated and protected." },
      { icon: "💸", title: "Automated Subscriptions", description: "Configured plans, recurring billing, and automated invoice dispatches." }
    ],
    benefits: [
      { icon: "🏢", title: "Enterprise Scalability", description: "Build architectures designed to scale up to millions of users seamlessly." }
    ],
    process: [
      { icon: "1", title: "Database Architecture", description: "Construct isolated database schemas for tenants." },
      { icon: "2", title: "Stripe Billing Wireframe", description: "Configure custom subscription tiers and webhooks." }
    ],
    techStack: [
      { name: "React", icon: "💻", category: "Frontend" },
      { name: "Next.js", icon: "🌐", category: "Backend" },
      { name: "Prisma ORM", icon: "🗄️", category: "Database" },
      { name: "Stripe Billing", icon: "💸", category: "Billing" }
    ],
    seoTitle: "SaaS Application Development | Ganesha Raut",
    seoDescription: "Scalable cloud-native SaaS platforms with subscription billing and enterprise architecture.",
    seoKeywords: "saas development, cloud software, startup software, subscription platform"
  }
];

async function seed() {
  console.log('Clearing old Services from database...');
  await prisma.service.deleteMany();
  console.log('Cleared!');

  console.log('Seeding new 6 master services...');
  for (let i = 0; i < newServices.length; i++) {
    const s = newServices[i];
    
    // Fallback descriptions mapping
    const dbData = {
      title: s.title,
      slug: s.slug,
      category: s.category,
      icon: s.icon,
      badge: s.badge,
      isPopular: s.isPopular,
      popular: s.popular,
      startingPrice: s.startingPrice,
      price: s.startingPrice, // legacy price mapping
      currency: s.currency,
      deliveryTime: s.deliveryTime,
      status: s.status,
      shortDescription: s.shortDescription,
      description: s.shortDescription, // legacy desc mapping
      longDescription: s.longDescription,
      featuredImage: s.featuredImage,
      posterImage: s.featuredImage, // legacy posterImage mapping
      order: i,
      // JSON objects converted to strings for schema
      pricingPlans: JSON.stringify(s.pricingPlans),
      features: JSON.stringify(s.features),
      benefits: JSON.stringify(s.benefits),
      process: JSON.stringify(s.process),
      techStack: JSON.stringify(s.techStack),
      galleryImages: '[]',
      heroData: JSON.stringify({
        badge: s.badge,
        title: s.title,
        subtitle: s.shortDescription,
        description: s.longDescription,
        cta1: { enabled: true, text: "Get Started", url: "/contact" },
        cta2: { enabled: true, text: "See Process", url: "#features" }
      }),
      relatedProjects: '[]',
      serviceTestimonials: '[]',
      faqs: JSON.stringify([
        { question: `What is included in the Starter Plan for ${s.title}?`, answer: `The Starter Plan includes core integrations and features to launch quickly. For this service, it starts at ${s.startingPrice} with a delivery window of ${s.deliveryTime}.` },
        { question: 'Do you offer ongoing support?', answer: 'Yes, all packages come with post-launch bug fixing support. Extended monthly retainer options are also available.' }
      ]),
      ctaData: JSON.stringify({
        heading: "Ready to accelerate your growth?",
        description: "Select a plan or estimate your custom configurations and request a quote now.",
        primaryButton: { enabled: true, text: "Start a Project", url: "/contact" },
        whatsappButton: { enabled: true, text: "Chat on WhatsApp", url: "https://wa.me/" },
        calendlyButton: { enabled: false }
      }),
      seoTitle: s.seoTitle,
      seoDescription: s.seoDescription,
      seoKeywords: s.seoKeywords,
      seoCanonical: `https://ganeshraut.vercel.app/services/${s.slug}`,
      seoOgImage: s.featuredImage,
      seoTwitterCard: "summary_large_image",
      seoRobots: "index,follow",
      seoJsonLd: "{}"
    };

    const created = await prisma.service.create({ data: dbData });
    console.log(`Created service: "${created.title}" with slug "${created.slug}"`);
  }

  console.log('Seeding complete! Database is successfully populated.');
}

seed()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
