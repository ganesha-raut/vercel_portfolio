import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getAuthenticatedAdmin, unauthorizedResponse } from '@/lib/admin-auth';
import { revalidateSection } from '@/lib/cache-utils';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

function slugify(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w\-]+/g, '')
    .replace(/\-\-+/g, '-')
    .replace(/^-+/, '')
    .replace(/-+$/, '');
}

let _zai: any = null;
async function getZAI() {
  if (!_zai) {
    const ZAI = (await import('z-ai-web-dev-sdk')).default;
    _zai = await ZAI.create();
  }
  return _zai;
}

async function callAI(messages: any[]): Promise<string> {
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
  messages: any[]
): Promise<Response> {
  return fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages,
      temperature: 0.1,
      max_tokens: 3000,
      response_format: { type: "json_object" }
    }),
  });
}

function cleanJsonResponse(text: string): string {
  let cleaned = text.trim();
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```[a-zA-Z]*\n/, '');
    cleaned = cleaned.replace(/\n```$/, '');
  }
  return cleaned.trim();
}

export async function POST(request: NextRequest) {
  try {
    const admin = await getAuthenticatedAdmin(request);
    if (!admin) return unauthorizedResponse();

    const { rawText } = await request.json();
    if (!rawText || !rawText.trim()) {
      return NextResponse.json({ error: 'rawText is required' }, { status: 400 });
    }

    let apiKey = '';
    let model = 'llama-3.3-70b-versatile';
    try {
      const configs = await db.siteConfig.findMany({
        where: { key: { in: ['chatbot_api_key', 'chatbot_model'] } },
      });
      configs.forEach((c) => {
        if (c.key === 'chatbot_api_key') apiKey = c.value;
        if (c.key === 'chatbot_model') model = c.value || model;
      });
    } catch (e) {
      console.error('DB fetch configs error:', e);
    }

    const systemPrompt = `You are an expert data parsing AI agent.
Your task is to parse a raw text description of a portfolio service and convert it into a strictly valid JSON object matching the database schema.

CRITICAL ICON DIRECTIVE:
You must select and populate a highly relevant and visually attractive emoji or Lucide icon name (e.g. 🚀, 💻, 🧠, 🤖, 🔒, 🎨, 📈, ⚡) for every icon field in the entire document. Do not leave any icon blank or set a generic default. This includes:
- The main service "icon"
- The "icon" field of each item in "features"
- The "icon" field of each item in "benefits"
- The "icon" field of each item in "process"
- The "icon" field of each item in "techStack"

Here is the JSON structure you MUST return (all fields are optional, fill what is provided in the text or make reasonable inferences. Do not include extra fields not in this schema):
{
  "title": "string (Required. The name of the service, e.g. High-Performance Full-Stack Websites)",
  "slug": "string (Optional. If not provided, infer from title, e.g. full-stack-websites)",
  "shortDescription": "string (1-2 sentences summarizing the service)",
  "longDescription": "string (detailed explanation)",
  "category": "string (e.g., Website Development, AI Automation, AI Chatbot)",
  "icon": "string (Emoji or Lucide icon name, e.g., 🚀, 🤖, 🛍️)",
  "featuredImage": "string (Image URL, or leave blank if not provided)",
  "badge": "string (e.g., Most Popular, AI Powered, or leave blank)",
  "isPopular": boolean (true/false, default: false),
  "startingPrice": "string (e.g., ₹14,999)",
  "currency": "string (default: 'INR')",
  "deliveryTime": "string (e.g., 5-7 Days)",
  "status": "string (default: 'published' or 'draft')",
  "pricingPlans": [
    {
      "name": "string (e.g. Starter Plan)",
      "price": "string (e.g. ₹14,999)",
      "description": "string (e.g. Delivery: 5-7 Days)",
      "features": [
        { "text": "string", "included": true }
      ],
      "buttonText": "string",
      "popular": boolean
    }
  ],
  "features": [
    { "icon": "string", "title": "string", "description": "string" }
  ],
  "benefits": [
    { "icon": "string", "title": "string", "description": "string" }
  ],
  "process": [
    { "icon": "string (e.g. 1, 2, 3)", "title": "string", "description": "string" }
  ],
  "techStack": [
    { "name": "string", "icon": "string", "category": "string" }
  ],
  "faqs": [
    { "question": "string", "answer": "string" }
  ],
  "ctaData": {
    "heading": "string",
    "description": "string",
    "primaryButton": { "text": "string", "url": "string", "enabled": true }
  },
  "seoTitle": "string",
  "seoDescription": "string",
  "seoKeywords": "string"
}

Do not output any introductory or concluding text, only the raw JSON block.
If the raw text defines multiple pricing plans, add them to the pricingPlans array. Ensure all JSON format syntax is absolutely correct.`;

    const messages = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: `Here is the raw text service details to parse:\n\n${rawText}` }
    ];

    let aiOutput = '';
    if (apiKey) {
      try {
        const response = await callGroq(apiKey, model, messages);
        if (response.ok) {
          const resJson = await response.json();
          aiOutput = resJson.choices?.[0]?.message?.content?.trim() || '';
        } else {
          console.warn('Groq fetch failed, calling fallback ZAI SDK...');
          aiOutput = await callAI(messages);
        }
      } catch (err) {
        console.error('Groq call error, trying fallback:', err);
        aiOutput = await callAI(messages);
      }
    } else {
      aiOutput = await callAI(messages);
    }

    if (!aiOutput) {
      return NextResponse.json({ error: 'AI failed to generate a response. Please check your AI/Chatbot settings or API key.' }, { status: 500 });
    }

    const cleanedJsonText = cleanJsonResponse(aiOutput);
    let parsedData: any;
    try {
      parsedData = JSON.parse(cleanedJsonText);
    } catch (parseErr) {
      console.error('Failed to parse JSON output from AI:', cleanedJsonText, parseErr);
      return NextResponse.json({ error: 'AI output was not valid JSON. Please try again.', rawOutput: aiOutput }, { status: 500 });
    }

    const { title } = parsedData;
    if (!title) {
      return NextResponse.json({ error: 'AI failed to extract the service title from the text.' }, { status: 400 });
    }

    const finalSlug = slugify(parsedData.slug || title);
    if (!finalSlug) {
      return NextResponse.json({ error: 'Could not generate a valid slug.' }, { status: 400 });
    }

    const serializeField = (fieldVal: any, defaultVal: string = '[]') => {
      if (!fieldVal) return defaultVal;
      return typeof fieldVal === 'string' ? fieldVal : JSON.stringify(fieldVal);
    };

    const serviceData = {
      title,
      slug: finalSlug,
      shortDescription: parsedData.shortDescription || '',
      longDescription: parsedData.longDescription || '',
      description: parsedData.shortDescription || '',
      category: parsedData.category || '',
      icon: parsedData.icon || '🚀',
      featuredImage: parsedData.featuredImage || '',
      posterImage: parsedData.featuredImage || '',
      galleryImages: serializeField(parsedData.galleryImages, '[]'),
      video: parsedData.video || '',
      badge: parsedData.badge || '',
      isPopular: parsedData.isPopular ?? false,
      popular: parsedData.isPopular ?? false,
      status: parsedData.status || 'published',
      startingPrice: parsedData.startingPrice || '',
      price: parsedData.startingPrice || '',
      currency: parsedData.currency || 'INR',
      deliveryTime: parsedData.deliveryTime || '',
      heroData: serializeField(parsedData.heroData || {
        title: parsedData.title,
        subtitle: parsedData.shortDescription,
        description: parsedData.longDescription,
        badge: parsedData.badge,
      }, '{}'),
      features: serializeField(parsedData.features, '[]'),
      benefits: serializeField(parsedData.benefits, '[]'),
      process: serializeField(parsedData.process, '[]'),
      pricingPlans: serializeField(parsedData.pricingPlans, '[]'),
      techStack: serializeField(parsedData.techStack, '[]'),
      relatedProjects: serializeField(parsedData.relatedProjects, '[]'),
      serviceTestimonials: serializeField(parsedData.serviceTestimonials, '[]'),
      faqs: serializeField(parsedData.faqs, '[]'),
      ctaData: serializeField(parsedData.ctaData || {
        heading: 'Ready to Get Started?',
        description: parsedData.shortDescription,
        primaryButton: { text: 'Start a Project', url: '/contact', enabled: true }
      }, '{}'),
      seoTitle: parsedData.seoTitle || `${title} | Ganesha Raut`,
      seoDescription: parsedData.seoDescription || parsedData.shortDescription || '',
      seoKeywords: parsedData.seoKeywords || '',
      seoCanonical: parsedData.seoCanonical || '',
      seoOgImage: parsedData.seoOgImage || '',
      seoTwitterCard: parsedData.seoTwitterCard || 'summary_large_image',
      seoRobots: parsedData.seoRobots || 'index,follow',
      seoJsonLd: serializeField(parsedData.seoJsonLd, '{}'),
      publishedAt: parsedData.status === 'published' ? new Date() : null,
    };

    const service = await db.service.upsert({
      where: { slug: finalSlug },
      update: serviceData,
      create: serviceData,
    });

    revalidateSection('SERVICES');

    return NextResponse.json({
      success: true,
      message: `Successfully loaded service "${service.title}" (${service.slug})`,
      service,
    });
  } catch (error: any) {
    console.error('AI Loading service error:', error);
    return NextResponse.json({ error: error.message || 'Failed to process AI service load' }, { status: 500 });
  }
}
