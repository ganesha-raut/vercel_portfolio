'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import type { ArtifactData, ResponseType } from '@/lib/artifact-schema';
import { VISUAL_COPY, type ChatLanguage } from '@/lib/chat-language';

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
  explanation?: string;
  category?: string;
  documentationUrl?: string;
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

export type AssistantMode = 'assistant' | 'secretary';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  language?: ChatLanguage;
  responseType?: ResponseType;
  artifact?: ArtifactData | null;
  thinking?: ThinkingStep[];
  cards?: CardData[];
  followUps?: string[];
  compareProjects?: boolean;
  isPreview?: boolean;
  isError?: boolean;
  timestamp: Date;
}

// ─── Hook ────────────────────────────────────────────────────────────────────

export function useStreamingChat(mode: AssistantMode) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const messagesRef = useRef<ChatMessage[]>([]);
  const storageKey = `portfolio-chat:${mode}:v1`;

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

  useEffect(() => {
    try {
      const saved: unknown = JSON.parse(sessionStorage.getItem(storageKey) || '[]');
      if (Array.isArray(saved)) {
        const restored = saved.flatMap((message) => {
          if (!message || typeof message.id !== 'string' || typeof message.content !== 'string' ||
            (message.role !== 'user' && message.role !== 'assistant')) return [];
          const timestamp = new Date(message.timestamp);
          return Number.isNaN(timestamp.getTime()) ? [] : [{ ...message, timestamp }];
        });
        syncMessages(restored);
      }
    } catch {
      // Keep the chat usable when browser storage is unavailable.
    }
    setReady(true);
    return () => abortRef.current?.abort();
  }, [storageKey, syncMessages]);

  useEffect(() => {
    if (!ready || isStreaming) return;
    try {
      sessionStorage.setItem(storageKey, JSON.stringify(messages.slice(-60)));
    } catch {
      // The current conversation still works in memory.
    }
  }, [messages, ready, isStreaming, storageKey]);

  const sendMessage = useCallback(
    async (text: string, language: ChatLanguage = 'english') => {
      if (!text.trim() || !ready || abortRef.current) return;
      const controller = new AbortController();
      abortRef.current = controller;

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
        language,
        content: '',
        thinking: [],
        cards: [],
        timestamp: new Date(),
      };

      // Build history + latest active artifact for conversational modification
      const history = messagesRef.current
        .filter((m) => m.content && !m.isError)
        .map((m) => ({ role: m.role, content: m.content }));
      const latestArtifact =
        [...messagesRef.current].reverse().find((m) => m.role === 'assistant' && m.artifact)?.artifact || null;

      const nextMessages = [...messagesRef.current, userMsg, aiMsg];
      syncMessages(nextMessages);

      let flushTimeout: ReturnType<typeof setTimeout> | null = null;
      try {
        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: text.trim(),
            history,
            stream: true,
            language,
            mode,
            activeArtifact: latestArtifact,
          }),
          signal: controller.signal,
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
        let previewText = '';
        let artifactAccum: ArtifactData | null = null;
        let responseTypeAccum: ResponseType = 'text';
        let followUps: string[] = [];
        let compareProjects = false;
        const thinkingMap = new Map<string, ThinkingStep>();
        const cardSet = new Set<string>();
        const cardsAccum: CardData[] = [];

        let lastFlush = 0;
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
                      content: textAccum || previewText,
                      isPreview: Boolean(!textAccum && previewText),
                      responseType: responseTypeAccum,
                      artifact: artifactAccum,
                      thinking: Array.from(thinkingMap.values()),
                      cards: [...cardsAccum],
                      followUps,
                      compareProjects,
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
            } else if (chunk.type === 'preview' && typeof chunk.data === 'string') {
              previewText = chunk.data;
              flushToState();
            } else if (chunk.type === 'text') {
              previewText = '';
              textAccum += chunk.data as string;
              flushToState();
            } else if (chunk.type === 'artifact') {
              artifactAccum = chunk.data as ArtifactData;
              responseTypeAccum = textAccum ? 'hybrid' : 'artifact';
              flushToState(true);
            } else if (chunk.type === 'card') {
              const card = chunk.data as CardData;
              const key = `${card.type}:${card.id}`;
              if (!cardSet.has(key)) {
                cardSet.add(key);
                cardsAccum.push(card);
                flushToState();
              }
            } else if (chunk.type === 'complete') {
              const complete = chunk.data as { followUps?: string[]; compareProjects?: boolean };
              followUps = complete.followUps ?? [];
              compareProjects = complete.compareProjects === true;
            } else if (chunk.type === 'error') {
              throw new Error(String(chunk.data));
            }
          }
        }

        previewText = '';
        // Force a final flush to guarantee all content is fully rendered
        flushToState(true);
      } catch (err: unknown) {
        if (controller.signal.aborted) return;
        const msg = err instanceof Error ? err.message : 'Unknown error';
        setError(msg);
        setMessages((prev) => {
          const next = prev.map((m) =>
            m.id === aiId ? { ...m, content: VISUAL_COPY[language].requestFailed, isPreview: false, isError: true } : m
          );
          messagesRef.current = next;
          return next;
        });
      } finally {
        if (flushTimeout) clearTimeout(flushTimeout);
        abortRef.current = null;
        setIsStreaming(false);
      }
    },
    [mode, ready, syncMessages]
  );

  return {
    messages,
    ready,
    setMessages: syncMessages,
    isStreaming,
    error,
    sendMessage,
    clearMessages: () => syncMessages([]),
  };
}
