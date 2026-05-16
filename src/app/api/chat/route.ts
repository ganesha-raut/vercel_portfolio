import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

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

// Singleton ZAI instance for reuse across requests
let zaiInstance: Awaited<ReturnType<typeof import('z-ai-web-dev-sdk').default.create>> | null = null;

async function getZAI() {
  if (!zaiInstance) {
    const ZAI = (await import('z-ai-web-dev-sdk')).default;
    zaiInstance = await ZAI.create();
  }
  return zaiInstance;
}

async function callSDK(messages: { role: 'system' | 'user' | 'assistant'; content: string }[]): Promise<string> {
  const zai = await getZAI();
  const completion = await zai.chat.completions.create({
    messages,
    thinking: { type: 'disabled' },
  });
  return completion.choices?.[0]?.message?.content || '';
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

    // Build messages array — use 'system' role for system prompt (correct for both SDK and Groq)
    const formattedMessages: { role: 'system' | 'user' | 'assistant'; content: string }[] = [
      { role: 'system', content: systemPrompt },
      ...(history || []).map((msg: { role: string; content: string }) => ({
        role: (msg.role === 'assistant' ? 'assistant' : 'user') as 'user' | 'assistant',
        content: msg.content,
      })),
      { role: 'user', content: message },
    ];

    let reply: string;

    // Use Groq if API key is set and provider is Groq or Custom
    if (apiKey && (provider === 'Groq' || provider === 'Custom')) {
      try {
        const groqResponse = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model,
            messages: formattedMessages.map(m => ({ role: m.role, content: m.content })),
            temperature: 0.7,
            max_tokens: 500,
          }),
        });

        if (!groqResponse.ok) {
          const errorData = await groqResponse.json().catch(() => ({}));
          console.error('Groq API error:', errorData?.error?.message || groqResponse.status);
          // Fall back to z-ai-web-dev-sdk
          try {
            reply = await callSDK(formattedMessages);
            if (!reply) {
              reply = "I'm having trouble generating a response right now. Please try again!";
            }
          } catch (sdkError) {
            console.error('z-ai-web-dev-sdk fallback error (after Groq failure):', sdkError);
            reply = "I'm currently experiencing technical difficulties. The AI service is temporarily unavailable. Please try again later!";
          }
        } else {
          const data = await groqResponse.json();
          reply = data.choices?.[0]?.message?.content || "I couldn't generate a response. Please try again!";
        }
      } catch (groqError) {
        console.error('Groq API exception:', groqError);
        // Fall back to z-ai-web-dev-sdk
        try {
          reply = await callSDK(formattedMessages);
          if (!reply) {
            reply = "I'm having trouble generating a response right now. Please try again!";
          }
        } catch (sdkError) {
          console.error('z-ai-web-dev-sdk fallback error (after Groq exception):', sdkError);
          reply = "I'm currently experiencing technical difficulties. The AI service is temporarily unavailable. Please try again later!";
        }
      }
    } else {
      // Use z-ai-web-dev-sdk as default (no API key needed)
      try {
        reply = await callSDK(formattedMessages);
        if (!reply) {
          reply = "I'm having trouble generating a response right now. Please try again!";
        }
      } catch (sdkError) {
        console.error('z-ai-web-dev-sdk error:', sdkError);
        reply = "I'm currently experiencing technical difficulties. The AI service is temporarily unavailable. Please try again later or reach out directly via the contact form!";
      }
    }

    return NextResponse.json({ reply });
  } catch (error) {
    console.error('Chat API error:', error);
    return NextResponse.json(
      { error: 'Failed to get response', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
