import { NextRequest, NextResponse } from 'next/server';
import { rateLimit } from '@/lib/rate-limiter';
import { runPortfolioChatTurn } from '@/lib/langchain-agent';
import { getPortfolioVectorStats, getPortfolioVectorStore } from '@/lib/vector-store';
import { type AssistantMode } from '@/lib/langchain-prompts';
import { ArtifactDataSchema } from '@/lib/artifact-schema';
import { getAuthenticatedAdmin, unauthorizedResponse } from '@/lib/admin-auth';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

function makeSSE(type: string, data: unknown): Uint8Array {
  return new TextEncoder().encode(`data: ${JSON.stringify({ type, data })}\n\n`);
}

// GET /api/chat — inspect Vector DB status & entity counts
export async function GET(req: NextRequest) {
  try {
    const refresh = req.nextUrl.searchParams.get('refresh') === 'true';
    if (refresh) {
      const admin = await getAuthenticatedAdmin(req);
      if (!admin) return unauthorizedResponse();
      const rebuilt = await getPortfolioVectorStore(true);
      return NextResponse.json({ ok: true, vectorStore: rebuilt.stats });
    }
    const stats = await getPortfolioVectorStats();
    return NextResponse.json({ ok: true, vectorStore: stats });
  } catch (err) {
    console.error('Vector store status error:', err);
    return NextResponse.json({ error: 'Failed to inspect vector store' }, { status: 500 });
  }
}

// POST /api/chat — LangChain ReAct + Vector DB RAG endpoint
export async function POST(req: NextRequest) {
  const clientIp = (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || '127.0.0.1';
  const limitRes = await rateLimit(`chat:${clientIp}`, 15, 60);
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

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const message = body.message;
  const history = Array.isArray(body.history) ? body.history : [];
  const wantStream = Boolean(body.stream);
  const language = typeof body.language === 'string' ? body.language : 'english';
  const mode: AssistantMode = body.mode === 'secretary' ? 'secretary' : 'assistant';
  const parsedActive = body.activeArtifact ? ArtifactDataSchema.safeParse(body.activeArtifact) : null;
  const activeArtifact = parsedActive?.success ? parsedActive.data : null;

  if (!message || typeof message !== 'string') {
    return NextResponse.json({ error: 'message is required' }, { status: 400 });
  }

  if (wantStream) {
    const upstream = new AbortController();
    const signal = AbortSignal.any([req.signal, upstream.signal]);
    const readable = new ReadableStream({
      async start(controller) {
        const send = (type: string, data: unknown) => {
          if (signal.aborted) return;
          try {
            controller.enqueue(makeSSE(type, data));
          } catch {
            // stream closed by client
          }
        };

        try {
          const result = await runPortfolioChatTurn(
            {
              message,
              history: history.map((h: any) => ({
                role: h?.role === 'assistant' ? 'assistant' : 'user',
                content: String(h?.content || ''),
              })),
              language,
              mode,
              activeArtifact,
            },
            {
              signal,
              onThinking: (step) => send('thinking', step),
              onPreview: (text) => send('preview', text),
              onToken: (token) => send('text', token),
              onArtifact: (artifact) => send('artifact', artifact),
            }
          );

          for (const card of result.cards) {
            send('card', card);
          }

          send('complete', {
            mode: result.mode,
            responseType: result.responseType,
            provider: result.provider,
            hasArtifact: Boolean(result.artifact),
            cardCount: result.cards.length,
            followUps: result.followUps,
            compareProjects: result.compareProjects,
            retrievedCount: result.retrievedDocs.length,
            corpusHash: result.vectorStats.corpusHash,
            tokenMetrics: result.tokenMetrics,
          });
        } catch (err) {
          if (!signal.aborted) {
            console.error('SSE LangChain stream error:', err);
            send('error', err instanceof Error ? err.message : 'Stream error');
          }
        } finally {
          if (!upstream.signal.aborted) controller.close();
        }
      },
      cancel() {
        upstream.abort();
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

  try {
    const result = await runPortfolioChatTurn({
      message,
      history: history.map((h: any) => ({
        role: h?.role === 'assistant' ? 'assistant' : 'user',
        content: String(h?.content || ''),
      })),
      language,
      mode,
      activeArtifact,
    });

    return NextResponse.json({
      reply: result.reply,
      responseType: result.responseType,
      artifact: result.artifact,
      cards: result.cards,
      followUps: result.followUps,
      compareProjects: result.compareProjects,
      thinking: result.thinking,
      mode: result.mode,
      provider: result.provider,
      retrievedDocs: result.retrievedDocs,
      vectorStats: result.vectorStats,
      tokenMetrics: result.tokenMetrics,
    });
  } catch (err) {
    console.error('Chat API error:', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
