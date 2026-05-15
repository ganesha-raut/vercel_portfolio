import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { groqChat } from '@/lib/groq-chat';

async function getPortfolioContext(): Promise<string> {
  try {
    const [projects, skills, services, siteConfig] = await Promise.all([
      db.project.findMany({ orderBy: { order: 'asc' } }),
      db.skill.findMany({ orderBy: { order: 'asc' } }),
      db.service.findMany({ orderBy: { order: 'asc' } }),
      db.siteConfig.findMany(),
    ]);

    const configMap: Record<string, string> = {};
    for (const c of siteConfig) {
      configMap[c.key] = c.value;
    }

    let personalInfo: Record<string, string> = {};
    try {
      if (configMap.personalInfo) {
        personalInfo = JSON.parse(configMap.personalInfo);
      }
    } catch { /* ignore parse errors */ }

    const lines: string[] = [];

    if (personalInfo.name) lines.push(`Name: ${personalInfo.name}`);
    if (personalInfo.title) lines.push(`Title: ${personalInfo.title}`);
    if (personalInfo.bio) lines.push(`Bio: ${personalInfo.bio}`);
    if (personalInfo.email) lines.push(`Email: ${personalInfo.email}`);
    if (personalInfo.location) lines.push(`Location: ${personalInfo.location}`);
    if (personalInfo.status) lines.push(`Status: ${personalInfo.status}`);
    if (personalInfo.availability) lines.push(`Availability: ${personalInfo.availability}`);

    if (projects.length > 0) {
      lines.push('\nProjects:');
      projects.forEach(p => {
        lines.push(`- ${p.title} (${p.category}): ${p.description}${p.featured ? ' [Featured]' : ''}`);
        if (p.techStack) lines.push(`  Tech: ${p.techStack}`);
      });
    }

    if (skills.length > 0) {
      lines.push('\nSkills:');
      const byCategory: Record<string, string[]> = {};
      skills.forEach(s => {
        if (!byCategory[s.category]) byCategory[s.category] = [];
        byCategory[s.category].push(`${s.name} (${s.level}%)`);
      });
      for (const [cat, items] of Object.entries(byCategory)) {
        lines.push(`- ${cat}: ${items.join(', ')}`);
      }
    }

    if (services.length > 0) {
      lines.push('\nServices:');
      services.forEach(s => {
        lines.push(`- ${s.title}: ${s.description}${s.price ? ` (${s.price})` : ''}`);
      });
    }

    return lines.join('\n');
  } catch {
    return '';
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { message, history } = body;

    if (!message) {
      return NextResponse.json(
        { error: 'Message is required' },
        { status: 400 }
      );
    }

    // Fetch chatbot settings from database
    const chatbotKeys = ['chatbot_provider', 'chatbot_api_key', 'chatbot_model', 'chatbot_system_prompt'];
    const chatbotConfigs = await db.siteConfig.findMany({
      where: { key: { in: chatbotKeys } },
    });

    const configMap: Record<string, string> = {};
    for (const config of chatbotConfigs) {
      configMap[config.key] = config.value;
    }

    const apiKey = configMap.chatbot_api_key || '';
    const provider = configMap.chatbot_provider || '';
    const model = configMap.chatbot_model || 'llama-3.3-70b-versatile';
    const customSystemPrompt = configMap.chatbot_system_prompt || '';

    // Build system prompt with portfolio context
    const portfolioContext = await getPortfolioContext();

    const defaultSystemPrompt = `You are an AI assistant for a portfolio website. You are friendly, professional, and knowledgeable about web development, AI, and the portfolio owner's skills. Keep responses concise (2-3 sentences max). You can discuss:
- Projects and skills listed in the portfolio
- Web development topics
- AI/ML technologies
- How to contact for work inquiries
- General tech questions
Be enthusiastic and helpful. If asked about hiring, mention the owner is available for freelance and full-time roles.`;

    const contextPrefix = portfolioContext
      ? `Here is the portfolio data you should reference when answering questions:\n\n${portfolioContext}\n\n`
      : '';

    const systemPrompt = contextPrefix + (customSystemPrompt || defaultSystemPrompt);

    const messages = [
      { role: 'system', content: systemPrompt },
      ...(history || []).map((msg: { role: string; content: string }) => ({
        role: msg.role as 'user' | 'assistant',
        content: msg.content,
      })),
      { role: 'user' as const, content: message },
    ];

    let reply: string;

    // Use Groq if API key is set and provider is Groq or Custom
    if (apiKey && (provider === 'Groq' || provider === 'Custom')) {
      reply = await groqChat(messages, apiKey, model);
    } else {
      // Fall back to z-ai-web-dev-sdk
      try {
        const sdk = await import('z-ai-web-dev-sdk');
        const chatFn = sdk.chat || sdk.default?.chat;
        if (chatFn) {
          reply = await chatFn({ messages, model: 'gpt-4o-mini' });
        } else {
          reply = "I'm here to help! Please configure a chatbot API key in the admin dashboard for the best experience.";
        }
      } catch {
        reply = "I'm here to help! Please configure a chatbot API key in the admin dashboard for the best experience.";
      }
    }

    return NextResponse.json({ reply });
  } catch (error) {
    console.error('Chat API error:', error);
    return NextResponse.json(
      { error: 'Failed to get response' },
      { status: 500 }
    );
  }
}
