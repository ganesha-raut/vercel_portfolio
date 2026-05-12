import { NextRequest, NextResponse } from 'next/server';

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

    const { chat } = await import('z-ai-web-dev-sdk');

    const messages = [
      {
        role: 'system',
        content: `You are an AI assistant for Ganesh's portfolio website. You are friendly, professional, and knowledgeable about web development, AI, and Ganesh's skills. Keep responses concise (2-3 sentences max). You can discuss:
- Ganesh's projects and skills
- Web development topics
- AI/ML technologies
- How to contact Ganesh for work
- General tech questions
Be enthusiastic and helpful. If asked about hiring, mention Ganesh is available for freelance and full-time roles.`,
      },
      ...(history || []).map((msg: { role: string; content: string }) => ({
        role: msg.role as 'user' | 'assistant',
        content: msg.content,
      })),
      { role: 'user' as const, content: message },
    ];

    const response = await chat({
      messages,
      model: 'gpt-4o-mini',
    });

    return NextResponse.json({ reply: response });
  } catch (error) {
    console.error('Chat API error:', error);
    return NextResponse.json(
      { error: 'Failed to get response' },
      { status: 500 }
    );
  }
}
