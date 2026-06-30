import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getAuthenticatedAdmin, unauthorizedResponse } from '@/lib/admin-auth';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

// Helper to call Groq API
async function callGroq(apiKey: string, model: string, messages: any[]) {
  return fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: model || 'llama-3.3-70b-versatile',
      messages,
      temperature: 0.3,
    }),
  });
}

// Fallback using z-ai-web-dev-sdk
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
    const prompt = messages.map(m => `${m.role}: ${m.content}`).join('\n');
    const res = await zai.generateText({
      prompt,
      systemInstruction: 'You are an expert content editor and copywriter helper.',
    });
    return res.text || '';
  } catch (err) {
    console.error('ZAI SDK generateText error:', err);
    return '';
  }
}

function cleanResponse(text: string): string {
  // Strip markdown code blocks if the AI returned it wrapped (e.g. ```json ... ```)
  let cleaned = text.trim();
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```[a-zA-Z]*\n/, '').replace(/\n```$/, '');
  }
  return cleaned.trim();
}

// POST /api/admin/cms/ai-helper
export async function POST(request: NextRequest) {
  try {
    const admin = await getAuthenticatedAdmin(request);
    if (!admin) return unauthorizedResponse();

    const body = await request.json();
    const { action, content, contextPrompt } = body;

    if (!action || !content) {
      return NextResponse.json({ error: 'Action and content are required' }, { status: 400 });
    }

    // Construct prompts based on action
    let systemInstruction = 'You are an expert AI content editor, SEO specialist, and copywriter.';
    let userPrompt = '';

    switch (action) {
      case 'improve':
        userPrompt = `Improve the vocabulary, structural flow, and layout formatting of the following markdown content. Retain all original details, meaning, and markdown elements, but make it sound more professional, clear, and engaging:\n\n${content}`;
        break;
      case 'grammar':
        userPrompt = `Proofread and fix any grammatical mistakes, typos, spelling errors, and formatting discrepancies in the following text. Do not rewrite the style; focus strictly on technical correctness:\n\n${content}`;
        break;
      case 'seo-optimize':
        systemInstruction = 'You are an SEO expert. Respond ONLY with a valid JSON object containing fields "seoTitle" (max 60 characters) and "seoDescription" (max 160 characters). Do not include markdown code block syntax around the JSON.';
        userPrompt = `Generate optimized SEO Title and SEO Meta Description for a web page based on this content:\n\n${content}`;
        break;
      case 'faq':
        userPrompt = `Based on the following content, write a helpful FAQ (Frequently Asked Questions) section in Markdown. Use H3 tags for questions and normal paragraphs for answers:\n\n${content}`;
        break;
      case 'schema':
        systemInstruction = 'You are a schema markup expert. Respond ONLY with a valid raw JSON-LD schema markup object (e.g., Article, WebPage) representing this content. Do not wrap the output in markdown code blocks.';
        userPrompt = `Generate a JSON-LD structured data schema for this page content:\n\n${content}`;
        break;
      case 'blog-writer':
        userPrompt = `You are a blog writer. Based on the outline/prompt: "${contextPrompt || 'Write an engaging section'}", generate a detailed, high-quality, professional blog section in Markdown format to expand on or replace this paragraph:\n\n${content}`;
        break;
      case 'internal-links':
        userPrompt = `Suggest 3 relevant internal links or sections to reference inside this portfolio project/blog to improve user navigation. List them as Markdown H4 sections with brief descriptions:\n\n${content}`;
        break;
      default:
        return NextResponse.json({ error: 'Invalid action specified' }, { status: 400 });
    }

    // Load Chatbot configs
    const configs = await db.siteConfig.findMany({
      where: { key: { in: ['chatbot_provider', 'chatbot_api_key', 'chatbot_model'] } }
    });
    
    const configMap = new Map(configs.map(c => [c.key, c.value]));
    const apiKey = configMap.get('chatbot_api_key') || '';
    const model = configMap.get('chatbot_model') || 'llama-3.3-70b-versatile';

    const messages = [
      { role: 'system', content: systemInstruction },
      { role: 'user', content: userPrompt }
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
      return NextResponse.json({ error: 'AI failed to generate a response. Please check your AI API key settings.' }, { status: 500 });
    }

    const cleanedOutput = cleanResponse(aiOutput);
    return NextResponse.json({ output: cleanedOutput });
  } catch (error) {
    console.error('Failed AI helper operation:', error);
    return NextResponse.json({ error: 'AI processing failed' }, { status: 500 });
  }
}
