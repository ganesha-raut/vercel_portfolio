import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Clean existing data
  await prisma.contactMessage.deleteMany();
  await prisma.siteConfig.deleteMany();
  await prisma.socialLink.deleteMany();
  await prisma.timeline.deleteMany();
  await prisma.testimonial.deleteMany();
  await prisma.certificate.deleteMany();
  await prisma.service.deleteMany();
  await prisma.skill.deleteMany();
  await prisma.project.deleteMany();
  await prisma.user.deleteMany();

  // Seed Projects
  console.log('📦 Seeding projects...');
  const projectsData = [
    {
      title: "AI Chat Platform",
      description: "A real-time AI-powered chatbot platform with multi-model support, conversation memory, and intelligent context management. Features include streaming responses, document analysis, and custom AI agent creation.",
      category: "AI/ML",
      image: "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=600",
      techStack: JSON.stringify(["React", "Node.js", "OpenAI", "WebSocket", "MongoDB"]),
      features: JSON.stringify(["Real-time streaming", "Multi-model AI", "Document analysis", "Custom agents", "Conversation memory"]),
      githubUrl: "https://github.com/ganesh-dev/ai-chat",
      liveUrl: "https://ai-chat.demo.com",
      views: 2450,
      likes: 189,
      featured: true,
      order: 1,
    },
    {
      title: "E-Commerce Dashboard",
      description: "A comprehensive e-commerce admin dashboard with real-time analytics, inventory management, order tracking, and AI-powered sales predictions. Built with modern web technologies for optimal performance.",
      category: "Full Stack",
      image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600",
      techStack: JSON.stringify(["Next.js", "TypeScript", "Prisma", "Tailwind", "Recharts"]),
      features: JSON.stringify(["Real-time analytics", "AI sales prediction", "Inventory management", "Order tracking", "Multi-vendor support"]),
      githubUrl: "https://github.com/ganesh-dev/ecommerce-dashboard",
      liveUrl: "https://dashboard.demo.com",
      views: 3200,
      likes: 256,
      featured: true,
      order: 2,
    },
    {
      title: "Portfolio Generator",
      description: "An AI-powered portfolio website generator that creates stunning developer portfolios from GitHub profiles. Features include automated project import, customizable themes, and SEO optimization.",
      category: "AI/SaaS",
      image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600",
      techStack: JSON.stringify(["React", "Python", "OpenAI", "Flask", "PostgreSQL"]),
      features: JSON.stringify(["GitHub integration", "AI content generation", "Custom themes", "SEO optimization", "Auto deployment"]),
      githubUrl: "https://github.com/ganesh-dev/portfolio-gen",
      liveUrl: "https://portfolio-gen.demo.com",
      views: 1800,
      likes: 142,
      featured: true,
      order: 3,
    },
    {
      title: "Smart Home IoT Hub",
      description: "An IoT management platform for smart home devices with real-time monitoring, automation rules, voice control integration, and energy consumption analytics.",
      category: "IoT",
      image: "https://images.unsplash.com/photo-1558002038-1055907df827?w=600",
      techStack: JSON.stringify(["React", "Node.js", "MQTT", "InfluxDB", "Docker"]),
      features: JSON.stringify(["Device management", "Automation rules", "Voice control", "Energy analytics", "Real-time monitoring"]),
      githubUrl: "https://github.com/ganesh-dev/iot-hub",
      liveUrl: "",
      views: 980,
      likes: 87,
      featured: false,
      order: 4,
    },
    {
      title: "ML Model Trainer",
      description: "A visual machine learning model training platform with drag-and-drop data preparation, automated hyperparameter tuning, and model deployment pipelines.",
      category: "AI/ML",
      image: "https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=600",
      techStack: JSON.stringify(["Python", "TensorFlow", "React", "FastAPI", "Docker"]),
      features: JSON.stringify(["Visual training", "AutoML", "Model deployment", "Data preparation", "Experiment tracking"]),
      githubUrl: "https://github.com/ganesh-dev/ml-trainer",
      liveUrl: "https://ml-trainer.demo.com",
      views: 1560,
      likes: 134,
      featured: true,
      order: 5,
    },
    {
      title: "DevCollab Code Editor",
      description: "A real-time collaborative code editor with AI code completion, pair programming support, integrated terminal, and Git integration for seamless team development.",
      category: "Developer Tools",
      image: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=600",
      techStack: JSON.stringify(["React", "WebSocket", "Monaco Editor", "Node.js", "Redis"]),
      features: JSON.stringify(["Real-time collaboration", "AI code completion", "Integrated terminal", "Git integration", "Video calls"]),
      githubUrl: "https://github.com/ganesh-dev/devcollab",
      liveUrl: "",
      views: 2100,
      likes: 198,
      featured: false,
      order: 6,
    },
  ];

  for (const project of projectsData) {
    await prisma.project.create({ data: project });
  }

  // Seed Skills
  console.log('🎯 Seeding skills...');
  const skillCategories = [
    { name: "Frontend", icon: "💻", skills: [
      { name: "React/Next.js", level: 92 },
      { name: "TypeScript", level: 88 },
      { name: "HTML5/CSS3", level: 95 },
      { name: "Tailwind CSS", level: 90 },
      { name: "Framer Motion", level: 85 },
    ]},
    { name: "Backend", icon: "⚙️", skills: [
      { name: "Node.js", level: 88 },
      { name: "Python/Flask", level: 85 },
      { name: "REST APIs", level: 90 },
      { name: "GraphQL", level: 75 },
      { name: "WebSocket", level: 80 },
    ]},
    { name: "Database", icon: "🗄️", skills: [
      { name: "PostgreSQL", level: 82 },
      { name: "MongoDB", level: 85 },
      { name: "Redis", level: 78 },
      { name: "Prisma ORM", level: 88 },
      { name: "Supabase", level: 80 },
    ]},
    { name: "AI & ML", icon: "🤖", skills: [
      { name: "OpenAI APIs", level: 90 },
      { name: "LangChain", level: 85 },
      { name: "TensorFlow", level: 78 },
      { name: "Prompt Engineering", level: 92 },
      { name: "RAG Systems", level: 82 },
    ]},
    { name: "DevOps", icon: "☁️", skills: [
      { name: "Docker", level: 80 },
      { name: "AWS", level: 75 },
      { name: "CI/CD", level: 82 },
      { name: "Git", level: 90 },
      { name: "Linux", level: 78 },
    ]},
  ];

  let skillOrder = 0;
  for (const category of skillCategories) {
    for (const skill of category.skills) {
      await prisma.skill.create({
        data: {
          name: skill.name,
          category: category.name,
          icon: category.icon,
          level: skill.level,
          order: skillOrder++,
        },
      });
    }
  }

  // Seed Certificates
  console.log('🏆 Seeding certificates...');
  const certificatesData = [
    {
      title: "AWS Solutions Architect",
      organization: "Amazon Web Services",
      issueDate: "2024",
      image: "https://images.unsplash.com/photo-1704090867163-a901a2f0a928?w=400",
      skills: "Cloud Architecture, AWS Services, Security",
      verifyUrl: "https://aws.amazon.com/verification",
      order: 1,
    },
    {
      title: "TensorFlow Developer",
      organization: "Google",
      issueDate: "2024",
      image: "https://images.unsplash.com/photo-1617791160505-6f00504e3519?w=400",
      skills: "Deep Learning, Neural Networks, ML",
      verifyUrl: "https://developers.google.com/certification",
      order: 2,
    },
    {
      title: "Meta Frontend Developer",
      organization: "Meta",
      issueDate: "2023",
      image: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=400",
      skills: "React, JavaScript, UI/UX",
      verifyUrl: "https://coursera.org/verify",
      order: 3,
    },
    {
      title: "Python for Data Science",
      organization: "IBM",
      issueDate: "2023",
      image: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=400",
      skills: "Python, Data Analysis, Pandas",
      verifyUrl: "https://coursera.org/verify",
      order: 4,
    },
    {
      title: "Full Stack Open",
      organization: "University of Helsinki",
      issueDate: "2023",
      image: "https://images.unsplash.com/photo-1587620962725-abab7fe55159?w=400",
      skills: "React, Node.js, GraphQL, TypeScript",
      verifyUrl: "https://fullstackopen.com",
      order: 5,
    },
    {
      title: "Docker Certified Associate",
      organization: "Docker Inc.",
      issueDate: "2024",
      image: "https://images.unsplash.com/photo-1605745341112-85968b19335b?w=400",
      skills: "Docker, Containers, Orchestration",
      verifyUrl: "https://docker.com/certification",
      order: 6,
    },
  ];

  for (const cert of certificatesData) {
    await prisma.certificate.create({ data: cert });
  }

  // Seed Services
  console.log('💼 Seeding services...');
  const servicesData = [
    {
      title: "Full Stack Development",
      description: "End-to-end web application development with modern frameworks, responsive design, and scalable architecture.",
      icon: "🚀",
      price: "Starting at $2,000",
      features: JSON.stringify(["Custom web applications", "API development", "Database design", "Responsive UI/UX", "Deployment & DevOps"]),
      popular: true,
      order: 1,
    },
    {
      title: "AI Application Development",
      description: "Intelligent applications powered by machine learning, NLP, and computer vision with seamless integration.",
      icon: "🤖",
      price: "Starting at $3,000",
      features: JSON.stringify(["Custom AI models", "Chatbot development", "Data analysis", "ML pipelines", "API integration"]),
      popular: false,
      order: 2,
    },
    {
      title: "Portfolio & Landing Pages",
      description: "Stunning portfolio websites and landing pages that convert visitors into clients with beautiful design.",
      icon: "🎨",
      price: "Starting at $800",
      features: JSON.stringify(["Modern design", "SEO optimized", "Fast loading", "Mobile responsive", "Analytics setup"]),
      popular: false,
      order: 3,
    },
    {
      title: "Dashboard Systems",
      description: "Powerful admin dashboards with real-time analytics, data visualization, and management tools.",
      icon: "📊",
      price: "Starting at $2,500",
      features: JSON.stringify(["Real-time data", "Custom charts", "Role management", "API integration", "Export features"]),
      popular: false,
      order: 4,
    },
    {
      title: "API Development",
      description: "Robust and scalable REST/GraphQL APIs with authentication, rate limiting, and documentation.",
      icon: "🔗",
      price: "Starting at $1,500",
      features: JSON.stringify(["REST/GraphQL", "Authentication", "Documentation", "Rate limiting", "Testing"]),
      popular: false,
      order: 5,
    },
    {
      title: "Automation Tools",
      description: "Workflow automation, web scraping, and intelligent bots that save time and boost productivity.",
      icon: "⚡",
      price: "Starting at $1,000",
      features: JSON.stringify(["Web scraping", "Workflow automation", "Bot development", "Data processing", "Scheduled tasks"]),
      popular: false,
      order: 6,
    },
  ];

  for (const service of servicesData) {
    await prisma.service.create({ data: service });
  }

  // Seed Testimonials
  console.log('💬 Seeding testimonials...');
  const testimonialsData = [
    {
      name: "Sarah Johnson",
      role: "CTO",
      company: "TechVision AI",
      content: "Ganesh delivered an exceptional AI-powered platform that exceeded our expectations. The attention to detail and innovative approach to problem-solving was truly impressive. Highly recommended for any AI project.",
      rating: 5,
    },
    {
      name: "Michael Chen",
      role: "Product Manager",
      company: "StartupFlow",
      content: "Working with Ganesh was a game-changer for our startup. The full-stack application he built was not only technically sound but also beautifully designed. The code quality was outstanding.",
      rating: 5,
    },
    {
      name: "Emily Rodriguez",
      role: "Lead Developer",
      company: "CloudNine Solutions",
      content: "Ganesh's expertise in both frontend and backend development is remarkable. He created a complex dashboard system with real-time features that our team couldn't stop praising.",
      rating: 5,
    },
    {
      name: "David Park",
      role: "Founder",
      company: "InnovateLab",
      content: "The AI chatbot Ganesh developed for our customer service reduced our response time by 80%. His understanding of LLM integration and prompt engineering is top-notch.",
      rating: 4,
    },
  ];

  for (const testimonial of testimonialsData) {
    await prisma.testimonial.create({ data: testimonial });
  }

  // Seed Timeline
  console.log('📅 Seeding timeline...');
  const timelineData = [
    {
      year: "2024",
      title: "Senior Full Stack AI Developer",
      description: "Leading AI integration projects, building production-grade LLM applications, and mentoring junior developers.",
      order: 1,
    },
    {
      year: "2023",
      title: "Full Stack Developer",
      description: "Built multiple production applications using React, Next.js, and Node.js. Started exploring AI/ML integration.",
      order: 2,
    },
    {
      year: "2022",
      title: "Frontend Developer",
      description: "Specialized in React ecosystem, built responsive web applications, and contributed to open-source projects.",
      order: 3,
    },
    {
      year: "2021",
      title: "Started Coding Journey",
      description: "Began learning web development, mastered HTML/CSS/JS, and built first projects. Fell in love with creating digital experiences.",
      order: 4,
    },
  ];

  for (const entry of timelineData) {
    await prisma.timeline.create({ data: entry });
  }

  // Seed Social Links
  console.log('🔗 Seeding social links...');
  const socialLinksData = [
    { platform: "github", url: "https://github.com/ganesh-dev", icon: "Github", order: 1, visible: true },
    { platform: "linkedin", url: "https://linkedin.com/in/ganesh-dev", icon: "Linkedin", order: 2, visible: true },
    { platform: "twitter", url: "https://twitter.com/ganesh_dev", icon: "Twitter", order: 3, visible: true },
    { platform: "portfolio", url: "https://ganesh.dev", icon: "Globe", order: 4, visible: true },
  ];

  for (const link of socialLinksData) {
    await prisma.socialLink.create({ data: link });
  }

  // Seed SiteConfig
  console.log('⚙️ Seeding site config...');
  const personalInfo = {
    name: "Ganesh",
    title: "Full Stack AI Developer",
    tagline: "Building the Future with AI & Code",
    email: "ganesh@devportfolio.com",
    phone: "+91 98765 43210",
    location: "India",
    bio: "Passionate Full Stack AI Developer with expertise in building intelligent web applications, machine learning solutions, and modern user interfaces. I combine cutting-edge AI technologies with robust full-stack development to create impactful digital solutions.",
    status: "Open for Opportunities",
    availability: "Available for freelance & full-time roles",
  };

  const statsConfig = [
    { label: "Projects Completed", value: 50, suffix: "+" },
    { label: "Certificates Earned", value: 15, suffix: "+" },
    { label: "GitHub Contributions", value: 1200, suffix: "+" },
    { label: "Years of Learning", value: 4, suffix: "+" },
    { label: "Technologies Mastered", value: 25, suffix: "+" },
  ];

  const typingTexts = [
    "Full Stack Developer",
    "AI Engineer",
    "Open Source Contributor",
    "Freelance Developer",
    "Problem Solver",
    "Tech Innovator",
  ];

  await prisma.siteConfig.createMany({
    data: [
      { key: "personalInfo", value: JSON.stringify(personalInfo) },
      { key: "stats", value: JSON.stringify(statsConfig) },
      { key: "typingTexts", value: JSON.stringify(typingTexts) },
    ],
  });

  // Seed default admin user
  console.log('👤 Seeding admin user...');
  await prisma.user.create({
    data: {
      email: "admin@portfolio.com",
      name: "Admin",
      password: "admin123",
      role: "admin",
    },
  });

  // Seed default SMTP config
  console.log('📧 Seeding SMTP config...');
  await prisma.siteConfig.createMany({
    data: [
      { key: "smtp_host", value: "" },
      { key: "smtp_port", value: "" },
      { key: "smtp_user", value: "" },
      { key: "smtp_pass", value: "" },
    ],
  });

  console.log('✅ Seeding complete!');
  console.log(`   - ${projectsData.length} projects`);
  console.log(`   - ${skillOrder} skills`);
  console.log(`   - ${certificatesData.length} certificates`);
  console.log(`   - ${servicesData.length} services`);
  console.log(`   - ${testimonialsData.length} testimonials`);
  console.log(`   - ${timelineData.length} timeline entries`);
  console.log(`   - ${socialLinksData.length} social links`);
  console.log(`   - Site config entries (personalInfo, stats, typingTexts, SMTP)`);
  console.log(`   - Default admin user (admin@portfolio.com)`);
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
