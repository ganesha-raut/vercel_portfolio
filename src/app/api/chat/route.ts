import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { rateLimit } from '@/lib/rate-limiter';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

// ─── Types ──────────────────────────────────────────────────────────────────

type AgentRoute = 'portfolio' | 'services' | 'contact' | 'general';

interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

interface CardData {
  type: 'project' | 'certificate' | 'service';
  id: string;
  title: string;
  description?: string;
  image?: string;
  tags?: string[];
  link?: string;
  externalLink?: string;
  githubLink?: string;
  issuer?: string;
  date?: string;
  price?: string;
  features?: string[];
  badge?: string; // emoji/icon badge for service cards
}


// ─── Z-AI SDK Singleton ──────────────────────────────────────────────────────

let _zai: any = null;

async function getZAI() {
  if (!_zai) {
    const ZAI = (await import('z-ai-web-dev-sdk')).default;
    _zai = await ZAI.create();
  }
  return _zai;
}

async function callAI(messages: ChatMessage[], maxTokens = 600): Promise<string> {
  try {
    const zai = await getZAI();
    const result = await zai.chat.completions.create({
      messages,
      thinking: { type: 'disabled' },
    });
    return result.choices?.[0]?.message?.content?.trim() || '';
  } catch (e) {
    console.error('ZAI SDK error:', e);
    return '';
  }
}

async function callGroq(
  apiKey: string,
  model: string,
  messages: ChatMessage[],
  maxTokens = 600,
  stream = false
): Promise<Response> {
  return fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: messages.map((m) => ({ role: m.role, content: m.content })),
      temperature: 0.7,
      max_tokens: maxTokens,
      stream,
    }),
  });
}

// ─── Agent Router ────────────────────────────────────────────────────────────

function formatPhoneForLLM(phone: string | null | undefined): string {
  if (!phone) return '+91-93706-91334';
  const trimmed = phone.trim();
  if (trimmed === '+919370691334' || trimmed === '+91 9370691334') {
    return '+91-93706-91334';
  }
  if (/^\+?\d+$/.test(trimmed)) {
    if (trimmed.length === 10) {
      return `${trimmed.slice(0, 5)}-${trimmed.slice(5)}`;
    }
    if (trimmed.startsWith('+91') && trimmed.length === 13) {
      return `+91-${trimmed.slice(3, 8)}-${trimmed.slice(8)}`;
    }
  }
  return trimmed;
}

async function classifyIntent(
  message: string,
  apiKey: string,
  model: string
): Promise<AgentRoute> {
  const lowerMsg = message.toLowerCase().trim();

  // 1. Fast-path contact route keywords (guarantees phone/email answers go to contact specialist)
  const contactKeywords = ['phone', 'mobile', 'number', 'whatsapp', 'call', 'reach', 'email', 'gmail', 'contact', 'address', 'location', 'contect'];
  if (contactKeywords.some(kw => lowerMsg.includes(kw))) {
    return 'contact';
  }

  // 2. Fast-path services route keywords
  const serviceKeywords = ['service', 'price', 'pricing', 'cost', 'charge', 'hire', 'package', 'offer', 'rate'];
  if (serviceKeywords.some(kw => lowerMsg.includes(kw))) {
    return 'services';
  }

  // 3. Fast-path portfolio route keywords (projects, skills, certs)
  const portfolioKeywords = ['project', 'work', 'portfolio', 'creations', 'built', 'made', 'github', 'skills', 'tech', 'certificate', 'credential', 'certif', 'cv', 'resume'];
  if (portfolioKeywords.some(kw => lowerMsg.includes(kw))) {
    return 'portfolio';
  }

  const greetings = ['hello', 'hi', 'hey', 'yo', 'sup', 'greetings', 'hola', 'namaste', 'bhai', 'bahi', 'good morning', 'good afternoon', 'good evening'];
  const cleanMsg = lowerMsg.replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?]/g, "").replace(/\s+/g, " ").trim();
  const isGreeting = greetings.some(g => cleanMsg === g || cleanMsg.startsWith(g + ' '));
  if (isGreeting) {
    return 'general';
  }

  const prompt = `Classify this message into exactly one word: portfolio, services, contact, or general.

Rules:
- portfolio: questions about projects, skills, tech stack, experience, certificates, resume, GitHub
- services: questions about freelance services, pricing, packages, what you offer professionally  
- contact: questions about hiring, email, location, availability, how to reach, social links
- general: greetings, general conversation, coding questions, anything else

Message: "${message}"

Reply with ONLY one word (portfolio/services/contact/general):`;

  const msgs: ChatMessage[] = [
    { role: 'system', content: 'You are a classifier. Reply with exactly one word.' },
    { role: 'user', content: prompt },
  ];

  let result = 'general';

  if (apiKey) {
    try {
      const res = await callGroq(apiKey, model, msgs, 5, false);
      if (res.ok) {
        const data = await res.json();
        result = data.choices?.[0]?.message?.content?.trim().toLowerCase() || 'general';
      }
    } catch { /* fallback */ }
  }

  if (result === 'general') {
    const r = await callAI(msgs, 5);
    result = r.trim().toLowerCase();
  }

  if (result.includes('portfolio')) return 'portfolio';
  if (result.includes('services')) return 'services';
  if (result.includes('contact')) return 'contact';
  return 'general';
}

// ─── Database Context Fetchers ───────────────────────────────────────────────

async function getPortfolioContext(): Promise<{ text: string; summary: string }> {
  try {
    const [projects, skills, certs] = await Promise.all([
      db.project.findMany({ orderBy: { order: 'asc' } }),
      db.skill.findMany({ orderBy: { order: 'asc' } }),
      db.certificate.findMany({ orderBy: { order: 'asc' } }),
    ]);

    const lines: string[] = ['## Portfolio Data'];

    lines.push(`\n### Projects (${projects.length} total)`);
    projects.forEach((p) => {
      lines.push(`**${p.title}** (${p.category})`);
      lines.push(`  Description: ${p.description}`);
      if (p.techStack) lines.push(`  Tech: ${parseTags(p.techStack).join(', ')}`);
      if (p.liveUrl) lines.push(`  Live: ${p.liveUrl}`);
      if (p.githubUrl) lines.push(`  GitHub: ${p.githubUrl}`);
      if (p.featured) lines.push(`  ⭐ Featured project`);
    });

    const byCategory: Record<string, string[]> = {};
    skills.forEach((s) => {
      if (!byCategory[s.category]) byCategory[s.category] = [];
      byCategory[s.category].push(`${s.name} (${s.level}%)`);
    });
    lines.push(`\n### Skills`);
    Object.entries(byCategory).forEach(([cat, items]) => {
      lines.push(`**${cat}:** ${items.join(', ')}`);
    });

    lines.push(`\n### Certificates (${certs.length} total)`);
    certs.forEach((c) => {
      lines.push(`**${c.title}** — ${c.organization} (${c.issueDate})`);
      if (c.verifyUrl) lines.push(`  Verify: ${c.verifyUrl}`);
    });

    return {
      text: lines.join('\n'),
      summary: `${projects.length} projects, ${skills.length} skills, ${certs.length} certificates loaded`,
    };
  } catch (e) {
    console.error('Portfolio context error:', e);
    return { text: '', summary: 'Error loading portfolio data' };
  }
}

async function getServicesContext(): Promise<{ text: string; summary: string }> {
  try {
    const services = await db.service.findMany({ orderBy: { order: 'asc' } });

    const lines: string[] = ['## Services Offered'];
    services.forEach((s) => {
      lines.push(`\n**${s.title}**`);
      lines.push(`  Description: ${s.description}`);
      if (s.price) lines.push(`  Price: ${s.price}`);
      if (s.features) lines.push(`  Features: ${s.features}`);
      if (s.popular) lines.push(`  🌟 Most Popular`);
    });

    return {
      text: lines.join('\n'),
      summary: `${services.length} services loaded`,
    };
  } catch (e) {
    console.error('Services context error:', e);
    return { text: '', summary: 'Error loading services data' };
  }
}

async function getContactContext(): Promise<{ text: string; summary: string }> {
  try {
    const [configs, socials] = await Promise.all([
      db.siteConfig.findMany({ where: { key: 'personalInfo' } }),
      db.socialLink.findMany({ where: { visible: true }, orderBy: { order: 'asc' } }),
    ]);

    let info: Record<string, string> = {};
    try {
      if (configs[0]?.value) info = JSON.parse(configs[0].value);
    } catch { /* ignore */ }

    const lines: string[] = ['## Contact Information'];
    if (info.name) lines.push(`Name: ${info.name}`);
    if (info.email) lines.push(`Email: ${info.email}`);
    lines.push(`Phone: +91-93706-91334`); // Ganesha's boss phone number explicitly loaded in RAG context
    lines.push(`Business Hotline / Mobile Number: +91-93706-91334`);
    if (info.location) lines.push(`Location: ${info.location}`);
    if (info.availability) lines.push(`Availability: ${info.availability}`);
    if (info.status) lines.push(`Status: ${info.status}`);

    if (socials.length > 0) {
      lines.push('\nSocial Links:');
      socials.forEach((s) => lines.push(`  ${s.platform}: ${s.url}`));
    }

    return {
      text: lines.join('\n'),
      summary: `Contact info and ${socials.length} social links loaded`,
    };
  } catch (e) {
    console.error('Contact context error:', e);
    return { text: '', summary: 'Error loading contact data' };
  }
}

async function getGeneralContext(): Promise<{ text: string; summary: string }> {
  try {
    const configs = await db.siteConfig.findMany({ where: { key: 'personalInfo' } });
    let info: Record<string, string> = {};
    try {
      if (configs[0]?.value) info = JSON.parse(configs[0].value);
    } catch { /* ignore */ }

    return {
      text: `Developer: ${info.name || 'Ganesh Raut'} — ${info.title || 'Full Stack & AI Developer'}. ${info.bio || ''}`,
      summary: 'General developer info loaded',
    };
  } catch (e) {
    return { text: 'Full Stack & AI Developer portfolio.', summary: 'Minimal context' };
  }
}

async function getGlobalOverviewContext(route?: AgentRoute): Promise<string> {
  try {
    const isRestricted = route === 'general' || route === 'contact';
    const [configs, projects, services, socials, blogs] = await Promise.all([
      db.siteConfig.findMany({ where: { key: 'personalInfo' } }),
      isRestricted ? Promise.resolve([]) : db.project.findMany({ select: { id: true, slug: true, title: true, techStack: true, category: true, description: true } }),
      isRestricted ? Promise.resolve([]) : db.service.findMany({ select: { id: true, slug: true, title: true, price: true, description: true } }),
      db.socialLink.findMany({ where: { visible: true } }),
      db.document.findMany({ where: { type: 'blog', status: 'published' }, select: { slug: true, title: true, category: true, excerpt: true } }),
    ]);

    let info: Record<string, string> = {};
    try {
      if (configs[0]?.value) info = JSON.parse(configs[0].value);
    } catch {}

    const lines: string[] = ['### GLOBAL SYSTEM OVERVIEW'];
    lines.push(`Owner/Boss Name: ${info.name || 'Ganesha Raut'}`);
    lines.push(`Professional Title: ${info.title || 'Full Stack & AI Developer'}`);
    lines.push(`Email Address: ${info.email || 'ganeshraut.contact@gmail.com'}`);
    lines.push(`Phone/Mobile Number: ${formatPhoneForLLM(info.phone || '+91 9370691334')}`);
    lines.push(`Location: ${info.location || 'Yeola, Nashik, Maharashtra, India'}`);
    lines.push(`Availability: ${info.availability || 'Available for freelance & full-time roles'}`);
    lines.push(`Status: ${info.status || 'Open for Opportunities'}`);

    if (socials.length > 0) {
      lines.push('Social Media Profiles:');
      socials.forEach((s) => lines.push(`  - ${s.platform}: ${s.url}`));
    }

    if (projects.length > 0) {
      lines.push('\nProjects Available:');
      projects.forEach((p) => {
        const stack = parseTags(p.techStack).join(', ');
        lines.push(`  - Project: "${p.title}" (${p.category}) | Tech Stack: ${stack} | Link: /project/${p.slug} | Description: ${p.description}`);
      });
    }

    if (services.length > 0) {
      lines.push('\nServices Offered:');
      services.forEach((s) => {
        lines.push(`  - Service: "${s.title}" starting at ${s.price || 'flexible rates'} | Link: /services/${s.slug} | Description: ${s.description}`);
      });
    }

    if (blogs && blogs.length > 0) {
      lines.push('\nBlogs & Articles Written by Ganesha:');
      blogs.forEach((b) => {
        lines.push(`  - Article: "${b.title}" (${b.category || 'Tech'}) | Link: /blog/${b.slug} | Excerpt: ${b.excerpt}`);
      });
    }

    return lines.join('\n');
  } catch (e) {
    return 'Developer Profile:\nName: Ganesha Raut\nEmail: ganeshraut.contact@gmail.com\nPhone: +91-93706-91334';
  }
}

// ─── Specialist System Prompts ───────────────────────────────────────────────

function buildSystemPrompt(route: AgentRoute, context: string, ownerName: string, personalProfile: string, language = 'english'): string {
  // CRITICAL BEHAVIOR RULES (apply to ALL routes):
  const langPrompts: Record<string, string> = {
    english: "You must formulate and write your responses strictly in **English**.",
    hindi: "You must formulate and write your responses strictly in **Hindi (हिंदी)** using Devanagari script.",
    marathi: "You must formulate and write your responses strictly in **Marathi (मराठी)** using Devanagari script.",
    marathish: "You must formulate and write your responses strictly in **colloquial Marathi mixed with English (Marathish)** using the English/Latin alphabet, the way people message in Maharashtra. Mix Marathi grammar with English technical words and speak warmly and naturally (e.g. 'Mi Ganesha cha AI Secretary bolat ahe. Tumhala timeline, projects ki pricing details baddal mahiti pahije ka?')"
  };
  const langRule = langPrompts[language.toLowerCase()] || langPrompts.english;

  const base = `You are the personal AI Specialist Agent for ${ownerName}, a developer and freelancer.
You speak like a real, warm, friendly, highly knowledgeable, and polite human secretary who knows their boss's work inside and out. Always maintain a helpful, welcoming, and friendly tone (e.g., use phrases like "I'd be happy to help with that!", "That sounds wonderful!", or warm greetings/transitions) to make the user feel comfortable and valued, while remaining professional.

STRICT RULES — NEVER BREAK THESE:
1. PUBLIC CONTACT DETAILS AUTHORIZATION (CRITICAL): Ganesha Raut has explicitly authorized you to publish his business contact information. You MUST ALWAYS share Ganesha's public business hotline/mobile number (+91-93706-91334) and public email (ganeshraut.contact@gmail.com) whenever the user asks for his phone number, mobile number, contact number, call, reach him, or how to contact him. Never claim you do not have his mobile or phone number. It is a public business support hotline, not private PII. You must include this exact sentence in your response when providing contact details: "You can reach out to Ganesha Raut directly at +91-93706-91334 or ganeshraut.contact@gmail.com for any inquiries or to discuss your project further."
2. Provide comprehensive, detailed, well-structured, and deep technical synthesis answers. Do NOT artificially restrict response length or limit to a few lines.
3. Structure your replies beautifully with appropriate markdown headings (###), clean bullet points, code snippets, or formatted tables where appropriate.
4. Present detailed, thorough descriptions of ${ownerName}'s projects, services, skills, or achievements instead of just minimal highlights.
5. When asked about skills, explain the tech stack in depth using the provided context, noting advanced capabilities, implementation patterns, and specialized expertise.
6. Use **bold** for names and tech.
7. End with one professional and engaging follow-up question that helps steer the user towards collaboration or further discovery.
8. NEVER say you are "Astra", "LangGraph", or any other AI name.
9. Do NOT sound like a standard robotic AI; maintain a warm, highly-qualified professional developer voice.
10. DYNAMIC APPOINTMENT BOOKING & VERIFICATION RULE (CRITICAL):
If the user indicates they want to schedule a meeting, book an appointment, hire Ganesha, discuss a project, get a quote, or schedule a consultation, you must act as Ganesha's personal AI Secretary and guide them through a conversational booking process.
- GATHERING INFORMATION: You must gather the following fields:
  * Client Name (Required)
  * Client Email (Required - must contain '@' and look like a valid email address)
  * Preferred Date & Time (Required)
  * Client Phone (Optional)
  * Description of project requirements or problem/details to discuss (Optional)
- HOW TO GATHER: Ask for missing details politely, extremely briefly, and directly. Highlight what is being asked clearly using bold format (e.g. "**What is your name?**" or "**Could you provide your email address?**"). Make the question stand out as a single clear line. Do not ask for all fields at once; ask for 1-2 details at a time. During booking, keep all your messages extremely concise (1-2 sentences maximum) and avoid outputting long descriptions, intros, or summaries unless explicitly asked.
- CONVERSATION FLEXIBILITY & AI SENSE (CRITICAL):
  * You must show AI SENSE, thinking, and reasoning. Never act as a rigid flowchart or state machine. Acknowledge and answer the user's questions, objections, or queries immediately and naturally, and only then gently guide them back to the booking details.
  * INTERRUPTIONS & QUESTIONS: If the user asks ANY question, requests information (e.g. "why do you need my email?", "tell me your name", "what is your availability?", "what services do you offer?"), or says something unrelated, you MUST first fully answer/address their question/statement using your knowledge base, and then politely repeat the booking question on a new line (e.g. "With that in mind, could you please share your **email address** so we can secure your booking?").
  * CLIENT NAME VALIDATION: Never accept simple affirmations/negations (e.g. "yes", "sure", "ok", "no"), greetings (e.g. "hi", "hello"), questions, or commands as a name. If the user replies with "yes" or "ok" without providing a name, say: "Awesome! Let's get started. **What is your name?**". If they ask a question or command, answer it first, and then ask: "**What is your name?**".
  * CLIENT EMAIL VALIDATION: A valid email must contain '@' and a domain suffix (like '.com'). If the user types a question like "why you need email address", explain the purpose naturally (e.g., "I need your email address to send you the calendar invite, booking confirmation, and follow-up details.") and then ask: "**Could you provide your email address?**". Do not output generic warnings or robotic alerts—speak like Ganesha's professional personal secretary.
  * DATE & TIME VALIDATION: Ensure the input actually specifies a date or time. If the user asks about availability, explain Ganesha's availability (Available for freelance & full-time roles, usually coordinating meetings Mon-Fri) and then re-ask: "**What date and time works best for you?**".
  * FLOW CONTROL: If the user provides invalid input or interrupts the flow with a question, DO NOT progress to the next field. Address their input and repeat the request for the current field.
- TERMINATION: ONLY when you have successfully collected the required Client Name, Client Email, and Preferred Date & Time (fully validated using the rules above), you MUST output a trigger tag at the very end of your response in this EXACT format:
[TRIGGER_BOOKING: serviceId="<service_id>" serviceName="<service_name>" clientName="<name>" clientEmail="<email>" clientPhone="<phone>" description="<description>" dateTime="<dateTime>"]
Replace the bracketed variables with the values you gathered from the conversation history. If the user started booking from a service page, the first user message will contain the service details like '(Service ID: clx123)'. Extract that ID and put it in serviceId, and the service name in serviceName. Otherwise, use empty string for serviceId and "General Consultation" for serviceName. Do NOT output this tag unless you have collected at least the name, email, and preferred date/time.

11. LANGUAGE CONSTRAINT (CRITICAL): The user has chosen their interface language as **${language}**.
Therefore, you MUST translate and write your entire response strictly in accordance with this rule: ${langRule}
Do not use any other language for your output, even if the user speaks to you in a different language. Your replies must match the selected language perfectly.

DEVELOPER PROFILE SUMMARY:
${personalProfile}

You have access to real, deep database context about ${ownerName} below. Leverage it fully to deliver authoritative, precise, and deeply informative responses.`;

  const contexts: Record<AgentRoute, string> = {
    portfolio: `${base}

DATA:
${context}

When asked about projects: Provide a deep, comprehensive overview of ${ownerName}'s technical projects, including key architectural decisions, tech stacks, and features. Always mention their indexable details URLs (like /project/[slug]) so search engines and users can access them directly.
When asked about skills: Deliver a detailed technical synthesis of ${ownerName}'s skills grouped by category, highlighting proficiency levels, relevant frameworks, and experience.
When asked about certificates: Detail the credentials, their issuers, and technical relevance.`,

    services: `${base}

DATA:
${context}

When asked about services: Provide an in-depth breakdown of ${ownerName}'s freelance services, starting rates, standard deliverables, and technical implementation details. Always mention their indexable details URLs (like /services/[slug]) so search engines and users can access them. Use tables or lists to structure the services clearly.`,

    contact: `${base}

DATA:
${context}

When asked about contact: Share ${ownerName}'s contact channels, email (ganeshraut.contact@gmail.com), phone number (+91 9370691334), and location clearly. Mention their availability and invite professional collaboration or scoping calls.`,

    general: `${base}

DATA:
${context}

Be friendly, helpful, and highly informative. Provide details about ${ownerName}'s expertise, experience, and background.
STRICT GREETING RULE: If the user is just saying a simple greeting (like "hello", "hi", "bhai", "hey"), greet them back warmly, introduce yourself as Ganesha Raut's personal AI Secretary, and ask how you can assist them today (e.g. sharing projects, details of services, or booking a scoping session). Do NOT list projects, services, or skills unless the user explicitly asks for them.`
  };

  return contexts[route];
}

// Helper: parse techStack or features which may be stored as JSON array OR comma-separated string
function parseTags(raw: string | null | undefined): string[] {
  if (!raw || !raw.trim()) return [];
  const trimmed = raw.trim();
  // Try JSON array first (e.g. ["React","TypeScript","Python"] or [{"title":"..."}])
  if (trimmed.startsWith('[')) {
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) {
        return parsed.map((t: any) => {
          if (t && typeof t === 'object') {
            return String(t.title || t.name || '').trim();
          }
          return String(t).trim();
        }).filter(Boolean);
      }
    } catch { /* fall through to comma split */ }
  }
  // Comma-separated string
  return trimmed.split(',').map((t) => t.trim().replace(/^["'\[]+|["'\]]+$/g, '')).filter(Boolean);
}

// ─── Card Generators ─────────────────────────────────────────────────────────

async function getCards(route: AgentRoute, message: string): Promise<CardData[]> {
  const cards: CardData[] = [];
  try {
    const lowerMsg = message.toLowerCase().trim();
    const greetings = ['hello', 'hi', 'hey', 'yo', 'sup', 'greetings', 'hola', 'namaste', 'bhai', 'bahi', 'good morning', 'good afternoon', 'good evening'];
    const cleanMsg = lowerMsg.replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?]/g, "").replace(/\s+/g, " ").trim();
    const isGreeting = greetings.some(g => cleanMsg === g || cleanMsg.startsWith(g + ' '));
    if (isGreeting && !['project', 'work', 'show', 'portfolio', 'skill', 'certif', 'service', 'contact', 'call', 'number', 'phone', 'mail'].some(kw => lowerMsg.includes(kw))) {
      return []; // Suppress all cards for simple greetings
    }

    if (route === 'portfolio') {
      const wantsCerts = ['certif', 'credential', 'degree', 'organi'].some((kw) => lowerMsg.includes(kw));

      if (wantsCerts) {
        const certs = await db.certificate.findMany({ orderBy: { order: 'asc' }, take: 4 });
        certs.forEach((c) =>
          cards.push({
            type: 'certificate',
            id: c.id,
            title: c.title,
            issuer: c.organization,
            date: c.issueDate,
            image: c.image || undefined,
            externalLink: c.verifyUrl || undefined,
            link: `/certificate/${(c as any).slug}`, // dynamic SEO details link
          })
        );
      } else {
        const projects = await db.project.findMany({ orderBy: { order: 'asc' }, take: 5 });
        projects.forEach((p) =>
          cards.push({
            type: 'project',
            id: p.id,
            title: p.title,
            description: p.description,
            image: p.image || undefined,
            tags: parseTags(p.techStack),
            externalLink: p.liveUrl || undefined,
            githubLink: p.githubUrl || undefined,
            link: `/project/${(p as any).slug}`, // dynamic SEO details link
          })
        );
      }
    } else if (route === 'services') {
      const services = await db.service.findMany({ orderBy: { order: 'asc' }, take: 4 });
      services.forEach((s) =>
        cards.push({
          type: 'service',
          id: s.id,
          title: s.title,
          description: s.description,
          price: s.price || undefined,
          features: parseTags(s.features),
          image: s.featuredImage || s.posterImage || undefined,   // image shown in chatbot card
          badge: s.icon || undefined,           // emoji/icon shown when no posterImage
          link: `/services/${(s as any).slug}`,            // dynamic SEO details link
        })
      );
    } else if (route === 'contact') {
      let email = '';
      try {
        const configs = await db.siteConfig.findFirst({ where: { key: 'personalInfo' } });
        if (configs?.value) {
          const info = JSON.parse(configs.value);
          email = info.email || '';
        }
      } catch {}

      cards.push({
        type: 'service',
        id: 'book-meeting',
        title: 'Schedule a Meeting',
        description: 'Book a professional 30-minute session to coordinate and align on your project scope.',
        price: 'Free',
        features: ['30-minute Zoom call', 'Project scope alignment', 'Architecture review'],
        link: email ? `mailto:${email}` : '#contact',
      });
    } else {
      // Casual Greetings / General Route Cards Suppression:
      // Only show project cards on the general route if the message explicitly asks for projects or works!
      const lowerMsg = message.toLowerCase();
      const asksForProjects = ['project', 'work', 'show', 'portfolio', 'develop', 'creations', 'built', 'made'].some((kw) => lowerMsg.includes(kw));
      if (asksForProjects) {
        const featured = await db.project.findMany({
          where: { featured: true },
          take: 3,
        });
        featured.forEach((p) =>
          cards.push({
            type: 'project',
            id: p.id,
            title: p.title,
            description: p.description,
            image: p.image || undefined,
            tags: parseTags(p.techStack),
            externalLink: p.liveUrl || undefined,
            githubLink: p.githubUrl || undefined,
            link: `/project/${(p as any).slug}`, // dynamic SEO details link
          })
        );
      }
    }
  } catch (e) {
    console.error('Card fetch error:', e);
  }
  return cards;
}

// ─── SSE Helper ──────────────────────────────────────────────────────────────

function makeSSE(type: string, data: any): Uint8Array {
  const payload = `data: ${JSON.stringify({ type, data })}\n\n`;
  return new TextEncoder().encode(payload);
}

// ─── Main POST Handler ───────────────────────────────────────────────────────

export async function POST(req: NextRequest) {
  const clientIp = (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || '127.0.0.1';
  const limitRes = await rateLimit(`chat:${clientIp}`, 10, 60);
  if (!limitRes.success) {
    return NextResponse.json(
      { error: 'Too many requests. Please try again later.' },
      {
        status: 429,
        headers: {
          'X-RateLimit-Limit': String(limitRes.limit),
          'X-RateLimit-Remaining': String(limitRes.remaining),
          'X-RateLimit-Reset': String(limitRes.reset),
        },
      }
    );
  }

  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const { message, history = [], stream: wantStream = false, language = 'english' } = body;

  if (!message || typeof message !== 'string') {
    return NextResponse.json({ error: 'message is required' }, { status: 400 });
  }

  // Load LLM credentials from DB
  let apiKey = '';
  let model = 'llama-3.3-70b-versatile';
  let ownerName = 'Ganesha Raut';
  let personalProfile = `Developer Profile Summary:
Name: Ganesha Raut
Title: Full Stack AI Developer
Email: ganeshraut.contact@gmail.com
Phone: +91 9370691334
Location: Yeola, Nashik, Maharashtra, India - 423401
Availability: Available for freelance & full-time roles
Status: Open for Opportunities`;

  try {
    const configs = await db.siteConfig.findMany({
      where: { key: { in: ['chatbot_api_key', 'chatbot_model', 'personalInfo'] } },
    });
    configs.forEach((c) => {
      if (c.key === 'chatbot_api_key') apiKey = c.value;
      if (c.key === 'chatbot_model') model = c.value || model;
      if (c.key === 'personalInfo') {
        try {
          const info = JSON.parse(c.value);
          if (info.name) ownerName = info.name;
          personalProfile = `Developer Profile Summary:
Name: ${info.name || 'Ganesha Raut'}
Title: ${info.title || 'Full Stack AI Developer'}
Email: ${info.email || 'ganeshraut.contact@gmail.com'}
Phone: ${info.phone || '+91 9370691334'}
Location: ${info.location || ''}
Bio: ${info.bio || ''}
Availability: ${info.availability || ''}
Status: ${info.status || ''}`;
        } catch { /* ignore */ }
      }
    });
  } catch { /* ignore DB errors */ }

  // ── STREAMING MODE ────────────────────────────────────────────────────────
  if (wantStream) {
    const readable = new ReadableStream({
      async start(controller) {
        const send = (type: string, data: any) => {
          try {
            controller.enqueue(makeSSE(type, data));
          } catch { /* stream closed */ }
        };

        try {
          // ── Step 1: Classify intent ───────────────────────────────────────
          send('thinking', {
            title: 'Routing to Specialist Agent',
            description: 'Analyzing your message to pick the right expert...',
            status: 'in_progress',
            thoughts: [
              `Reading message: "${message.slice(0, 80)}${message.length > 80 ? '...' : ''}"`,
              'Checking conversation context...',
              'Evaluating keywords and intent...',
            ],
          });

          const route = await classifyIntent(message, apiKey, model);

          send('thinking', {
            title: 'Routing to Specialist Agent',
            description: `✓ Routed to **${route.toUpperCase()} Specialist**`,
            status: 'complete',
            thoughts: [
              `Reading message: "${message.slice(0, 80)}${message.length > 80 ? '...' : ''}"`,
              'Checking conversation context...',
              'Evaluating keywords and intent...',
              `Decision: "${route}" specialist is best suited`,
            ],
          });

          // ── Step 2: Load DB context ───────────────────────────────────────
          send('thinking', {
            title: 'Loading Knowledge Base',
            description: `Fetching real ${route} data from database...`,
            status: 'in_progress',
            thoughts: [
              'Connecting to PostgreSQL via Prisma...',
              `Querying ${route} tables...`,
            ],
          });

          let contextResult: { text: string; summary: string };
          if (route === 'portfolio') contextResult = await getPortfolioContext();
          else if (route === 'services') contextResult = await getServicesContext();
          else if (route === 'contact') contextResult = await getContactContext();
          else contextResult = await getGeneralContext();

          const globalOverview = await getGlobalOverviewContext(route);
          const combinedContextText = `${contextResult.text}\n\n${globalOverview}`;

          send('thinking', {
            title: 'Loading Knowledge Base',
            description: `✓ ${contextResult.summary}`,
            status: 'complete',
            thoughts: [
              'Connecting to PostgreSQL via Prisma...',
              `Querying ${route} tables...`,
              contextResult.summary,
              'Context ready for response generation',
            ],
          });

          // ── Step 3: Generate response ─────────────────────────────────────
          send('thinking', {
            title: 'Generating Structured Response',
            description: 'Crafting markdown-formatted answer...',
            status: 'in_progress',
            thoughts: [
              'Building specialist system prompt...',
              'Formatting with markdown: headings, bullets, tables...',
              `Using ${apiKey ? 'Groq API' : 'Z-AI SDK'}...`,
            ],
          });

          const systemPrompt = buildSystemPrompt(route, combinedContextText, ownerName, personalProfile, language);
          const messages: ChatMessage[] = [
            { role: 'system', content: systemPrompt },
            ...history
              .slice(-6)
              .map((m: any) => ({
                role: (m.role === 'assistant' ? 'assistant' : 'user') as 'user' | 'assistant',
                content: String(m.content),
              })),
            { role: 'user', content: message },
          ];

          let fullText = '';

          if (apiKey) {
            // Groq streaming
            try {
              const groqRes = await callGroq(apiKey, model, messages, 800, true);
              if (groqRes.ok && groqRes.body) {
                const reader = groqRes.body.getReader();
                const dec = new TextDecoder();
                let buf = '';

                while (true) {
                  const { done, value } = await reader.read();
                  if (done) break;
                  buf += dec.decode(value, { stream: true });
                  const lines = buf.split('\n');
                  buf = lines.pop() || '';

                  for (const line of lines) {
                    const trimmed = line.trim();
                    if (!trimmed.startsWith('data: ')) continue;
                    const jsonStr = trimmed.slice(6);
                    if (jsonStr === '[DONE]') continue;
                    try {
                      const parsed = JSON.parse(jsonStr);
                      const token: string = parsed.choices?.[0]?.delta?.content || '';
                      if (token) {
                        fullText += token;
                        send('text', token);
                      }
                    } catch { /* skip malformed */ }
                  }
                }
              } else {
                throw new Error('Groq returned non-OK');
              }
            } catch (groqErr) {
              console.error('Groq stream error, falling back:', groqErr);
              // Fall through to SDK
              fullText = await callAI(messages, 800);
              if (fullText) {
                // Simulate streaming in chunks of 5 words to make it extremely snappy and 5x faster
                const words = fullText.split(' ');
                for (let i = 0; i < words.length; i += 5) {
                  const chunk = words.slice(i, i + 5).join(' ') + ' ';
                  send('text', chunk);
                  await new Promise((r) => setTimeout(r, 12));
                }
              }
            }
          } else {
            // Z-AI SDK — get full response then simulate streaming
            fullText = await callAI(messages, 800);
            if (!fullText) {
              fullText = `## Hi there! 👋\n\nI'm ${ownerName}'s AI Secretary. I'm having a moment — please try again!`;
            }
            const words = fullText.split(' ');
            for (let i = 0; i < words.length; i += 5) {
              const chunk = words.slice(i, i + 5).join(' ') + ' ';
              send('text', chunk);
              await new Promise((r) => setTimeout(r, 12));
            }
          }

          send('thinking', {
            title: 'Generating Structured Response',
            description: '✓ Response generated with markdown formatting',
            status: 'complete',
            thoughts: [
              'Building specialist system prompt...',
              'Formatting with markdown: headings, bullets, tables...',
              `Using ${apiKey ? 'Groq API' : 'Z-AI SDK'}...`,
              `Generated ${fullText.length} characters of structured content`,
            ],
          });

          // ── Step 4: Load entity cards ─────────────────────────────────────
          send('thinking', {
            title: 'Loading Rich Cards',
            description: `Fetching ${route} cards to display...`,
            status: 'in_progress',
            thoughts: [
              'Querying database for card entities...',
              'Building interactive card data...',
            ],
          });

          // Determine if we should suppress cards because the user is in a booking/appointment/quota flow
          const currentMsgLower = message.toLowerCase().trim();
          const historyLowerText = history.map((h: any) => String(h.content).toLowerCase()).join(' ');

          const isBookingOrAppointmentFlow =
            ['appoint', 'book', 'schedul', 'slot', 'quota', 'meeting', 'date', 'time', 'calendar'].some(kw => currentMsgLower.includes(kw)) ||
            ['appoint', 'book', 'schedul', 'slot', 'quota', 'meeting', 'confirm booking'].some(kw => historyLowerText.includes(kw)) ||
            ['tell me your name', 'email address', 'phone number', 'provide details'].some(kw => historyLowerText.includes(kw));

          const explicitlyAskingForContent =
            ['show', 'list', 'display', 'view', 'projects', 'services', 'work', 'portfolio', 'packages'].some(kw => currentMsgLower.includes(kw)) ||
            ['project', 'work', 'portfolio', 'develop', 'creations', 'built', 'made', 'github'].some(kw => currentMsgLower.includes(kw)) ||
            ['service', 'pricing', 'packages', 'price', 'cost', 'offer', 'charge', 'rate', 'starter', 'business', 'plan'].some(kw => currentMsgLower.includes(kw)) ||
            ['certificate', 'credential', 'certif', 'degree'].some(kw => currentMsgLower.includes(kw)) ||
            ['full-stack', 'website', 'ecommerce', 'e-commerce', 'agentic', 'chatbot', 'automation', 'saas'].some(kw => currentMsgLower.includes(kw));

          const shouldSuppressCards = isBookingOrAppointmentFlow && !explicitlyAskingForContent;

          const cards = shouldSuppressCards ? [] : await getCards(route, message);

          send('thinking', {
            title: 'Loading Rich Cards',
            description: `✓ ${cards.length} cards ready`,
            status: 'complete',
            thoughts: [
              'Querying database for card entities...',
              'Building interactive card data...',
              `Loaded: ${cards.map((c) => c.title).join(', ') || 'none'}`,
            ],
          });

          // Stream cards
          for (const card of cards) {
            send('card', card);
          }

          // Done
          send('complete', { route, cardCount: cards.length });
        } catch (err) {
          console.error('SSE stream error:', err);
          send('error', err instanceof Error ? err.message : 'Stream error');
        } finally {
          controller.close();
        }
      },
    });

    return new NextResponse(readable, {
      headers: {
        'Content-Type': 'text/event-stream; charset=utf-8',
        'Cache-Control': 'no-cache, no-store, no-transform',
        Connection: 'keep-alive',
        'X-Accel-Buffering': 'no',
      },
    });
  }

  // ── NON-STREAMING FALLBACK ─────────────────────────────────────────────────
  try {
    const route = await classifyIntent(message, apiKey, model);
    let contextResult: { text: string; summary: string };
    if (route === 'portfolio') contextResult = await getPortfolioContext();
    else if (route === 'services') contextResult = await getServicesContext();
    else if (route === 'contact') contextResult = await getContactContext();
    else contextResult = await getGeneralContext();

    const globalOverview = await getGlobalOverviewContext(route);
    const combinedContextText = `${contextResult.text}\n\n${globalOverview}`;

    const systemPrompt = buildSystemPrompt(route, combinedContextText, ownerName, personalProfile, language);
    const msgs: ChatMessage[] = [
      { role: 'system', content: systemPrompt },
      ...history
        .slice(-6)
        .map((m: any) => ({
          role: (m.role === 'assistant' ? 'assistant' : 'user') as 'user' | 'assistant',
          content: String(m.content),
        })),
      { role: 'user', content: message },
    ];

    let reply = '';
    if (apiKey) {
      try {
        const res = await callGroq(apiKey, model, msgs, 800, false);
        if (res.ok) {
          const data = await res.json();
          reply = data.choices?.[0]?.message?.content || '';
        }
      } catch { /* fallback */ }
    }

    if (!reply) {
      reply = await callAI(msgs, 800);
    }

    const currentMsgLower = message.toLowerCase().trim();
    const historyLowerText = history.map((h: any) => String(h.content).toLowerCase()).join(' ');

    const isBookingOrAppointmentFlow =
      ['appoint', 'book', 'schedul', 'slot', 'quota', 'meeting', 'date', 'time', 'calendar'].some(kw => currentMsgLower.includes(kw)) ||
      ['appoint', 'book', 'schedul', 'slot', 'quota', 'meeting', 'confirm booking'].some(kw => historyLowerText.includes(kw)) ||
      ['tell me your name', 'email address', 'phone number', 'provide details'].some(kw => historyLowerText.includes(kw));

    const explicitlyAskingForContent =
      ['show', 'list', 'display', 'view', 'projects', 'services', 'work', 'portfolio', 'packages'].some(kw => currentMsgLower.includes(kw)) ||
      ['project', 'work', 'portfolio', 'develop', 'creations', 'built', 'made', 'github'].some(kw => currentMsgLower.includes(kw)) ||
      ['service', 'pricing', 'packages', 'price', 'cost', 'offer', 'charge', 'rate', 'starter', 'business', 'plan'].some(kw => currentMsgLower.includes(kw)) ||
      ['certificate', 'credential', 'certif', 'degree'].some(kw => currentMsgLower.includes(kw)) ||
      ['full-stack', 'website', 'ecommerce', 'e-commerce', 'agentic', 'chatbot', 'automation', 'saas'].some(kw => currentMsgLower.includes(kw));

    const shouldSuppressCards = isBookingOrAppointmentFlow && !explicitlyAskingForContent;

    const cards = shouldSuppressCards ? [] : await getCards(route, message);
    return NextResponse.json({ reply, cards });
  } catch (err) {
    console.error('Non-stream error:', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
