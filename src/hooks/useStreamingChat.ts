'use client';

import { useState, useCallback, useRef } from 'react';

// ─── Types ───────────────────────────────────────────────────────────────────

export interface ThinkingStep {
  title: string;
  description: string;
  status: 'pending' | 'in_progress' | 'complete';
  thoughts?: string[];
}

export interface CardData {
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
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  thinking?: ThinkingStep[];
  cards?: CardData[];
  isError?: boolean;
  timestamp: Date;
}

// ─── Hook ────────────────────────────────────────────────────────────────────

export function useStreamingChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const messagesRef = useRef<ChatMessage[]>([]);

  // keep ref in sync for reading without stale closure
  const syncMessages = useCallback((msgs: ChatMessage[] | ((prev: ChatMessage[]) => ChatMessage[])) => {
    if (typeof msgs === 'function') {
      setMessages((prev) => {
        const next = msgs(prev);
        messagesRef.current = next;
        return next;
      });
    } else {
      messagesRef.current = msgs;
      setMessages(msgs);
    }
  }, []);

  const sendMessage = useCallback(
    async (text: string, language = 'english') => {
      if (!text.trim() || isStreaming) return;

      // abort any previous request
      if (abortRef.current) abortRef.current.abort();
      abortRef.current = new AbortController();

      setError(null);
      setIsStreaming(true);

      const userId = `u-${Date.now()}`;
      const aiId = `a-${Date.now() + 1}`;

      const userMsg: ChatMessage = {
        id: userId,
        role: 'user',
        content: text.trim(),
        timestamp: new Date(),
      };

      const aiMsg: ChatMessage = {
        id: aiId,
        role: 'assistant',
        content: '',
        thinking: [],
        cards: [],
        timestamp: new Date(),
      };

      // Build history before updating state
      const history = messagesRef.current
        .filter((m) => m.content && !m.isError)
        .map((m) => ({ role: m.role, content: m.content }));

      const nextMessages = [...messagesRef.current, userMsg, aiMsg];
      syncMessages(nextMessages);

      try {
        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: text.trim(), history, stream: true, language }),
          signal: abortRef.current.signal,
        });

        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err?.error || `Server error ${res.status}`);
        }

        if (!res.body) throw new Error('No stream body');

        const reader = res.body.getReader();
        const dec = new TextDecoder();
        let buf = '';

        // local accumulators
        let textAccum = '';
        const thinkingMap = new Map<string, ThinkingStep>();
        const cardSet = new Set<string>();
        const cardsAccum: CardData[] = [];

        let lastFlush = 0;
        let flushTimeout: NodeJS.Timeout | null = null;

        const flushToState = (force = false) => {
          const now = Date.now();
          if (force || now - lastFlush >= 50) {
            if (flushTimeout) {
              clearTimeout(flushTimeout);
              flushTimeout = null;
            }
            lastFlush = now;
            setMessages((prev) => {
              const next = prev.map((m) =>
                m.id === aiId
                  ? {
                      ...m,
                      content: textAccum,
                      thinking: Array.from(thinkingMap.values()),
                      cards: [...cardsAccum],
                    }
                  : m
              );
              messagesRef.current = next;
              return next;
            });
          } else if (!flushTimeout) {
            flushTimeout = setTimeout(() => {
              flushTimeout = null;
              flushToState(true);
            }, 50 - (now - lastFlush));
          }
        };

        outer: while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buf += dec.decode(value, { stream: true });
          const lines = buf.split('\n');
          buf = lines.pop() ?? '';

          for (const line of lines) {
            if (!line.startsWith('data: ')) continue;
            const raw = line.slice(6).trim();
            if (raw === '[DONE]') break outer;

            let chunk: { type: string; data: unknown };
            try { chunk = JSON.parse(raw); } catch { continue; }

            if (chunk.type === 'thinking') {
              const step = chunk.data as ThinkingStep;
              thinkingMap.set(step.title, { ...thinkingMap.get(step.title), ...step });
              flushToState();
            } else if (chunk.type === 'text') {
              textAccum += chunk.data as string;
              flushToState();
            } else if (chunk.type === 'card') {
              const card = chunk.data as CardData;
              if (!cardSet.has(card.id)) {
                cardSet.add(card.id);
                cardsAccum.push(card);
                flushToState();
              }
            } else if (chunk.type === 'error') {
              throw new Error(String(chunk.data));
            }
            // 'complete' — just continue
          }
        }

        // Force a final flush to guarantee all content is fully rendered
        flushToState(true);
        if (flushTimeout) clearTimeout(flushTimeout);

        setIsStreaming(false);
      } catch (err: unknown) {
        if (err instanceof Error && err.name === 'AbortError') {
          setIsStreaming(false);
          return;
        }
        const msg = err instanceof Error ? err.message : 'Unknown error';
        setError(msg);
        setIsStreaming(false);
        setMessages((prev) => {
          const next = prev.map((m) =>
            m.id === aiId ? { ...m, content: `⚠️ ${msg}`, isError: true } : m
          );
          messagesRef.current = next;
          return next;
        });
      }
    },
    [isStreaming]
  );

  return {
    messages,
    setMessages: syncMessages,
    isStreaming,
    error,
    sendMessage,
    clearMessages: () => syncMessages([]),
  };
}
