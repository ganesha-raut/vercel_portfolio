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
    images: [
      "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800",
      "https://images.unsplash.com/photo-1684163761883-8a2afc4e8737?w=800",
      "https://images.unsplash.com/photo-1684487747720-1ba29cda82c8?w=800",
    ],
    techStack: ["React", "Node.js", "OpenAI", "WebSocket", "MongoDB"],
    features: ["Real-time streaming", "Multi-model AI", "Document analysis", "Custom agents", "Conversation memory"],
    githubUrl: "https://github.com/ganesh-dev/ai-chat",
    liveUrl: "https://ai-chat.demo.com",
    views: 2450,
    likes: 189,
    featured: true,
    readme: `# AI Chat Platform

A real-time AI-powered chatbot platform with multi-model support.

## Features

- 🤖 Multi-model AI support (GPT-4, Claude, Gemini)
- 💬 Real-time streaming responses
- 📄 Document analysis and summarization
- 🧠 Custom AI agent creation
- 💾 Conversation memory and context management

## Tech Stack

- **Frontend**: React, TypeScript, Tailwind CSS
- **Backend**: Node.js, Express, WebSocket
- **AI**: OpenAI API, LangChain
- **Database**: MongoDB

## Getting Started

\`\`\`bash
# Clone the repository
git clone https://github.com/ganesh-dev/ai-chat.git

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env

# Run the development server
npm run dev
\`\`\`

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/chat | Send a message |
| GET | /api/conversations | List conversations |
| POST | /api/agents | Create custom agent |

## Architecture

The platform uses a microservices architecture with WebSocket for real-time communication and Redis for session management.

> **Note**: This project requires an OpenAI API key to function.

## License

MIT © Ganesh`,
  },
  {
    id: "2",
    title: "E-Commerce Dashboard",
    description: "A comprehensive e-commerce admin dashboard with real-time analytics, inventory management, order tracking, and AI-powered sales predictions. Built with modern web technologies for optimal performance.",
    category: "Full Stack",
    image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600",
    images: [
      "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800",
      "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800",
      "https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?w=800",
    ],
    techStack: ["Next.js", "TypeScript", "Prisma", "Tailwind", "Recharts"],
    features: ["Real-time analytics", "AI sales prediction", "Inventory management", "Order tracking", "Multi-vendor support"],
    githubUrl: "https://github.com/ganesh-dev/ecommerce-dashboard",
    liveUrl: "https://dashboard.demo.com",
    views: 3200,
    likes: 256,
    featured: true,
    readme: `# E-Commerce Dashboard

A comprehensive e-commerce admin dashboard with real-time analytics and AI-powered insights.

## Features

- 📊 Real-time analytics and reporting
- 🤖 AI-powered sales predictions
- 📦 Inventory management with alerts
- 🚚 Order tracking and fulfillment
- 🏪 Multi-vendor support

## Tech Stack

- **Framework**: Next.js 14, TypeScript
- **Styling**: Tailwind CSS, shadcn/ui
- **Database**: PostgreSQL with Prisma ORM
- **Charts**: Recharts, D3.js
- **Auth**: NextAuth.js

## Getting Started

\`\`\`bash
# Clone the repository
git clone https://github.com/ganesh-dev/ecommerce-dashboard.git

# Install dependencies
npm install

# Set up the database
npx prisma migrate dev

# Configure environment
cp .env.example .env

# Start development server
npm run dev
\`\`\`

## Dashboard Modules

| Module | Description | Status |
|--------|-------------|--------|
| Analytics | Real-time sales & traffic data | ✅ |
| Inventory | Stock management & alerts | ✅ |
| Orders | Order processing & tracking | ✅ |
| Customers | CRM & segmentation | ✅ |
| AI Insights | Predictive analytics | 🔄 |

> **Tip**: Use the dark mode toggle for comfortable late-night dashboard monitoring.

## Performance

The dashboard is optimized for handling 10K+ concurrent users with real-time data updates via WebSocket connections.

## License

MIT © Ganesh`,
  },
  {
    id: "3",
    title: "Portfolio Generator",
    description: "An AI-powered portfolio website generator that creates stunning developer portfolios from GitHub profiles. Features include automated project import, customizable themes, and SEO optimization.",
    category: "AI/SaaS",
    image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600",
    images: [
      "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800",
      "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800",
      "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800",
    ],
    techStack: ["React", "Python", "OpenAI", "Flask", "PostgreSQL"],
    features: ["GitHub integration", "AI content generation", "Custom themes", "SEO optimization", "Auto deployment"],
    githubUrl: "https://github.com/ganesh-dev/portfolio-gen",
    liveUrl: "https://portfolio-gen.demo.com",
    views: 1800,
    likes: 142,
    featured: true,
    readme: `# Portfolio Generator

An AI-powered portfolio website generator that creates stunning developer portfolios from GitHub profiles.

## Features

- 🔗 GitHub profile integration
- ✨ AI-generated content and descriptions
- 🎨 Customizable themes and layouts
- 🔍 SEO optimization built-in
- 🚀 One-click deployment to Vercel/Netlify

## How It Works

1. Connect your GitHub account
2. AI analyzes your repositories and contributions
3. Choose a theme and customize layouts
4. Edit AI-generated content as needed
5. Deploy with one click

## Tech Stack

- **Frontend**: React, Tailwind CSS
- **Backend**: Python, Flask
- **AI Engine**: OpenAI GPT-4
- **Database**: PostgreSQL
- **Deploy**: Docker, GitHub Actions

## Quick Start

\`\`\`bash
# Clone and set up
git clone https://github.com/ganesh-dev/portfolio-gen.git
cd portfolio-gen

# Backend setup
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt

# Frontend setup
cd frontend
npm install

# Run both services
docker-compose up
\`\`\`

## Available Themes

| Theme | Style | Responsive |
|-------|-------|-----------|
| Minimal | Clean, typography-focused | ✅ |
| Creative | Bold, animated | ✅ |
| Professional | Corporate, structured | ✅ |
| Developer | Terminal-inspired | ✅ |

> **Note**: You need an OpenAI API key for AI content generation features.

## License

MIT © Ganesh`,
  },
  {
    id: "4",
    title: "Smart Home IoT Hub",
    description: "An IoT management platform for smart home devices with real-time monitoring, automation rules, voice control integration, and energy consumption analytics.",
    category: "IoT",
    image: "https://images.unsplash.com/photo-1558002038-1055907df827?w=600",
    images: [
      "https://images.unsplash.com/photo-1558002038-1055907df827?w=800",
      "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=800",
      "https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=800",
    ],
    techStack: ["React", "Node.js", "MQTT", "InfluxDB", "Docker"],
    features: ["Device management", "Automation rules", "Voice control", "Energy analytics", "Real-time monitoring"],
    githubUrl: "https://github.com/ganesh-dev/iot-hub",
    liveUrl: "",
    views: 980,
    likes: 87,
    featured: false,
    readme: `# Smart Home IoT Hub

An IoT management platform for smart home devices with real-time monitoring and automation.

## Features

- 📱 Device management dashboard
- ⚡ Automation rules engine
- 🎙️ Voice control integration (Alexa, Google Home)
- 📈 Energy consumption analytics
- 🔴 Real-time device monitoring

## Supported Protocols

\`\`\`bash
# MQTT broker setup
docker run -d --name mosquitto \\
  -p 1883:1883 \\
  -p 9001:9001 \\
  eclipse-mosquitto

# Start the hub
docker-compose up -d
\`\`\`

## Tech Stack

- **Frontend**: React, WebSocket, Tailwind CSS
- **Backend**: Node.js, MQTT broker
- **Time Series DB**: InfluxDB
- **Container**: Docker, Docker Compose

## Device Compatibility

| Protocol | Support | Status |
|----------|---------|--------|
| MQTT | Full | ✅ |
| Zigbee | Bridge required | ✅ |
| Z-Wave | Bridge required | 🔄 |
| Wi-Fi | Native | ✅ |
| Bluetooth | Limited | 🔄 |

## Automation Examples

\`\`\`json
{
  "trigger": "temperature > 28",
  "action": "turn_on_ac",
  "target": "living_room"
}
\`\`\`

> **Warning**: Make sure your IoT devices are on a separate VLAN for security.

## License

MIT © Ganesh`,
  },
  {
    id: "5",
    title: "ML Model Trainer",
    description: "A visual machine learning model training platform with drag-and-drop data preparation, automated hyperparameter tuning, and model deployment pipelines.",
    category: "AI/ML",
    image: "https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=600",
    images: [
      "https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=800",
      "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800",
      "https://images.unsplash.com/photo-1527474305487-b87b222841cc?w=800",
    ],
    techStack: ["Python", "TensorFlow", "React", "FastAPI", "Docker"],
    features: ["Visual training", "AutoML", "Model deployment", "Data preparation", "Experiment tracking"],
    githubUrl: "https://github.com/ganesh-dev/ml-trainer",
    liveUrl: "https://ml-trainer.demo.com",
    views: 1560,
    likes: 134,
    featured: true,
    readme: `# ML Model Trainer

A visual machine learning model training platform with AutoML capabilities.

## Features

- 🎨 Visual drag-and-drop training pipeline
- 🤖 Automated hyperparameter tuning (AutoML)
- 📦 One-click model deployment
- 📊 Data preparation and feature engineering
- 📈 Experiment tracking and comparison

## Quick Start

\`\`\`bash
# Clone the repository
git clone https://github.com/ganesh-dev/ml-trainer.git
cd ml-trainer

# Create virtual environment
python -m venv venv
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Start the backend
uvicorn app.main:app --reload --port 8000

# In another terminal, start the frontend
cd frontend
npm install
npm run dev
\`\`\`

## Supported Model Types

| Category | Models | AutoML |
|----------|--------|--------|
| Classification | Random Forest, SVM, XGBoost | ✅ |
| Regression | Linear, Ridge, Lasso | ✅ |
| Deep Learning | CNN, RNN, Transformer | 🔄 |
| NLP | BERT, GPT fine-tuning | ✅ |
| Computer Vision | YOLO, ResNet | 🔄 |

## Example Pipeline

\`\`\`python
from ml_trainer import Pipeline, DataPrep, Trainer

pipeline = Pipeline("sentiment_analysis")
pipeline.add_step(DataPrep(clean_text=True, tokenize=True))
pipeline.add_step(Trainer(model="bert", epochs=3, auto_tune=True))
pipeline.run()
\`\`\`

> **Note**: GPU recommended for deep learning models. Use \`nvidia-docker\` for containerized GPU support.

## License

MIT © Ganesh`,
  },
  {
    id: "6",
    title: "DevCollab Code Editor",
    description: "A real-time collaborative code editor with AI code completion, pair programming support, integrated terminal, and Git integration for seamless team development.",
    category: "Developer Tools",
    image: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=600",
    images: [
      "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800",
      "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800",
      "https://images.unsplash.com/photo-1607799279861-4dd421887fb0?w=800",
    ],
    techStack: ["React", "WebSocket", "Monaco Editor", "Node.js", "Redis"],
    features: ["Real-time collaboration", "AI code completion", "Integrated terminal", "Git integration", "Video calls"],
    githubUrl: "https://github.com/ganesh-dev/devcollab",
    liveUrl: "",
    views: 2100,
    likes: 198,
    featured: false,
    readme: `# DevCollab Code Editor

A real-time collaborative code editor with AI-powered code completion.

## Features

- 👥 Real-time collaborative editing
- 🤖 AI code completion (powered by GPT)
- 💻 Integrated terminal with multi-shell support
- 🔀 Git integration (commit, push, pull, branch)
- 📹 Built-in video calls for pair programming

## Getting Started

\`\`\`bash
# Clone the repository
git clone https://github.com/ganesh-dev/devcollab.git

# Install dependencies
npm install

# Set up Redis for session management
docker run -d -p 6379:6379 redis:alpine

# Configure environment
cp .env.example .env

# Start the development server
npm run dev
\`\`\`

## Editor Features

| Feature | Description | Status |
|---------|-------------|--------|
| Syntax Highlighting | 50+ languages | ✅ |
| AI Completion | GPT-powered suggestions | ✅ |
| Live Cursors | See collaborator cursors | ✅ |
| Terminal | Bash, Zsh, PowerShell | ✅ |
| Git Panel | Stage, commit, diff view | ✅ |
| Video Chat | WebRTC peer-to-peer | ✅ |

## Architecture

\`\`\`bash
# The editor uses CRDT for conflict-free collaboration
# WebSocket for real-time sync
# Redis Pub/Sub for multi-instance support
\`\`\`

## Keyboard Shortcuts

- \`Ctrl+Space\` — Trigger AI completion
- \`Ctrl+\\\` — Toggle terminal
- \`Ctrl+Shift+G\` — Open Git panel
- \`Ctrl+Shift+V\` — Start video call

> **Tip**: Use rooms to organize collaborative sessions. Each room supports up to 10 concurrent editors.

## License

MIT © Ganesh`,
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
    title: "High-Performance Full-Stack Websites",
    slug: "full-stack-websites",
    description: "Professional business websites with responsive UI, SEO optimization, fast performance and scalable architecture.",
    icon: "🚀",
    posterImage: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600",
    price: "Starting at ₹14,999",
    features: ["Starter Plan: ₹14,999", "Business Plan: ₹24,999", "Custom Solution: Custom Quote"],
    popular: true,
  },
  {
    id: "2",
    title: "AI-Powered Intelligent E-commerce",
    slug: "ai-ecommerce",
    description: "AI-powered e-commerce websites with intelligent shopping assistants, recommendations and secure payment integration.",
    icon: "🛍️",
    posterImage: "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=600",
    price: "Starting at ₹29,999",
    features: ["Starter Plan: ₹29,999", "Business Plan: ₹49,999", "Custom Solution: Custom Quote"],
    popular: false,
  },
  {
    id: "3",
    title: "Agentic AI & Autonomous Workflows",
    slug: "agentic-ai",
    description: "Autonomous AI agents for workflow automation, planning and business process execution.",
    icon: "🤖",
    posterImage: "https://images.unsplash.com/photo-1527474305487-b87b222841cc?w=600",
    price: "Starting at ₹49,999",
    features: ["Starter Plan: ₹49,999", "Business Plan: ₹99,999", "Custom Solution: Custom Quote"],
    popular: false,
  },
  {
    id: "4",
    title: "Conversational AI Systems",
    slug: "ai-chatbot",
    description: "Intelligent AI chatbots with WhatsApp, knowledge base and customer support automation.",
    icon: "💬",
    posterImage: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=600",
    price: "Starting at ₹12,999",
    features: ["Starter Plan: ₹12,999", "Business Plan: ₹24,999", "Custom Solution: Custom Quote"],
    popular: false,
  },
  {
    id: "5",
    title: "Business Process Automation",
    slug: "business-automation",
    description: "Automate repetitive business tasks, approvals and workflows to improve productivity.",
    icon: "⚡",
    posterImage: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600",
    price: "Starting at ₹24,999",
    features: ["Starter Plan: ₹24,999", "Business Plan: ₹49,999", "Custom Solution: Custom Quote"],
    popular: false,
  },
  {
    id: "6",
    title: "SaaS Application Development",
    slug: "saas-development",
    description: "Scalable cloud-native SaaS platforms with subscription billing and enterprise architecture.",
    icon: "⚙️",
    posterImage: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=600",
    price: "Starting at ₹79,999",
    features: ["Starter Plan: ₹79,999", "Business Plan: ₹1,49,999", "Custom Solution: Custom Quote"],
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
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Projects", href: "#projects" },
  { label: "Skills", href: "#skills" },
  { label: "Services", href: "#services" },
  { label: "Certificates", href: "#certificates" },
  { label: "Blog", href: "#blog" },
  { label: "Contact", href: "#contact" },
];
