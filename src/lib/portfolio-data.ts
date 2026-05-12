// Personal info
export const personalInfo = {
  name: "Ganesh",
  title: "Full Stack AI Developer",
  tagline: "Building the Future with AI & Code",
  email: "ganesh@devportfolio.com",
  phone: "+91 98765 43210",
  location: "India",
  bio: "Passionate Full Stack AI Developer with expertise in building intelligent web applications, machine learning solutions, and modern user interfaces. I combine cutting-edge AI technologies with robust full-stack development to create impactful digital solutions.",
  status: "Open for Opportunities",
  availability: "Available for freelance & full-time roles",
  social: {
    github: "https://github.com/ganesh-dev",
    linkedin: "https://linkedin.com/in/ganesh-dev",
    twitter: "https://twitter.com/ganesh_dev",
    portfolio: "https://ganesh.dev"
  }
};

// Stats
export const stats = [
  { label: "Projects Completed", value: 50, suffix: "+" },
  { label: "Certificates Earned", value: 15, suffix: "+" },
  { label: "GitHub Contributions", value: 1200, suffix: "+" },
  { label: "Years of Learning", value: 4, suffix: "+" },
  { label: "Technologies Mastered", value: 25, suffix: "+" },
];

// Typing effect texts
export const typingTexts = [
  "Full Stack Developer",
  "AI Engineer",
  "Open Source Contributor",
  "Freelance Developer",
  "Problem Solver",
  "Tech Innovator"
];

// Tech stack for slider
export const techStack = [
  { name: "React", icon: "⚛️" },
  { name: "Next.js", icon: "▲" },
  { name: "TypeScript", icon: "📘" },
  { name: "Python", icon: "🐍" },
  { name: "Node.js", icon: "🟢" },
  { name: "TensorFlow", icon: "🧠" },
  { name: "LangChain", icon: "🔗" },
  { name: "OpenAI", icon: "🤖" },
  { name: "MongoDB", icon: "🍃" },
  { name: "Docker", icon: "🐳" },
  { name: "AWS", icon: "☁️" },
  { name: "Tailwind", icon: "🎨" },
  { name: "Prisma", icon: "💎" },
  { name: "Figma", icon: "🎯" },
  { name: "Git", icon: "📦" },
  { name: "Flask", icon: "🌶️" },
];

// Projects
export const projects = [
  {
    id: "1",
    title: "AI Chat Platform",
    description: "A real-time AI-powered chatbot platform with multi-model support, conversation memory, and intelligent context management. Features include streaming responses, document analysis, and custom AI agent creation.",
    category: "AI/ML",
    image: "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=600",
    techStack: ["React", "Node.js", "OpenAI", "WebSocket", "MongoDB"],
    features: ["Real-time streaming", "Multi-model AI", "Document analysis", "Custom agents", "Conversation memory"],
    githubUrl: "https://github.com/ganesh-dev/ai-chat",
    liveUrl: "https://ai-chat.demo.com",
    views: 2450,
    likes: 189,
    featured: true,
  },
  {
    id: "2",
    title: "E-Commerce Dashboard",
    description: "A comprehensive e-commerce admin dashboard with real-time analytics, inventory management, order tracking, and AI-powered sales predictions. Built with modern web technologies for optimal performance.",
    category: "Full Stack",
    image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600",
    techStack: ["Next.js", "TypeScript", "Prisma", "Tailwind", "Recharts"],
    features: ["Real-time analytics", "AI sales prediction", "Inventory management", "Order tracking", "Multi-vendor support"],
    githubUrl: "https://github.com/ganesh-dev/ecommerce-dashboard",
    liveUrl: "https://dashboard.demo.com",
    views: 3200,
    likes: 256,
    featured: true,
  },
  {
    id: "3",
    title: "Portfolio Generator",
    description: "An AI-powered portfolio website generator that creates stunning developer portfolios from GitHub profiles. Features include automated project import, customizable themes, and SEO optimization.",
    category: "AI/SaaS",
    image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600",
    techStack: ["React", "Python", "OpenAI", "Flask", "PostgreSQL"],
    features: ["GitHub integration", "AI content generation", "Custom themes", "SEO optimization", "Auto deployment"],
    githubUrl: "https://github.com/ganesh-dev/portfolio-gen",
    liveUrl: "https://portfolio-gen.demo.com",
    views: 1800,
    likes: 142,
    featured: true,
  },
  {
    id: "4",
    title: "Smart Home IoT Hub",
    description: "An IoT management platform for smart home devices with real-time monitoring, automation rules, voice control integration, and energy consumption analytics.",
    category: "IoT",
    image: "https://images.unsplash.com/photo-1558002038-1055907df827?w=600",
    techStack: ["React", "Node.js", "MQTT", "InfluxDB", "Docker"],
    features: ["Device management", "Automation rules", "Voice control", "Energy analytics", "Real-time monitoring"],
    githubUrl: "https://github.com/ganesh-dev/iot-hub",
    liveUrl: "",
    views: 980,
    likes: 87,
    featured: false,
  },
  {
    id: "5",
    title: "ML Model Trainer",
    description: "A visual machine learning model training platform with drag-and-drop data preparation, automated hyperparameter tuning, and model deployment pipelines.",
    category: "AI/ML",
    image: "https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=600",
    techStack: ["Python", "TensorFlow", "React", "FastAPI", "Docker"],
    features: ["Visual training", "AutoML", "Model deployment", "Data preparation", "Experiment tracking"],
    githubUrl: "https://github.com/ganesh-dev/ml-trainer",
    liveUrl: "https://ml-trainer.demo.com",
    views: 1560,
    likes: 134,
    featured: true,
  },
  {
    id: "6",
    title: "DevCollab Code Editor",
    description: "A real-time collaborative code editor with AI code completion, pair programming support, integrated terminal, and Git integration for seamless team development.",
    category: "Developer Tools",
    image: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=600",
    techStack: ["React", "WebSocket", "Monaco Editor", "Node.js", "Redis"],
    features: ["Real-time collaboration", "AI code completion", "Integrated terminal", "Git integration", "Video calls"],
    githubUrl: "https://github.com/ganesh-dev/devcollab",
    liveUrl: "",
    views: 2100,
    likes: 198,
    featured: false,
  },
];

// Skills
export const skillCategories = [
  {
    name: "Frontend",
    icon: "💻",
    skills: [
      { name: "React/Next.js", level: 92 },
      { name: "TypeScript", level: 88 },
      { name: "HTML5/CSS3", level: 95 },
      { name: "Tailwind CSS", level: 90 },
      { name: "Framer Motion", level: 85 },
    ]
  },
  {
    name: "Backend",
    icon: "⚙️",
    skills: [
      { name: "Node.js", level: 88 },
      { name: "Python/Flask", level: 85 },
      { name: "REST APIs", level: 90 },
      { name: "GraphQL", level: 75 },
      { name: "WebSocket", level: 80 },
    ]
  },
  {
    name: "Database",
    icon: "🗄️",
    skills: [
      { name: "PostgreSQL", level: 82 },
      { name: "MongoDB", level: 85 },
      { name: "Redis", level: 78 },
      { name: "Prisma ORM", level: 88 },
      { name: "Supabase", level: 80 },
    ]
  },
  {
    name: "AI & ML",
    icon: "🤖",
    skills: [
      { name: "OpenAI APIs", level: 90 },
      { name: "LangChain", level: 85 },
      { name: "TensorFlow", level: 78 },
      { name: "Prompt Engineering", level: 92 },
      { name: "RAG Systems", level: 82 },
    ]
  },
  {
    name: "DevOps",
    icon: "☁️",
    skills: [
      { name: "Docker", level: 80 },
      { name: "AWS", level: 75 },
      { name: "CI/CD", level: 82 },
      { name: "Git", level: 90 },
      { name: "Linux", level: 78 },
    ]
  },
];

// Services
export const services = [
  {
    id: "1",
    title: "Full Stack Development",
    description: "End-to-end web application development with modern frameworks, responsive design, and scalable architecture.",
    icon: "🚀",
    price: "Starting at $2,000",
    features: ["Custom web applications", "API development", "Database design", "Responsive UI/UX", "Deployment & DevOps"],
    popular: true,
  },
  {
    id: "2",
    title: "AI Application Development",
    description: "Intelligent applications powered by machine learning, NLP, and computer vision with seamless integration.",
    icon: "🤖",
    price: "Starting at $3,000",
    features: ["Custom AI models", "Chatbot development", "Data analysis", "ML pipelines", "API integration"],
    popular: false,
  },
  {
    id: "3",
    title: "Portfolio & Landing Pages",
    description: "Stunning portfolio websites and landing pages that convert visitors into clients with beautiful design.",
    icon: "🎨",
    price: "Starting at $800",
    features: ["Modern design", "SEO optimized", "Fast loading", "Mobile responsive", "Analytics setup"],
    popular: false,
  },
  {
    id: "4",
    title: "Dashboard Systems",
    description: "Powerful admin dashboards with real-time analytics, data visualization, and management tools.",
    icon: "📊",
    price: "Starting at $2,500",
    features: ["Real-time data", "Custom charts", "Role management", "API integration", "Export features"],
    popular: false,
  },
  {
    id: "5",
    title: "API Development",
    description: "Robust and scalable REST/GraphQL APIs with authentication, rate limiting, and documentation.",
    icon: "🔗",
    price: "Starting at $1,500",
    features: ["REST/GraphQL", "Authentication", "Documentation", "Rate limiting", "Testing"],
    popular: false,
  },
  {
    id: "6",
    title: "Automation Tools",
    description: "Workflow automation, web scraping, and intelligent bots that save time and boost productivity.",
    icon: "⚡",
    price: "Starting at $1,000",
    features: ["Web scraping", "Workflow automation", "Bot development", "Data processing", "Scheduled tasks"],
    popular: false,
  },
];

// Certificates
export const certificates = [
  {
    id: "1",
    title: "AWS Solutions Architect",
    organization: "Amazon Web Services",
    issueDate: "2024",
    image: "https://images.unsplash.com/photo-1704090867163-a901a2f0a928?w=400",
    skills: "Cloud Architecture, AWS Services, Security",
    verifyUrl: "https://aws.amazon.com/verification",
  },
  {
    id: "2",
    title: "TensorFlow Developer",
    organization: "Google",
    issueDate: "2024",
    image: "https://images.unsplash.com/photo-1617791160505-6f00504e3519?w=400",
    skills: "Deep Learning, Neural Networks, ML",
    verifyUrl: "https://developers.google.com/certification",
  },
  {
    id: "3",
    title: "Meta Frontend Developer",
    organization: "Meta",
    issueDate: "2023",
    image: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=400",
    skills: "React, JavaScript, UI/UX",
    verifyUrl: "https://coursera.org/verify",
  },
  {
    id: "4",
    title: "Python for Data Science",
    organization: "IBM",
    issueDate: "2023",
    image: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=400",
    skills: "Python, Data Analysis, Pandas",
    verifyUrl: "https://coursera.org/verify",
  },
  {
    id: "5",
    title: "Full Stack Open",
    organization: "University of Helsinki",
    issueDate: "2023",
    image: "https://images.unsplash.com/photo-1587620962725-abab7fe55159?w=400",
    skills: "React, Node.js, GraphQL, TypeScript",
    verifyUrl: "https://fullstackopen.com",
  },
  {
    id: "6",
    title: "Docker Certified Associate",
    organization: "Docker Inc.",
    issueDate: "2024",
    image: "https://images.unsplash.com/photo-1605745341112-85968b19335b?w=400",
    skills: "Docker, Containers, Orchestration",
    verifyUrl: "https://docker.com/certification",
  },
];

// Testimonials
export const testimonials = [
  {
    id: "1",
    name: "Sarah Johnson",
    role: "CTO",
    company: "TechVision AI",
    content: "Ganesh delivered an exceptional AI-powered platform that exceeded our expectations. The attention to detail and innovative approach to problem-solving was truly impressive. Highly recommended for any AI project.",
    rating: 5,
  },
  {
    id: "2",
    name: "Michael Chen",
    role: "Product Manager",
    company: "StartupFlow",
    content: "Working with Ganesh was a game-changer for our startup. The full-stack application he built was not only technically sound but also beautifully designed. The code quality was outstanding.",
    rating: 5,
  },
  {
    id: "3",
    name: "Emily Rodriguez",
    role: "Lead Developer",
    company: "CloudNine Solutions",
    content: "Ganesh's expertise in both frontend and backend development is remarkable. He created a complex dashboard system with real-time features that our team couldn't stop praising.",
    rating: 5,
  },
  {
    id: "4",
    name: "David Park",
    role: "Founder",
    company: "InnovateLab",
    content: "The AI chatbot Ganesh developed for our customer service reduced our response time by 80%. His understanding of LLM integration and prompt engineering is top-notch.",
    rating: 4,
  },
];

// Timeline
export const timeline = [
  {
    year: "2024",
    title: "Senior Full Stack AI Developer",
    description: "Leading AI integration projects, building production-grade LLM applications, and mentoring junior developers.",
  },
  {
    year: "2023",
    title: "Full Stack Developer",
    description: "Built multiple production applications using React, Next.js, and Node.js. Started exploring AI/ML integration.",
  },
  {
    year: "2022",
    title: "Frontend Developer",
    description: "Specialized in React ecosystem, built responsive web applications, and contributed to open-source projects.",
  },
  {
    year: "2021",
    title: "Started Coding Journey",
    description: "Began learning web development, mastered HTML/CSS/JS, and built first projects. Fell in love with creating digital experiences.",
  },
];

// Navigation items
export const navItems = [
  { label: "Home", href: "#hero" },
  { label: "About", href: "#about" },
  { label: "Projects", href: "#projects" },
  { label: "Skills", href: "#skills" },
  { label: "Services", href: "#services" },
  { label: "Certificates", href: "#certificates" },
  { label: "Contact", href: "#contact" },
];
