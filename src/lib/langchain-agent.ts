import { z } from 'zod';
import { createAgent, tool } from 'langchain';
import { ChatGroq } from '@langchain/groq';
import { ChatOpenAI } from '@langchain/openai';
import { AIMessage, HumanMessage, SystemMessage, isAIMessage } from '@langchain/core/messages';
import { createChatPreview } from '@/lib/chat-preview';
import { db } from '@/lib/db';
import {
  type EntityType,
  type PortfolioDocMetadata,
  type VectorSearchHit,
  type VectorStoreStats,
  fuzzyTokenSimilarity,
  getPortfolioVectorStore,
  normalizeGithubUrl,
  searchPortfolioVectorDB,
  stripHtmlToMarkdown,
} from '@/lib/vector-store';
import {
  type AssistantMode,
  buildProfessionalSystemPrompt,
  getLanguageDirective,
} from '@/lib/langchain-prompts';
import { BOOKING_COPY, CHAT_COPY, normalizeChatLanguage, type ChatLanguage } from '@/lib/chat-language';
import { PROJECT_SHOWCASE_COPY } from '@/lib/project-showcase';
import {
  type ArtifactData,
  type ResponseType,
  type StructuredArtifactItem,
  parseStructuredAIResponse,
  validateAndSanitizeArtifact,
} from '@/lib/artifact-schema';
import { personalInfo as FALLBACK_PERSONAL_INFO } from '@/lib/portfolio-data';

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
  badge?: string;
}

export interface AgentHistoryItem {
  role: 'user' | 'assistant';
  content: string;
}

export interface ChatTurnRequest {
  message: string;
  history?: AgentHistoryItem[];
  language?: string;
  mode?: AssistantMode;
  activeArtifact?: ArtifactData | null;
}

export interface TokenMetrics {
  ragInputTokens: number;
  fullDbBaselineTokens: number;
  savedTokens: number;
  savingsPercent: number;
  chunksUsed: number;
  modelUsed: string;
  cacheHit: boolean;
}

export interface ChatTurnResult {
  reply: string;
  responseType: ResponseType;
  artifact: ArtifactData | null;
  cards: CardData[];
  followUps: string[];
  compareProjects: boolean;
  thinking: ThinkingStep[];
  mode: AssistantMode;
  provider: 'langchain-groq-react' | 'langchain-openai-react' | 'langchain-rag-zai' | 'langchain-vector-fallback';
  retrievedDocs: Array<{
    docId: string;
    entityType: EntityType;
    title: string;
    score: number;
    url?: string;
  }>;
  vectorStats: VectorStoreStats;
  tokenMetrics: TokenMetrics;
}

export interface StreamCallbacks {
  signal?: AbortSignal;
  onThinking?: (step: ThinkingStep) => void;
  onPreview?: (text: string) => void;
  onToken?: (token: string) => void;
  onArtifact?: (artifact: ArtifactData) => void;
}

// ─── Smart TPM Router, Token Estimator & Response Cache ──────────────────────

function estimateTokensApprox(text: string): number {
  return Math.max(1, Math.ceil(text.length / 3.6));
}

function compressChunkForLLM(raw: string, maxChars: number): string {
  const cleanedLines = raw
    .split('\n')
    .map((line) => line.replace(/^#{1,4}\s+/, '').trim())
    .filter((line) => line.length > 0 && !/^---+$/.test(line));

  const joined = cleanedLines.join('\n');
  if (joined.length <= maxChars) return joined;
  const slice = joined.slice(0, maxChars);
  const lastNewline = slice.lastIndexOf('\n');
  if (lastNewline > maxChars * 0.6) return slice.slice(0, lastNewline).trim();
  const lastSpace = slice.lastIndexOf(' ');
  return (lastSpace > maxChars * 0.6 ? slice.slice(0, lastSpace) : slice).trim();
}

function buildCompactCatalogDigest(
  allDocs: Array<{ metadata: PortfolioDocMetadata }>
): string {
  const grouped = new Map<string, string[]>();
  const seen = new Set<string>();
  for (const d of allDocs) {
    const m = d.metadata;
    const key = `${m.entityType}:${m.entityId}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const stackPart = m.tags?.length && (m.entityType === 'project' || m.entityType === 'service')
      ? `stack: ${m.tags.slice(0, 5).join(', ')}`
      : '';
    const livePart = m.externalLink ? `live: ${m.externalLink}` : '';
    const metaDetails = [
      m.url ? `url: ${m.url}` : '',
      stackPart,
      livePart,
      m.price ? `price: ${m.price}` : '',
    ]
      .filter(Boolean)
      .join(' | ');
    const label = metaDetails ? `${m.title} (${metaDetails})` : m.title;
    if (!grouped.has(m.entityType)) grouped.set(m.entityType, []);
    grouped.get(m.entityType)!.push(label);
  }
  const lines: string[] = [];
  for (const [type, items] of grouped.entries()) {
    lines.push(`${type}(${items.length}): ${items.slice(0, 14).join(', ')}`);
  }
  return lines.join(' | ');
}

interface ModelBudgetWindow {
  entries: Array<{ ts: number; tokens: number }>;
  cooldownUntil: number;
}

const globalForRouter = globalThis as unknown as {
  __gravitasModelBudgets?: Map<string, ModelBudgetWindow>;
  __gravitasResponseCache?: Map<string, { ts: number; result: ChatTurnResult }>;
  __gravitasGroqModelsCache?: { ts: number; models: string[] };
};

const MODEL_TPM_LIMITS: Record<string, number> = {
  'openai/gpt-oss-120b': 7500,
  'openai/gpt-oss-20b': 8000,
  'llama-3.3-70b-versatile': 11500,
  'llama-3.1-8b-instant': 20000,
  'qwen/qwen3-32b': 6000,
};

const GROQ_CHAT_PRIORITY = [
  'openai/gpt-oss-120b',
  'llama-3.3-70b-versatile',
  'openai/gpt-oss-20b',
  'qwen/qwen3-32b',
  'llama-3.1-8b-instant',
];

async function discoverGroqCandidateModels(apiKey: string, preferredModel: string): Promise<string[]> {
  const fallback = [preferredModel || 'openai/gpt-oss-120b'];
  if (!apiKey) return fallback;

  const cached = globalForRouter.__gravitasGroqModelsCache;
  let availableIds: string[] = [];

  if (cached && Date.now() - cached.ts < 10 * 60_000) {
    availableIds = cached.models;
  } else {
    try {
      const res = await fetch('https://api.groq.com/openai/v1/models', {
        headers: { Authorization: `Bearer ${apiKey}` },
        signal: AbortSignal.timeout(2500),
      });
      if (res.ok) {
        const data = (await res.json()) as { data?: Array<{ id?: string }> };
        availableIds = (data.data || [])
          .map((m) => m.id || '')
          .filter(
            (id) =>
              id &&
              !/whisper|tts|playai|guard|safeguard|orpheus|compound/i.test(id)
          );
        globalForRouter.__gravitasGroqModelsCache = { ts: Date.now(), models: availableIds };
      }
    } catch {
      return fallback;
    }
  }

  if (availableIds.length === 0) return fallback;

  const ordered: string[] = [];
  if (preferredModel && availableIds.includes(preferredModel)) {
    ordered.push(preferredModel);
  }
  for (const prio of GROQ_CHAT_PRIORITY) {
    if (availableIds.includes(prio) && !ordered.includes(prio)) {
      ordered.push(prio);
    }
  }
  return ordered.length > 0 ? ordered : fallback;
}

function getModelBudgets(): Map<string, ModelBudgetWindow> {
  if (!globalForRouter.__gravitasModelBudgets) {
    globalForRouter.__gravitasModelBudgets = new Map();
  }
  return globalForRouter.__gravitasModelBudgets;
}

function isModelWithinBudget(modelName: string, neededTokens: number): boolean {
  const now = Date.now();
  const win = getModelBudgets().get(modelName);
  if (!win) return true;
  if (win.cooldownUntil > now) return false;
  win.entries = win.entries.filter((e) => now - e.ts < 60_000);
  const used = win.entries.reduce((sum, e) => sum + e.tokens, 0);
  const limit = MODEL_TPM_LIMITS[modelName] ?? 10_000;
  return used + neededTokens <= limit;
}

function recordModelUsage(modelName: string, tokens: number, hitRateLimit = false): void {
  const now = Date.now();
  const budgets = getModelBudgets();
  const win = budgets.get(modelName) || { entries: [], cooldownUntil: 0 };
  win.entries = win.entries.filter((e) => now - e.ts < 60_000);
  win.entries.push({ ts: now, tokens });
  if (hitRateLimit) {
    win.cooldownUntil = now + 35_000; // 35s cooldown after 429
  }
  budgets.set(modelName, win);
}

function getResponseCache(): Map<string, { ts: number; result: ChatTurnResult }> {
  if (!globalForRouter.__gravitasResponseCache) {
    globalForRouter.__gravitasResponseCache = new Map();
  }
  return globalForRouter.__gravitasResponseCache;
}

// ─── Runtime Config Loader ───────────────────────────────────────────────────

interface RuntimeLLMConfig {
  apiKey: string;
  provider: string;
  model: string;
  baseUrl: string;
  customSystemPrompt: string;
  ownerName: string;
  ownerTitle: string;
  email: string;
  phone: string;
  location: string;
  availability: string;
  socialLinks: Array<{ platform: string; url: string }>;
}

function normalizeBaseUrl(raw: string | null | undefined): string {
  if (!raw || typeof raw !== 'string') return '';
  return raw
    .trim()
    .replace(/\/chat\/completions\/?$/i, '')
    .replace(/\/+$/, '');
}

function formatPhone(phone: string | null | undefined): string {
  if (!phone) return '+91-93706-91334';
  const trimmed = phone.trim();
  if (trimmed === '+919370691334' || trimmed === '+91 9370691334') {
    return '+91-93706-91334';
  }
  if (/^\+?\d+$/.test(trimmed)) {
    if (trimmed.length === 10) return `${trimmed.slice(0, 5)}-${trimmed.slice(5)}`;
    if (trimmed.startsWith('+91') && trimmed.length === 13) {
      return `+91-${trimmed.slice(3, 8)}-${trimmed.slice(8)}`;
    }
  }
  return trimmed;
}

async function loadRuntimeConfig(): Promise<RuntimeLLMConfig> {
  let apiKey = process.env.CHATBOT_API_KEY || process.env.GROQ_API_KEY || process.env.OPENAI_API_KEY || '';
  let provider = process.env.CHATBOT_BASE_URL || process.env.OPENAI_BASE_URL || process.env.AI_BASE_URL
    ? 'custom'
    : process.env.GROQ_API_KEY
      ? 'groq'
      : process.env.OPENAI_API_KEY
        ? 'openai'
        : 'auto';
  let model = process.env.CHATBOT_MODEL || (process.env.GROQ_API_KEY ? 'openai/gpt-oss-120b' : 'gpt-4o-mini');
  let baseUrl = normalizeBaseUrl(process.env.CHATBOT_BASE_URL || process.env.OPENAI_BASE_URL || process.env.AI_BASE_URL || '');
  let customSystemPrompt = '';

  let info: Record<string, any> = {
    ...FALLBACK_PERSONAL_INFO,
    name: 'Ganesha Raut',
    title: 'Full Stack & AI Developer',
    email: 'ganeshraut.contact@gmail.com',
    phone: '+91-93706-91334',
    location: 'Yeola, Nashik, Maharashtra, India',
  };
  let socialLinks: Array<{ platform: string; url: string }> = Object.entries(
    FALLBACK_PERSONAL_INFO.social
  ).map(([platform, url]) => ({ platform, url }));

  if (!process.env.DATABASE_URL) {
    return {
      apiKey,
      provider,
      model,
      baseUrl,
      customSystemPrompt,
      ownerName: info.name || 'Ganesha Raut',
      ownerTitle: info.title || 'Full Stack & AI Developer',
      email: info.email || 'ganeshraut.contact@gmail.com',
      phone: formatPhone(info.phone || '+91 9370691334'),
      location: info.location || 'Yeola, Nashik, Maharashtra, India',
      availability: info.availability || 'Available for freelance & full-time roles',
      socialLinks,
    };
  }

  try {
    const [configs, socials] = await Promise.all([
      db.siteConfig.findMany({
        where: {
          key: {
            in: [
              'chatbot_api_key',
              'chatbot_provider',
              'chatbot_model',
              'chatbot_base_url',
              'chatbot_system_prompt',
              'personalInfo',
            ],
          },
        },
      }),
      db.socialLink.findMany({ where: { visible: true }, orderBy: { order: 'asc' } }),
    ]);

    for (const c of configs) {
      if (c.key === 'chatbot_api_key' && c.value) apiKey = c.value;
      if (c.key === 'chatbot_provider' && c.value) provider = c.value.toLowerCase();
      if (c.key === 'chatbot_model' && c.value) model = c.value;
      if (c.key === 'chatbot_base_url' && c.value) baseUrl = normalizeBaseUrl(c.value);
      if (c.key === 'chatbot_system_prompt' && c.value) customSystemPrompt = c.value;
      if (c.key === 'personalInfo' && c.value) {
        try {
          info = { ...info, ...JSON.parse(c.value) };
        } catch {
          // ignore malformed personalInfo JSON
        }
      }
    }

    if (socials.length > 0) {
      socialLinks = socials.map((s) => ({ platform: s.platform, url: s.url }));
    }
  } catch {
    // DB offline — keep env + fallback profile
  }

  return {
    apiKey,
    provider,
    model,
    baseUrl,
    customSystemPrompt,
    ownerName: String(info.name || 'Ganesha Raut').trim(),
    ownerTitle: String(info.title || 'Full Stack & AI Developer').trim(),
    email: String(info.email || 'ganeshraut.contact@gmail.com').trim(),
    phone: formatPhone(info.phone || '+91 9370691334'),
    location: String(info.location || 'Yeola, Nashik, Maharashtra, India').trim(),
    availability: String(info.availability || 'Available for freelance & full-time roles').trim(),
    socialLinks,
  };
}

// ─── Greeting & Intent Helpers ───────────────────────────────────────────────

const GREETINGS = [
  'hello', 'hi', 'hey', 'yo', 'sup', 'greetings', 'hola',
  'namaste', 'namaskar', 'नमस्ते', 'नमस्कार', 'bhai', 'bahi', 'good morning', 'good afternoon', 'good evening',
];

function isSimpleGreeting(message: string): boolean {
  const clean = message
    .toLowerCase()
    .replace(/[.,/#!$%^&*;:{}=\-_`~()?]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!clean) return false;
  const words = clean.split(' ');
  if (words.length > 4) return false;
  return GREETINGS.some((g) => clean === g || clean.startsWith(`${g} `));
}

function isBookingFlowMessage(message: string, history: AgentHistoryItem[]): boolean {
  const cur = message.toLowerCase();
  const hist = history.map((h) => h.content.toLowerCase()).join(' ');
  const activeFormTerms = ['what is your name', 'email address', 'preferred date', 'confirm booking'];
  const explicitBookAction = /\b(book|schedule)\b.*\b(appointment|meeting|call|slot|consultation)\b|\b(?:appointment|meeting|consultation) book\b|\bconfirm booking\b|(?:परामर्श|सल्लामसलत)\s*बुक|बुकिंग (?:की पुष्टि|निश्चित)/.test(cur);
  const contentTerms = ['project', 'service', 'pricing', 'price', 'kimmat', 'certificate', 'skill', 'blog', 'show me', 'list'];

  const inBooking =
    explicitBookAction ||
    activeFormTerms.some((t) => hist.includes(t));

  const askingContent = contentTerms.some((t) => cur.includes(t));
  return inBooking && !askingContent;
}

function inferEntityFilter(message: string): EntityType[] | undefined {
  const lower = message.toLowerCase();
  const localizedTypes: Array<[EntityType, RegExp]> = [
    ['project', /प्रोजेक्ट|परियोजना/],
    ['service', /सेवा|सर्व्हिस|सर्विस/],
    ['certificate', /प्रमाणपत्र|सर्टिफिकेट/],
    ['skill', /तकनीक|तंत्रज्ञान|कौशल्य|स्किल/],
    ['profile', /संपर्क|ईमेल|फ़ोन|फोन|\bsampark\b/],
  ];
  const matches = localizedTypes.filter(([, pattern]) => pattern.test(lower));
  if (matches.length) return matches.map(([type]) => type);

  // Narrow only when the user asks for an unambiguous catalog/category;
  // cross-cutting queries ("architecture and tech stack of DevCollab") search the full vector DB.
  if (
    /\b(show|list|all|what|which)\b.*\b(project|projects|work|portfolio)\b/.test(lower) &&
    !/\b(service|services|skill|skills|cert|certificate|timeline|career|testimonial|blog)\b/.test(lower)
  ) {
    return ['project'];
  }
  if (
    /\b(show|list|all|what|which)\b.*\b(service|services|offer|package|packages)\b/.test(lower) &&
    !/\b(project|projects|skill|skills|cert|certificate|timeline)\b/.test(lower)
  ) {
    return ['service'];
  }
  if (/\b(cert|certificate|certificates|certification|credential)\b/.test(lower) && !/\b(project|service|skill)\b/.test(lower)) {
    return ['certificate'];
  }
  if (/\b(contact|phone|mobile|number|whatsapp|gmail)\b/.test(lower) && !/\b(project|service|skill|cert)\b/.test(lower)) {
    return ['profile'];
  }
  if (/\b(testimonial|testimonials|review|reviews)\b/.test(lower) && /\b(testimonial|testimonials|review|reviews|timeline|career|experience|journey)\b/.test(lower)) {
    return ['testimonial', 'timeline'];
  }

  return undefined;
}

function asksForProjectComparison(message: string): boolean {
  return /\bcompar(?:e|ison|ing)\b|तुलना|\btulana\b/i.test(message);
}

const QUERY_FILLER_TOKENS = new Set([
  'the', 'a', 'an', 'and', 'or', 'for', 'of', 'to', 'in', 'on', 'about', 'tell',
  'me', 'show', 'explain', 'what', 'is', 'are', 'how', 'mala', 'tumhala', 'baddal',
  'baddle', 'badal', 'sanga', 'sang', 'dakhav', 'batao', 'bata', 'kay', 'ahe', 'aahe',
  'ok', 'okay', 'bol', 'ka', 'ki', 'ke', 'ko', 'cha', 'chi', 'che', 'chya', 'info',
  'details', 'detail', 'architecture', 'tech', 'stack', 'project', 'service',
]);

function isCatalogOrMultiQuery(message: string): boolean {
  const lower = message.toLowerCase();
  return /\b(all|list|compare|every|overview|summary|projects|services|skills|certificates|testimonials|blogs|timeline)\b/.test(
    lower
  );
}

function getQueryMeaningfulTokens(message: string): string[] {
  return message
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2 && !QUERY_FILLER_TOKENS.has(t));
}

function computeEntityTitleMatchScore(query: string, title: string): number {
  const qTokens = getQueryMeaningfulTokens(query);
  const tTokens = getQueryMeaningfulTokens(title);
  if (qTokens.length === 0 || tTokens.length === 0) return 0;

  const titleLower = title.toLowerCase();
  const queryLower = query.toLowerCase();
  if (titleLower.length >= 4 && queryLower.includes(titleLower)) return 1.0;

  const titleCompact = tTokens.join('');
  const queryCompact = qTokens.join('');

  for (const qt of qTokens) {
    if (qt.length >= 5 && titleCompact.includes(qt)) return 0.94;
    if (qt.length >= 5 && fuzzyTokenSimilarity(qt, titleCompact.slice(0, qt.length + 3)) >= 0.76) {
      return 0.88;
    }
  }
  if (queryCompact.length >= 5 && titleCompact.length >= 5) {
    const compactSim = fuzzyTokenSimilarity(queryCompact, titleCompact.slice(0, queryCompact.length + 3));
    if (compactSim >= 0.74) return compactSim;
  }

  let matchedSum = 0;
  let matchedCount = 0;
  for (const qt of qTokens) {
    let best = 0;
    for (const tt of tTokens) {
      best = Math.max(best, fuzzyTokenSimilarity(qt, tt));
    }
    if (best >= 0.62) {
      matchedSum += best;
      matchedCount += 1;
    }
  }
  if (matchedCount === 0) return 0;
  return (matchedSum / qTokens.length) * (matchedCount >= Math.min(2, qTokens.length) ? 1.0 : 0.78);
}

function resolveLockedEntity(
  message: string,
  hits: VectorSearchHit[],
  allDocs: Array<{ metadata: PortfolioDocMetadata; pageContent: string }>
): {
  entityKey: string;
  entityType: EntityType;
  title: string;
  url?: string;
  reason: string;
} | null {
  if (isCatalogOrMultiQuery(message) || isSimpleGreeting(message)) return null;

  // Check explicit / fuzzy title match across all indexed entities first
  let bestDoc: { metadata: PortfolioDocMetadata; score: number } | null = null;
  const seenKeys = new Set<string>();
  for (const d of allDocs) {
    const m = d.metadata;
    if (m.entityType !== 'project' && m.entityType !== 'service' && m.entityType !== 'certificate' && m.entityType !== 'document') {
      continue;
    }
    const key = `${m.entityType}:${m.entityId}`;
    if (seenKeys.has(key)) continue;
    seenKeys.add(key);

    const score = computeEntityTitleMatchScore(message, m.title);
    if (score >= 0.72 && (!bestDoc || score > bestDoc.score)) {
      bestDoc = { metadata: m, score };
    }
  }

  if (bestDoc) {
    return {
      entityKey: `${bestDoc.metadata.entityType}:${bestDoc.metadata.entityId}`,
      entityType: bestDoc.metadata.entityType,
      title: bestDoc.metadata.title,
      url: bestDoc.metadata.url,
      reason: `Fuzzy/title lock (${(bestDoc.score * 100).toFixed(0)}% match)`,
    };
  }

  // Otherwise check if top vector hit clearly dominates runner-up entity
  const topHit = hits[0];
  if (!topHit) return null;
  const topMeta = topHit.document.metadata;
  if (topMeta.entityType !== 'project' && topMeta.entityType !== 'service' && topMeta.entityType !== 'certificate') {
    return null;
  }

  const topKey = `${topMeta.entityType}:${topMeta.entityId}`;
  const runnerUp = hits.find(
    (h) => `${h.document.metadata.entityType}:${h.document.metadata.entityId}` !== topKey
  );

  if (
    topHit.combinedScore >= 0.45 &&
    (!runnerUp || topHit.combinedScore >= runnerUp.combinedScore * 1.28)
  ) {
    return {
      entityKey: topKey,
      entityType: topMeta.entityType,
      title: topMeta.title,
      url: topMeta.url,
      reason: `Dominant vector score (${topHit.combinedScore.toFixed(2)} vs ${runnerUp?.combinedScore.toFixed(2) ?? '0'})`,
    };
  }

  return null;
}

function extractThoughtAndReply(rawText: string): { thoughts: string[]; body: string } {
  const closedMatch = /<(?:thought|think)>([\s\S]*?)<\/(?:thought|think)>/i.exec(rawText);
  if (closedMatch) {
    const thoughts = closedMatch[1]
      .split('\n')
      .map((l) => l.replace(/^[-*•\s]+/, '').trim())
      .filter(Boolean)
      .slice(0, 6);
    const body = rawText.replace(closedMatch[0], '').trim();
    return { thoughts, body };
  }

  // Guard against unclosed <thought>/<think> if token limit stopped mid-tag
  const openMatch = /<(?:thought|think)>/i.exec(rawText);
  if (openMatch) {
    const openIdx = openMatch.index;
    const afterOpen = rawText.slice(openIdx + openMatch[0].length).trim();
    const prefix = rawText.slice(0, openIdx).trim();
    const lines = afterOpen.split('\n').map((l) => l.trim()).filter(Boolean);
    if (prefix) {
      return { thoughts: lines.slice(0, 5), body: prefix };
    }
    return { thoughts: lines.slice(0, 5), body: '' };
  }

  return { thoughts: [], body: rawText.trim() };
}

function verifyAndSanitizeReply(
  rawBody: string,
  allDocs: Array<{ metadata: PortfolioDocMetadata }>
): {
  sanitizedReply: string;
  verifiedLinksCount: number;
  repairedLinks: string[];
  hadRawHtml: boolean;
} {
  // Preserve optional [TRIGGER_BOOKING: ...] suffix untouched
  const bookingMatch = /(\[TRIGGER_BOOKING:[\s\S]*\])$/.exec(rawBody.trim());
  const bookingTag = bookingMatch ? bookingMatch[1] : '';
  let text = bookingMatch ? rawBody.trim().slice(0, rawBody.trim().length - bookingTag.length).trim() : rawBody.trim();

  // Extract & protect intentional <canvas-html>, ```canvas-html / ```html, unclosed <canvas-html>, or raw <style>+<div> mini-websites
  const canvasBlocks: string[] = [];
  text = text.replace(/<canvas-html>([\s\S]*?)<\/canvas-html>/gi, (_m, inner: string) => {
    const idx = canvasBlocks.length;
    canvasBlocks.push(inner.trim());
    return `\n__CANVAS_HTML_BLOCK_${idx}__\n`;
  });
  text = text.replace(/```(?:canvas-html|html)\s*([\s\S]*?)```/gi, (full, inner: string) => {
    if (!/<(?:div|style|section|article|header|nav|table)\b/i.test(inner)) return full;
    const idx = canvasBlocks.length;
    canvasBlocks.push(inner.trim());
    return `\n__CANVAS_HTML_BLOCK_${idx}__\n`;
  });
  text = text.replace(/<canvas-html>([\s\S]+)$/i, (_m, inner: string) => {
    const idx = canvasBlocks.length;
    canvasBlocks.push(inner.trim());
    return `\n__CANVAS_HTML_BLOCK_${idx}__\n`;
  });
  if (canvasBlocks.length === 0 && /<(?:style|div\s+class=)/i.test(text)) {
    const firstHtmlIdx = text.search(/<(?:style|div|section)\b/i);
    if (firstHtmlIdx >= 0) {
      const idx = canvasBlocks.length;
      canvasBlocks.push(text.slice(firstHtmlIdx).trim());
      text = `${text.slice(0, firstHtmlIdx).trim()}\n__CANVAS_HTML_BLOCK_${idx}__\n`;
    }
  }

  const hadRawHtml = /<(?:br|div|sub|sup|a|img|p|span|details|summary|table|tr|td|th)\b/i.test(text);

  // Protect Markdown table rows: replace <br> inside pipe-delimited rows with " • " and collapse duplicate bullets
  text = text
    .split('\n')
    .map((line) => {
      if (line.trim().startsWith('|') && line.includes('|')) {
        return line
          .replace(/<br\s*\/?>/gi, ' • ')
          .replace(/(?:\s*•\s*){2,}/g, ' • ');
      }
      return line;
    })
    .join('\n');

  if (hadRawHtml) {
    text = stripHtmlToMarkdown(text);
  }

  // Collect all verified internal URLs in the knowledge base
  const validInternalUrls = new Set<string>(['/skills', '/contact', '/projects', '/services', '/certificates']);
  const urlsBySlugToken: Array<{ url: string; tokens: string[] }> = [];
  for (const d of allDocs) {
    if (d.metadata.documentationUrl) validInternalUrls.add(d.metadata.documentationUrl);
    if (d.metadata.url && d.metadata.url.startsWith('/')) {
      validInternalUrls.add(d.metadata.url);
      const slugPart = d.metadata.url.split('/').pop() || '';
      urlsBySlugToken.push({
        url: d.metadata.url,
        tokens: slugPart.split('-').filter((t) => t.length >= 2),
      });
    }
  }

  let verifiedLinksCount = 0;
  const repairedLinks: string[] = [];

  // Normalize localhost prefixes before validating internal links
  text = text.replace(/https?:\/\/localhost:\d+(\/(?:project|services|certificate|blog)\/)/gi, '$1');

  // Verify internal relative links `/project/...`, `/services/...`, `/certificate/...`, `/blog/...`
  text = text.replace(/\[([^\]]+)\]\((\/(?:project|services|certificate|blog)\/[^)\s]+)\)/gi, (full, label: string, url: string) => {
    const cleanUrl = url.replace(/\/+$/, '');
    if (validInternalUrls.has(cleanUrl)) {
      verifiedLinksCount += 1;
      return `[${label}](${cleanUrl})`;
    }

    // Attempt repair from valid URLs sharing the same route prefix and slug prefix/similarity
    const prefix = `/${cleanUrl.split('/')[1]}/`;
    const candidateSlug = cleanUrl.slice(prefix.length).toLowerCase();
    let bestMatch: { url: string; score: number } | null = null;
    for (const item of urlsBySlugToken) {
      if (!item.url.startsWith(prefix)) continue;
      const validSlug = item.url.slice(prefix.length).toLowerCase();
      if (validSlug.startsWith(candidateSlug) || candidateSlug.startsWith(validSlug)) {
        bestMatch = { url: item.url, score: 0.95 };
        break;
      }
      const sim = fuzzyTokenSimilarity(candidateSlug.replace(/-/g, ''), validSlug.replace(/-/g, '').slice(0, candidateSlug.length + 4));
      if (sim >= 0.72 && (!bestMatch || sim > bestMatch.score)) {
        bestMatch = { url: item.url, score: sim };
      }
    }

    if (bestMatch) {
      repairedLinks.push(`${cleanUrl} -> ${bestMatch.url}`);
      verifiedLinksCount += 1;
      return `[${label}](${bestMatch.url})`;
    }

    repairedLinks.push(`removed unverified link ${cleanUrl}`);
    return `**${label}**`;
  });

  // Normalize bare `gh repo clone owner/repo` links if LLM copied one directly
  text = text.replace(/https?:\/\/(?:localhost|127\.0\.0\.1):\d+\/gh(?:%20|\s)+repo(?:%20|\s)+clone(?:%20|\s)+([a-zA-Z0-9_.-]+\/[a-zA-Z0-9_.-]+)/gi, (_m, repo: string) => {
    repairedLinks.push(`normalized gh clone -> github.com/${repo}`);
    return `https://github.com/${repo.replace(/\.git$/, '')}`;
  });

  // Re-insert <canvas-html> blocks and verify/repair any internal href="/project/..." links inside them
  if (canvasBlocks.length > 0) {
    canvasBlocks.forEach((rawBlockHtml, idx) => {
      let blockHtml = rawBlockHtml;
      // Auto-heal any unclosed <style> or <script> tags if LLM hit token limit
      if (/<style\b[^>]*>/i.test(blockHtml) && !/<\/style>/i.test(blockHtml)) {
        blockHtml = blockHtml.replace(/<style\b[^>]*>[\s\S]*$/i, '').trim();
      }
      if (/<script\b[^>]*>/i.test(blockHtml) && !/<\/script>/i.test(blockHtml)) {
        blockHtml = blockHtml.replace(/<script\b[^>]*>[\s\S]*$/i, '').trim();
      }

      const verifiedHtml = blockHtml
        .replace(/https?:\/\/localhost:\d+(\/(?:project|services|certificate|blog)\/)/gi, '$1')
        .replace(/href=["'](\/(?:project|services|certificate|blog)\/[^"'\s]+)["']/gi, (_full, relUrl: string) => {
          const cleanUrl = relUrl.replace(/\/+$/, '');
          if (validInternalUrls.has(cleanUrl)) {
            verifiedLinksCount += 1;
            return `href="${cleanUrl}"`;
          }
          const prefix = `/${cleanUrl.split('/')[1]}/`;
          const candidateSlug = cleanUrl.slice(prefix.length).toLowerCase();
          let bestMatch: { url: string; score: number } | null = null;
          for (const item of urlsBySlugToken) {
            if (!item.url.startsWith(prefix)) continue;
            const validSlug = item.url.slice(prefix.length).toLowerCase();
            if (validSlug.startsWith(candidateSlug) || candidateSlug.startsWith(validSlug)) {
              bestMatch = { url: item.url, score: 0.95 };
              break;
            }
            const sim = fuzzyTokenSimilarity(candidateSlug.replace(/-/g, ''), validSlug.replace(/-/g, '').slice(0, candidateSlug.length + 4));
            if (sim >= 0.72 && (!bestMatch || sim > bestMatch.score)) {
              bestMatch = { url: item.url, score: sim };
            }
          }
          if (bestMatch) {
            repairedLinks.push(`${cleanUrl} -> ${bestMatch.url}`);
            verifiedLinksCount += 1;
            return `href="${bestMatch.url}"`;
          }
          repairedLinks.push(`removed unverified href ${cleanUrl}`);
          return `href="#"`;
        });
      text = text.replace(`__CANVAS_HTML_BLOCK_${idx}__`, `<canvas-html>\n${verifiedHtml}\n</canvas-html>`);
    });
  }

  text = text.replace(/```[a-zA-Z0-9_-]*\s*```/g, '');
  text = text.replace(/\n{3,}/g, '\n\n').trim();
  const sanitizedReply = bookingTag ? `${text}\n\n${bookingTag}` : text;

  return { sanitizedReply, verifiedLinksCount, repairedLinks, hadRawHtml };
}

// ─── Structured Catalog & LangChain ReAct Tools + Middleware State ───────────

interface AgentMiddlewareState {
  collectedHits: VectorSearchHit[];
  selectedCardKeys: string[];
  queriedEntityTypes: Set<EntityType>;
  contactRequested: boolean;
}

function buildStructuredCatalogIndex(
  allDocs: Array<{ metadata: PortfolioDocMetadata }>
): string {
  const grouped = new Map<string, string[]>();
  const seen = new Set<string>();

  for (const d of allDocs) {
    const m = d.metadata;
    if ((m.chunkIndex ?? 0) !== 0) continue;
    if (m.entityType === 'skill' && m.entityId !== 'all-skills') continue;
    const entityKey = `${m.entityType}:${m.entityId}`;
    if (seen.has(entityKey)) continue;
    seen.add(entityKey);

    if (!grouped.has(m.entityType)) grouped.set(m.entityType, []);
    grouped.get(m.entityType)!.push(`[${entityKey}] ${m.title}`);
  }

  const lines: string[] = [];
  for (const [type, items] of grouped.entries()) {
    lines.push(`${type}(${items.length}): ${items.join(', ')}`);
  }
  return lines.join('\n');
}

function createPortfolioTools(
  config: RuntimeLLMConfig,
  mwState: AgentMiddlewareState,
  onThinking?: (step: ThinkingStep) => void
) {
  const filterAndSearchTool = tool(
    async ({ query, entityTypes, category, featuredOnly, tag, limit }) => {
      const types = entityTypes?.filter((t): t is EntityType => t !== 'all') as EntityType[] | undefined;
      if (types && types.length > 0) {
        types.forEach((t) => mwState.queriedEntityTypes.add(t));
      }

      const maxResults = Math.min(Math.max(limit ?? 10, 1), 15);
      const qClean = (query || '').trim();
      const isCatalogList = !qClean || qClean === '*' || qClean.toLowerCase() === 'all';

      onThinking?.({
        title: 'ReAct Middleware: Filter & Search',
        description: isCatalogList
          ? `Filtering portfolio entities (${types?.join(', ') || 'all types'})...`
          : `Searching & filtering "${qClean.slice(0, 50)}" (${types?.join(', ') || 'all'})...`,
        status: 'in_progress',
        thoughts: [
          `Action: filter_and_search_portfolio(types=${JSON.stringify(types || ['all'])}, query="${qClean}", category="${category || ''}", limit=${maxResults})`,
        ],
      });

      let { store } = await getPortfolioVectorStore(false);
      if (typeof store.filterEntities !== 'function') {
        ({ store } = await getPortfolioVectorStore(true));
      }
      let docs: Array<{ pageContent: string; metadata: PortfolioDocMetadata; score?: number }> = [];

      if (isCatalogList) {
        docs = store
          .filterEntities({
            entityType: types && types.length > 0 ? types : undefined,
            category,
            featuredOnly,
            tag,
            limit: maxResults,
          })
          .map((d) => ({ pageContent: d.pageContent, metadata: d.metadata, score: 1.0 }));
      } else {
        const hits = await store.hybridSearch(qClean, {
          k: maxResults,
          filter: {
            entityType: types && types.length > 0 ? types : undefined,
            category,
            featuredOnly,
            tag,
          },
        });
        docs = hits.map((h) => ({
          pageContent: h.document.pageContent,
          metadata: h.document.metadata,
          score: h.combinedScore,
        }));
        for (const h of hits) {
          if (!mwState.collectedHits.some((e) => e.document.metadata.docId === h.document.metadata.docId)) {
            mwState.collectedHits.push(h);
          }
        }
      }

      if (isCatalogList) {
        for (const d of docs) {
          if (!mwState.collectedHits.some((e) => e.document.metadata.docId === d.metadata.docId)) {
            mwState.collectedHits.push({
              document: d as any,
              vectorScore: 1,
              lexicalScore: 1,
              combinedScore: 1,
            });
          }
        }
      }

      const formatted = docs.length
        ? docs
            .map((d, i) => {
              const m = d.metadata;
              const entityKey = `${m.entityType}:${m.entityId}`;
              const stack = m.tags?.length ? ` | stack=${m.tags.slice(0, 6).join(', ')}` : '';
              const live = m.externalLink ? ` | live=${m.externalLink}` : '';
              const gh = m.githubLink ? ` | github=${normalizeGithubUrl(m.githubLink)}` : '';
              const price = m.price ? ` | price=${m.price}` : '';
              const img = m.image && !m.image.startsWith('data:') ? ` | image=${m.image}` : '';
              const summaryText = (m.summary || compressChunkForLLM(d.pageContent, 180)).replace(/\s+/g, ' ').slice(0, 180);
              return `[${i + 1}] ${entityKey} | ${m.title} | url=${m.url || 'N/A'}${stack}${live}${gh}${price}${img}\nSummary: ${summaryText}`;
            })
            .join('\n')
        : 'No matching entities found for that filter.';

      onThinking?.({
        title: 'ReAct Middleware: Filter & Search',
        description: `✓ Filtered ${docs.length} verified record(s) (${types?.join(', ') || 'all'})`,
        status: 'complete',
        thoughts: [
          `Matched keys: ${docs.map((d) => `${d.metadata.entityType}:${d.metadata.title}`).slice(0, 8).join(', ') || 'none'}`,
        ],
      });

      return formatted;
    },
    {
      name: 'filter_and_search_portfolio',
      description:
        'Filter and retrieve portfolio records by entityTypes, category, tag, featuredOnly, or semantic query. Pass empty query "" with entityTypes=["project"] to retrieve ALL projects cleanly.',
      schema: z.object({
        query: z.string().optional().describe('Optional search query. Leave empty "" to list all entities matching entityTypes.'),
        entityTypes: z
          .array(z.enum(['all', 'project', 'service', 'skill', 'certificate', 'testimonial', 'timeline', 'document', 'profile']))
          .optional()
          .describe('Strict entity type filter (e.g. ["project"] for projects only, ["service"] for services only).'),
        category: z.string().optional().describe('Optional category filter.'),
        featuredOnly: z.boolean().optional().describe('Only return featured items.'),
        tag: z.string().optional().describe('Optional tech stack or skill tag filter.'),
        limit: z.number().optional().describe('Max records to return (default 10, max 15).'),
      }),
    }
  );

  const deepDetailsTool = tool(
    async ({ entityKeys }) => {
      let { store } = await getPortfolioVectorStore(false);
      if (typeof store.getEntityChunks !== 'function') {
        ({ store } = await getPortfolioVectorStore(true));
      }
      const outputs: string[] = [];
      for (const key of entityKeys.slice(0, 3)) {
        const chunks = store.getEntityChunks(key, 3);
        for (const c of chunks) {
          if (!mwState.collectedHits.some((e) => e.document.metadata.docId === c.metadata.docId)) {
            mwState.collectedHits.push({
              document: c,
              vectorScore: 1,
              lexicalScore: 1,
              combinedScore: 1.1,
            });
          }
          outputs.push(`[${key} | source=${c.metadata.documentationUrl || c.metadata.url || ''} | chunk=${c.metadata.chunkIndex ?? 0}]\n${compressChunkForLLM(c.pageContent, 850)}`);
        }
      }
      return outputs.length > 0 ? outputs.join('\n\n---\n\n') : 'No detailed chunks found for those entityKeys.';
    },
    {
      name: 'get_entity_deep_details',
      description:
        'Fetch full architecture, README highlights, pricing plans, and FAQs for specific entityKeys (e.g. ["project:id"]).',
      schema: z.object({
        entityKeys: z.array(z.string()).describe('List of entityKeys like ["project:abc123"].'),
      }),
    }
  );

  const selectUiCardsTool = tool(
    async ({ entityKeys }) => {
      mwState.selectedCardKeys = Array.from(new Set(entityKeys.map((k) => k.trim()).filter(Boolean))).slice(0, 6);
      onThinking?.({
        title: 'Agent Card Selection Middleware',
        description: `✓ Selected ${mwState.selectedCardKeys.length} UI card(s) matching user need`,
        status: 'complete',
        thoughts: [`Selected cards: ${mwState.selectedCardKeys.join(', ') || 'none'}`],
      });
      return `UI cards locked to: ${mwState.selectedCardKeys.join(', ') || 'none'}`;
    },
    {
      name: 'select_ui_cards',
      description:
        'Explicitly select which verified entityKeys (projects, services, or certificates) should render as interactive UI cards below your response. Only pass items directly relevant to the user request.',
      schema: z.object({
        entityKeys: z.array(z.string()).describe('Exact entityKeys to display as UI cards, e.g. ["project:id1", "project:id2"].'),
      }),
    }
  );

  const contactProfileTool = tool(
    async () => {
      mwState.contactRequested = true;
      const socials = config.socialLinks.map((s) => `- ${s.platform}: ${s.url}`).join('\n');
      return [
        `Owner Name: ${config.ownerName}`,
        `Role: ${config.ownerTitle}`,
        `Email: ${config.email}`,
        `Business Hotline / Phone / WhatsApp: ${config.phone}`,
        `Location: ${config.location}`,
        `Availability: ${config.availability}`,
        socials ? `Social Links:\n${socials}` : '',
      ]
        .filter(Boolean)
        .join('\n');
    },
    {
      name: 'get_contact_and_availability',
      description:
        'Retrieve verified public contact details (email, phone hotline, location, availability, social links) for Ganesha Raut.',
      schema: z.object({}),
    }
  );

  return [filterAndSearchTool, deepDetailsTool, contactProfileTool];
}

// ─── Agent-Controlled Card & Grounding Middleware ────────────────────────────

function resolveCardsViaMiddleware(
  mwState: AgentMiddlewareState,
  finalReply: string,
  message: string,
  history: AgentHistoryItem[],
  allDocs: Array<{ metadata: PortfolioDocMetadata; pageContent: string }>,
  config: RuntimeLLMConfig,
  namedProjects: PortfolioDocMetadata[]
): CardData[] {
  if (isSimpleGreeting(message) || isBookingFlowMessage(message, history)) {
    return [];
  }

  const cards: CardData[] = [];
  const seen = new Set<string>();

  const pushMetaAsCard = (m: PortfolioDocMetadata, snippet?: string) => {
    const key = `${m.entityType}:${m.entityId}`;
    if (seen.has(key)) return;
    if (m.entityType !== 'project' && m.entityType !== 'service' && m.entityType !== 'certificate') return;
    seen.add(key);

    cards.push({
      type: m.entityType,
      id: m.entityId,
      title: m.title,
      description: m.summary || (snippet ? extractDescription(snippet) : undefined),
      category: m.category,
      documentationUrl: m.entityType === 'project'
        ? allDocs.find(({ metadata }) => metadata.entityType === 'project' && metadata.entityId === m.entityId && metadata.documentationUrl)?.metadata.documentationUrl
        : undefined,
      image: m.image,
      tags: m.tags?.slice(0, 5),
      link: m.url,
      externalLink: m.externalLink,
      githubLink: normalizeGithubUrl(m.githubLink),
      issuer: m.issuer,
      date: m.date,
      price: m.price,
      features: m.features?.slice(0, 4),
      badge: m.badge,
    });
  };

  if (namedProjects.length) {
    namedProjects.forEach((project) => pushMetaAsCard(project));
    return cards;
  }

  // 1. If the ReAct agent invoked get_contact_and_availability, attach consultation card
  if (mwState.contactRequested && mwState.selectedCardKeys.length === 0) {
    cards.push({
      type: 'service',
      id: 'book-meeting',
      title: 'Schedule a Consultation',
      description: 'Book a 30-minute discovery session to align on project scope, timeline, and architecture.',
      price: 'Free',
      features: ['30-minute discovery call', 'Architecture & scope review', 'Custom estimate'],
      link: config.email ? `mailto:${config.email}` : '#contact',
    });
    return cards;
  }

  // 2. Primary path: ReAct agent explicitly selected cards via `select_ui_cards` tool
  if (mwState.selectedCardKeys.length > 0) {
    for (const key of mwState.selectedCardKeys) {
      const docMatch =
        allDocs.find(
          (d) => `${d.metadata.entityType}:${d.metadata.entityId}` === key && (d.metadata.chunkIndex ?? 0) === 0
        ) ||
        allDocs.find((d) => `${d.metadata.entityType}:${d.metadata.entityId}` === key);
      if (docMatch) {
        pushMetaAsCard(docMatch.metadata, docMatch.pageContent);
      }
      if (cards.length >= 6) break;
    }
    if (cards.length > 0) return cards;
  }

  // 3. Post-reply Middleware fallback: infer cards strictly from verified links/titles the agent wrote in `finalReply`,
  //    scoped to `mwState.queriedEntityTypes` when the agent filtered types (zero hardcoded word regexes!).
  const replyLower = finalReply.toLowerCase();
  const allowedTypes = mwState.queriedEntityTypes.size > 0 ? mwState.queriedEntityTypes : null;

  for (const d of allDocs) {
    const m = d.metadata;
    if ((m.chunkIndex ?? 0) !== 0) continue;
    if (m.entityType !== 'project' && m.entityType !== 'service' && m.entityType !== 'certificate') continue;
    if (allowedTypes && !allowedTypes.has(m.entityType)) continue;

    const urlMentioned = Boolean(m.url && replyLower.includes(m.url.toLowerCase()));
    const titleMentioned = m.title.length >= 4 && replyLower.includes(m.title.toLowerCase());
    if (urlMentioned || titleMentioned) {
      pushMetaAsCard(m, d.pageContent);
      if (cards.length >= 6) break;
    }
  }
  if (cards.length > 0) return cards;

  // 4. Last-resort offline fallback: top retrieved hits scoped to queriedEntityTypes
  const topHitScore = mwState.collectedHits[0]?.combinedScore ?? 0;
  const minCardScore = Math.max(0.28, topHitScore * 0.56);
  for (const hit of mwState.collectedHits) {
    if (allowedTypes && !allowedTypes.has(hit.document.metadata.entityType)) continue;
    if (hit.combinedScore < minCardScore) continue;
    pushMetaAsCard(hit.document.metadata, hit.document.pageContent);
    if (cards.length >= 5) break;
  }

  return cards;
}

function extractDescription(content: string): string {
  const clean = stripHtmlToMarkdown(content);
  const match = /(?:Description|Summary):\s*(.+)/i.exec(clean);
  if (match?.[1]) return match[1].trim().slice(0, 180);
  const lines = clean
    .split('\n')
    .map((l) => l.trim())
    .filter(
      (l) =>
        l &&
        !l.startsWith('#') &&
        !l.startsWith('Details Page URL') &&
        !/^Project:\s+.*Architecture\s*&/i.test(l)
    );
  return (lines[0] || '').slice(0, 180);
}

// ─── Z-AI SDK Helper ─────────────────────────────────────────────────────────

let _zaiSingleton: any = null;
async function callZaiFallback(systemPrompt: string, history: AgentHistoryItem[], message: string): Promise<string> {
  try {
    if (!_zaiSingleton) {
      const ZAI = (await import('z-ai-web-dev-sdk')).default;
      _zaiSingleton = await ZAI.create();
    }
    const messages = [
      { role: 'system', content: systemPrompt },
      ...history.slice(-6).map((h) => ({ role: h.role, content: h.content })),
      { role: 'user', content: message },
    ];
    const result = await _zaiSingleton.chat.completions.create({
      messages,
      thinking: { type: 'disabled' },
    });
    return result.choices?.[0]?.message?.content?.trim() || '';
  } catch {
    return '';
  }
}

// ─── Offline / Deterministic Vector-Grounded Synthesizer ─────────────────────

function explainPortfolioFact(
  item: { issuer?: string; price?: string; tags?: string[] },
  language: ChatLanguage
): string {
  const copy = CHAT_COPY[language];
  if (item.issuer) return copy.issuedBy(item.issuer);
  if (item.price) return copy.price(item.price);
  const tags = item.tags?.slice(0, 3);
  return tags?.length ? copy.uses(tags.join(', ')) : '';
}

function synthesizeGroundedFallback(
  message: string,
  hits: VectorSearchHit[],
  config: RuntimeLLMConfig,
  mode: AssistantMode,
  language: ChatLanguage,
  allowedTypes?: Set<EntityType>
): string {
  const lower = message.toLowerCase();
  const copy = CHAT_COPY[language];

  if (isSimpleGreeting(message)) {
    const greetings: Record<string, string> = {
      english: `Hello! I'm **${config.ownerName}**'s AI ${mode === 'secretary' ? 'Personal Secretary' : 'Portfolio Assistant'}. I can answer questions from the portfolio knowledge base (projects, tech stack, pricing, certificates, blogs) or help schedule a consultation. How can I assist you today?`,
      hindi: `नमस्ते! मैं **${config.ownerName}** का AI ${mode === 'secretary' ? 'पर्सनल सेक्रेटरी' : 'पोर्टफोलियो असिस्टेंट'} हूँ। मैं आपको प्रोजेक्ट्स, स्किल्स, सर्विसेज, प्राइसिंग या अपॉइंटमेंट बुकिंग में मदद कर सकता हूँ। बताइए, आप क्या जानना चाहते हैं?`,
      marathi: `नमस्कार! मी **${config.ownerName}** यांचा AI ${mode === 'secretary' ? 'पर्सनल सेक्रेटरी' : 'पोर्टफोलियो असिस्टंट'} आहे. मी तुम्हाला प्रोजेक्ट्स, स्किल्स, सर्व्हिसेस, किंमती किंवा मीटिंग बुक करण्याबाबत मदत करू शकतो. आज मी तुम्हाला कशी मदत करू?`,
      marathish: `Namaskar! Mi **${config.ownerName}** cha AI ${mode === 'secretary' ? 'Personal Secretary' : 'Portfolio Assistant'} boltoy. Tumhala projects, tech stack, services pricing ki consultation booking baddal kay mahiti pahije?`,
    };
    return greetings[language.toLowerCase()] || greetings.english;
  }

  if (/\b(contact|phone|mobile|number|call|whatsapp|email|gmail|reach|sampark)\b|संपर्क|ईमेल|फ़ोन|फोन/.test(lower)) {
    return copy.contactAnswer(config.ownerName, config.phone, config.email);
  }

  const typeScoped = allowedTypes && allowedTypes.size > 0
    ? hits.filter((h) => allowedTypes.has(h.document.metadata.entityType))
    : hits;
  const topScore = typeScoped[0]?.combinedScore ?? 0;
  const scopedHits = typeScoped
    .filter((h) => h.combinedScore >= Math.max(0.22, topScore * 0.45))
    .slice(0, 6);

  if (scopedHits.length === 0) {
    return copy.noMatch;
  }

  const StructuredEntitySchema = z.object({
    key: z.string(),
    title: z.string(),
    entityType: z.string(),
    category: z.string(),
    price: z.string().optional(),
    issuer: z.string().optional(),
    documentationUrl: z.string().optional(),
    image: z.string().optional(),
    url: z.string().optional(),
    liveUrl: z.string().optional(),
    githubUrl: z.string().optional(),
    techStack: z.array(z.string()),
    summary: z.string(),
    highlights: z.array(z.string()),
  });
  type StructuredEntity = z.infer<typeof StructuredEntitySchema>;

  const uniqueEntities = new Map<string, StructuredEntity>();
  for (const h of scopedHits) {
    const m = h.document.metadata;
    const key = `${m.entityType}:${m.entityId}`;
    const cleaned = stripHtmlToMarkdown(h.document.pageContent).replace(/```[a-zA-Z0-9_-]*\s*```/g, '');
    const lines = cleaned
      .split('\n')
      .map((l) => l.replace(/^[-*•#>\s]+/, '').trim())
      .filter((l) => l && !/^Details Page URL:/i.test(l) && !/^Project:\s+.*Architecture\s*&/i.test(l));

    if (!uniqueEntities.has(key)) {
      const parsed = StructuredEntitySchema.parse({
        key,
        title: m.title,
        entityType: m.entityType,
        category: m.category || m.entityType,
        price: m.price || undefined,
        issuer: m.issuer,
        documentationUrl: m.documentationUrl,
        image: m.image || undefined,
        url: m.url || undefined,
        liveUrl: m.externalLink || undefined,
        githubUrl: normalizeGithubUrl(m.githubLink),
        techStack: (m.tags || []).slice(0, 6),
        summary: m.summary || lines.find((l) => !/^(Category|Featured|Tech Stack|Live Demo|GitHub|Engagement):/i.test(l)) || '',
        highlights: (m.features && m.features.length > 0 ? m.features : lines.slice(0, 4)).slice(0, 4),
      });
      uniqueEntities.set(key, parsed);
    } else {
      const existing = uniqueEntities.get(key)!;
      existing.documentationUrl ||= m.documentationUrl;
      if (existing.highlights.length < 4) {
        existing.highlights.push(...lines.slice(0, 2));
      }
    }
  }

  const items = Array.from(uniqueEntities.values());
  const wantsCanvas = /architectur|diagram|flowchart|gallery|आर्किटेक्चर|आकृती|आरेख/.test(lower)
    || (asksForProjectComparison(message) && items.some((item) => item.entityType !== 'project'));
  const htmlCanvas = wantsCanvas ? buildStructuredMiniWebsiteHtml(items, language) : '';

  const lang = language.toLowerCase();
  const followUps: Record<string, string> = {
    marathish:
      mode === 'secretary'
        ? `Tumhala yapaiki kontya service sathi consultation / meeting book karaychi ahe ka?`
        : `Tumhala yapaiki kontya project cha deep architecture ki live demo pahaycha ahe ka?`,
    marathi: `तुम्हाला यापैकी कोणत्या प्रोजेक्ट किंवा सेवेबद्दल अधिक माहिती हवी आहे का?`,
    hindi: `क्या आप इनमें से किसी प्रोजेक्ट या सर्विस के बारे में और विस्तार से जानना चाहेंगे?`,
    english:
      mode === 'secretary'
        ? `Would you like me to schedule a consultation for any of these?`
        : `Would you like deeper architectural details on any specific item above?`,
  };

  const names = items.slice(0, 4).map((item) => item.title).join(', ');
  const isProjectComparison = asksForProjectComparison(message) && items.length >= 2 && items.every((item) => item.entityType === 'project');
  const overview = isProjectComparison ? PROJECT_SHOWCASE_COPY[language].comparisonIntro(names) : copy.overview(names);
  const descriptions = items.slice(0, 3).flatMap((item) => {
    const explanation = (language === 'english' && item.summary.slice(0, 200))
      || explainPortfolioFact({ issuer: item.issuer, price: item.price, tags: item.techStack }, language);
    return explanation ? [`- **${item.title}** — ${explanation}`] : [];
  }).join('\n');
  const sourceCopy = PROJECT_SHOWCASE_COPY[language];
  const sources = items.filter((item) => item.entityType === 'project').slice(0, 3).flatMap((item) => {
    const links = [
      item.url && `[${copy.project}](${item.url})`,
      item.documentationUrl && `[${sourceCopy.readme}](${item.documentationUrl})`,
      item.liveUrl && /^https?:\/\//i.test(item.liveUrl) && `[${copy.live}](${item.liveUrl})`,
    ].filter(Boolean);
    return links.length ? [`- **${item.title}** — ${links.join(' · ')}`] : [];
  });
  const next = sources.length ? `**${sourceCopy.sources}**\n${sources.join('\n')}` : followUps[lang] || followUps.english;
  return [overview, descriptions, htmlCanvas, next].filter(Boolean).join('\n\n');
}

// ─── Structured Mini-Website Compiler Middleware (Zod-Typed) ────────────────

function buildStructuredMiniWebsiteHtml(
  items: Array<{
    key: string;
    title: string;
    entityType: string;
    category: string;
    price?: string;
    image?: string;
    url?: string;
    liveUrl?: string;
    githubUrl?: string;
    techStack: string[];
    summary: string;
    highlights: string[];
  }>,
  language: ChatLanguage
): string {
  const esc = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const uid = `ms-${Math.random().toString(36).slice(2, 8)}`;
  const types = Array.from(new Set(items.map((it) => it.entityType)));
  const copy = CHAT_COPY[language];
  const entityLabel = (type: string) =>
    type === 'project' || type === 'service' || type === 'certificate' ? copy[type] : type;

  const cardsHtml = items
    .map((it, idx) => {
      const accents = [
        'linear-gradient(90deg,#6366f1,#8b5cf6)',
        'linear-gradient(90deg,#06b6d4,#3b82f6)',
        'linear-gradient(90deg,#10b981,#14b8a6)',
        'linear-gradient(90deg,#f59e0b,#ec4899)',
      ];
      const tagsHtml = it.techStack
        .slice(0, 6)
        .map((t, ti) => `<span class="ms-tag ms-tag-${ti % 4}">${esc(t)}</span>`)
        .join('');
      const featsHtml = it.highlights
        .slice(0, 4)
        .map((f) => `<li>${esc(f.slice(0, 120))}</li>`)
        .join('');
      const linksHtml = [
        it.url ? `<a class="ms-btn ms-btn-p" href="${esc(it.url)}">${esc(copy.details)} ↗</a>` : '',
        it.liveUrl ? `<a class="ms-btn ms-btn-c" href="${esc(it.liveUrl)}">${esc(it.entityType === 'certificate' ? copy.verify : copy.live)}</a>` : '',
        it.githubUrl ? `<a class="ms-btn" href="${esc(it.githubUrl)}">GitHub</a>` : '',
      ]
        .filter(Boolean)
        .join('');

      return `
      <article class="ms-card" data-type="${esc(it.entityType)}" data-q="${esc(`${it.title} ${it.techStack.join(' ')} ${it.category}`.toLowerCase())}">
        <div class="ms-bar" style="background:${accents[idx % accents.length]}"></div>
        ${it.image ? `<img class="ms-img" data-image-key="${esc(it.key)}" alt="${esc(it.title)}" loading="lazy" hidden />` : ''}
        <div class="ms-body">
          <div class="ms-meta">
            <span class="ms-badge">${esc(entityLabel(it.entityType))}</span>
            ${it.price ? `<span class="ms-price">${esc(it.price)}</span>` : ''}
          </div>
          <h3 class="ms-title">${esc(it.title)}</h3>
          ${it.summary ? `<p class="ms-desc">${esc(it.summary.slice(0, 180))}</p>` : ''}
          ${tagsHtml ? `<div class="ms-tags">${tagsHtml}</div>` : ''}
          ${featsHtml ? `<details><summary class="ms-toggle">${esc(copy.highlights)}</summary><ul class="ms-feats">${featsHtml}</ul></details>` : ''}
          ${linksHtml ? `<div class="ms-actions">${linksHtml}</div>` : ''}
        </div>
      </article>`;
    })
    .join('\n');

  const filterBar =
    types.length > 1
      ? `<div class="ms-filters"><button type="button" class="ms-fbtn active" data-filter="all">${esc(copy.all)} (${items.length})</button>${types.map((t) => `<button type="button" class="ms-fbtn" data-filter="${esc(t)}">${esc(entityLabel(t))}</button>`).join('')}</div>`
      : '';

  return `<canvas-html>
<style>
  #${uid}{width:100%;box-sizing:border-box;font-family:Inter,system-ui,sans-serif;background:linear-gradient(145deg,#0f172a,#1e1b4b);color:#e2e8f0;border-radius:14px;padding:12px;border:1px solid rgba(129,140,248,.28)}
  #${uid} *,#${uid} *::before,#${uid} *::after{box-sizing:border-box}
  #${uid} .ms-hero{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;padding:10px 12px;border-radius:11px;background:linear-gradient(135deg,rgba(99,102,241,.28),rgba(6,182,212,.22));border:1px solid rgba(129,140,248,.35);margin-bottom:10px}
  #${uid} .ms-hero h2{margin:0;font-size:14px;font-weight:800;color:#f8fafc}
  #${uid} .ms-hero p{margin:2px 0 0;font-size:11px;color:#cbd5e1}
  #${uid} .ms-count{font-size:10px;font-weight:700;padding:3px 9px;border-radius:999px;background:rgba(16,185,129,.2);color:#6ee7b7;border:1px solid rgba(52,211,153,.35)}
  #${uid} .ms-insight{font-size:11px;line-height:1.45;color:#cbd5e1;background:rgba(15,23,42,.6);border-left:3px solid #38bdf8;padding:8px 10px;border-radius:0 8px 8px 0;margin-bottom:10px}
  #${uid} .ms-search{width:100%;padding:7px 10px;border-radius:9px;border:1px solid rgba(148,163,184,.3);background:rgba(15,23,42,.85);color:#f8fafc;font-size:11.5px;margin-bottom:10px;outline:none}
  #${uid} .ms-filters{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px}
  #${uid} .ms-fbtn{padding:4px 10px;border-radius:999px;border:1px solid rgba(148,163,184,.3);background:rgba(30,41,59,.8);color:#cbd5e1;font-size:10.5px;cursor:pointer;text-transform:capitalize}
  #${uid} .ms-fbtn.active{background:linear-gradient(90deg,#6366f1,#06b6d4);color:#fff;border-color:transparent;font-weight:700}
  #${uid} .ms-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:12px}
  #${uid} .ms-card{overflow:hidden;border-radius:12px;background:rgba(15,23,42,.88);border:1px solid rgba(148,163,184,.22);display:flex;flex-direction:column}
  #${uid} .ms-bar{height:3px;width:100%}
  #${uid} .ms-img{width:100%;aspect-ratio:16/9;object-fit:cover;object-position:top;border-bottom:1px solid rgba(148,163,184,.16)}
  #${uid} [data-type="certificate"] .ms-img{object-fit:contain;object-position:center}
  #${uid} .ms-body{padding:10px;display:flex;flex-direction:column;gap:6px;flex:1}
  #${uid} .ms-meta{display:flex;justify-content:space-between;align-items:center;gap:6px}
  #${uid} .ms-badge{font-size:9px;font-weight:700;text-transform:uppercase;letter-spacing:.04em;padding:2px 7px;border-radius:999px;background:rgba(99,102,241,.22);color:#a5b4fc;border:1px solid rgba(129,140,248,.3)}
  #${uid} .ms-price{font-size:11px;font-weight:800;color:#34d399}
  #${uid} .ms-title{margin:0;font-size:12.5px;font-weight:700;color:#f8fafc;line-height:1.3}
  #${uid} .ms-desc{margin:0;font-size:11px;color:#94a3b8;line-height:1.45}
  #${uid} .ms-tags{display:flex;flex-wrap:wrap;gap:4px}
  #${uid} .ms-tag{font-size:9.5px;padding:2px 6px;border-radius:6px;border:1px solid rgba(148,163,184,.25)}
  #${uid} .ms-tag-0{background:rgba(99,102,241,.18);color:#c7d2fe;border-color:rgba(129,140,248,.35)}
  #${uid} .ms-tag-1{background:rgba(6,182,212,.16);color:#67e8f9;border-color:rgba(34,211,238,.32)}
  #${uid} .ms-tag-2{background:rgba(16,185,129,.16);color:#6ee7b7;border-color:rgba(52,211,153,.32)}
  #${uid} .ms-tag-3{background:rgba(168,85,247,.18);color:#e9d5ff;border-color:rgba(192,132,252,.35)}
  #${uid} .ms-toggle{align-self:flex-start;background:none;border:none;color:#a78bfa;font-size:10.5px;font-weight:600;padding:0;cursor:pointer}
  #${uid} .ms-feats{margin:0;padding-left:15px;font-size:10.5px;color:#cbd5e1;line-height:1.45}
  #${uid} .ms-actions{display:flex;flex-wrap:wrap;gap:6px;margin-top:auto;padding-top:7px;border-top:1px solid rgba(148,163,184,.16)}
  #${uid} .ms-btn{font-size:10px;font-weight:600;padding:4px 9px;border-radius:7px;background:rgba(51,65,85,.75);color:#e2e8f0;text-decoration:none;border:1px solid rgba(148,163,184,.25)}
  #${uid} .ms-btn-p{background:linear-gradient(90deg,#6366f1,#8b5cf6);color:#fff;border-color:transparent}
  #${uid} .ms-btn-c{background:rgba(6,182,212,.18);color:#67e8f9;border-color:rgba(34,211,238,.35)}
</style>
<div id="${uid}">
  ${items.length > 1 ? `<input class="ms-search" type="search" aria-label="${esc(copy.search)}" placeholder="${esc(copy.search)}" />` : ''}
  ${filterBar}
  <div class="ms-grid">${cardsHtml}</div>
</div>
<script>
  (function(){
    var root = document.getElementById('${uid}');
    if(!root) return;
    var images = new Map((window.__PORTFOLIO_DATA__ || []).map(function(item){
      return [item.entityType + ':' + item.id, item.imageUrl];
    }));
    root.querySelectorAll('[data-image-key]').forEach(function(img){
      var src = images.get(img.getAttribute('data-image-key'));
      if (!src) return;
      img.addEventListener('error', function(){ img.hidden = true; }, { once: true });
      img.src = src;
      img.hidden = false;
    });
    var curT = 'all', curQ = '';
    function sync(){
      root.querySelectorAll('.ms-card').forEach(function(c){
        var okT = curT === 'all' || c.getAttribute('data-type') === curT;
        var okQ = !curQ || (c.getAttribute('data-q') || '').indexOf(curQ) !== -1;
        c.style.display = (okT && okQ) ? 'flex' : 'none';
      });
    }
    var inp = root.querySelector('.ms-search');
    if(inp) inp.addEventListener('input', function(e){ curQ = (e.target.value || '').toLowerCase().trim(); sync(); });
    root.querySelectorAll('.ms-fbtn').forEach(function(btn){
      btn.addEventListener('click', function(){
        curT = btn.getAttribute('data-filter') || 'all';
        root.querySelectorAll('.ms-fbtn').forEach(function(b){ b.classList.remove('active'); });
        btn.classList.add('active');
        sync();
      });
    });
  })();
</script>
</canvas-html>`;
}

function buildVerifiedArtifactData(
  mwState: AgentMiddlewareState,
  allStoreDocs: Array<{ metadata: PortfolioDocMetadata; pageContent: string }>,
  artifact?: ArtifactData | null
): StructuredArtifactItem[] {
  const allowed = mwState.queriedEntityTypes;
  const seen = new Set<string>();
  const items: StructuredArtifactItem[] = [];

  const getArchSnippet = (entityType: string, entityId: string): string | null => {
    const readmeDoc = allStoreDocs.find(
      (d) =>
        d.metadata.entityType === entityType &&
        d.metadata.entityId === entityId &&
        (d.metadata.chunkIndex ?? 0) > 0
    );
    if (!readmeDoc) return null;
    return compressChunkForLLM(readmeDoc.pageContent, 320) || null;
  };

  const pushDoc = (m: PortfolioDocMetadata, pageContent: string) => {
    const key = `${m.entityType}:${m.entityId}`;
    if (seen.has(key)) return;
    seen.add(key);

    const safeImg = m.image || null;
    items.push({
      id: m.entityId,
      entityType: m.entityType,
      title: m.title,
      description: String(m.summary || compressChunkForLLM(pageContent, 200) || ''),
      category: m.category || m.entityType,
      techStack: Array.isArray(m.tags) ? m.tags.slice(0, 8) : [],
      imageUrl: safeImg,
      image: safeImg || undefined,
      liveUrl: m.externalLink || null,
      githubUrl: normalizeGithubUrl(m.githubLink) || null,
      detailsUrl: m.url || null,
      url: m.url || undefined,
      price: m.price || undefined,
      issuer: m.issuer || undefined,
      date: m.date || undefined,
      features: Array.isArray(m.features) ? m.features.slice(0, 6) : [],
      architecture: getArchSnippet(m.entityType, m.entityId),
    });
  };

  for (const h of mwState.collectedHits) {
    if (allowed.size > 0 && !allowed.has(h.document.metadata.entityType)) continue;
    pushDoc(h.document.metadata, h.document.pageContent);
    if (items.length >= 12) break;
  }

  // Hydrate verified primary entities if agent generated a portfolio artifact without calling tools
  if (items.length === 0 && artifact && artifact.type !== 'calculator') {
    for (const d of allStoreDocs) {
      if ((d.metadata.chunkIndex ?? 0) !== 0) continue;
      if (!['project', 'service', 'certificate'].includes(d.metadata.entityType)) continue;
      if (allowed.size > 0 && !allowed.has(d.metadata.entityType)) continue;
      pushDoc(d.metadata, d.pageContent);
      if (items.length >= 12) break;
    }
  }

  return items;
}

function ensureWebpageCanvasMiddleware(
  reply: string,
  mwState: AgentMiddlewareState,
  language: ChatLanguage
): string {
  if (/<canvas-html>[\s\S]*?<\/canvas-html>/i.test(reply)) return reply;
  if (mwState.collectedHits.length === 0) return reply;

  const allowed = mwState.queriedEntityTypes;
  const seen = new Set<string>();
  const items: Array<{
    key: string;
    title: string;
    entityType: string;
    category: string;
    price?: string;
    image?: string;
    url?: string;
    liveUrl?: string;
    githubUrl?: string;
    techStack: string[];
    summary: string;
    highlights: string[];
  }> = [];

  for (const h of mwState.collectedHits) {
    const m = h.document.metadata;
    if (allowed.size > 0 && !allowed.has(m.entityType)) continue;
    const key = `${m.entityType}:${m.entityId}`;
    if (seen.has(key)) continue;
    seen.add(key);
    items.push({
      key,
      title: m.title,
      entityType: m.entityType,
      category: m.category || m.entityType,
      price: m.price || undefined,
      image: m.image || undefined,
      url: m.url || undefined,
      liveUrl: m.externalLink || undefined,
      githubUrl: normalizeGithubUrl(m.githubLink),
      techStack: (m.tags || []).slice(0, 6),
      summary: m.summary || compressChunkForLLM(h.document.pageContent, 160),
      highlights: (m.features || []).slice(0, 4),
    });
    if (items.length >= 8) break;
  }

  if (items.length === 0) return reply;
  return `${reply}\n\n${buildStructuredMiniWebsiteHtml(items, language)}`;
}

// ─── Main LangChain ReAct + Vector RAG Orchestrator ──────────────────────────

export async function runPortfolioChatTurn(
  req: ChatTurnRequest,
  callbacks: StreamCallbacks = {}
): Promise<ChatTurnResult> {
  const mode: AssistantMode = req.mode === 'secretary' ? 'secretary' : 'assistant';
  const language = normalizeChatLanguage(req.language);
  const history = Array.isArray(req.history) ? req.history : [];
  const thinkingSteps: ThinkingStep[] = [];

  const emitThinking = (step: ThinkingStep) => {
    const idx = thinkingSteps.findIndex((s) => s.title === step.title);
    if (idx >= 0) thinkingSteps[idx] = step;
    else thinkingSteps.push(step);
    callbacks.onThinking?.(step);
  };

  // Step 1: Load config & warm vector index
  emitThinking({
    title: 'Vector Database Retrieval',
    description: 'Querying full-site LangChain vector index...',
    status: 'in_progress',
    thoughts: [
      `Mode: ${mode.toUpperCase()} | Language: ${language}`,
      'Checking hybrid vector store index across projects, services, skills, certs, timeline, blogs & profile...',
    ],
  });

  const [config, vectorState] = await Promise.all([
    loadRuntimeConfig(),
    getPortfolioVectorStore(false),
  ]);

  const isGreeting = isSimpleGreeting(req.message);
  const isBookingMsg = isBookingFlowMessage(req.message, history);

  // Check zero-token response cache (scoped by provider/endpoint/model so Admin changes apply immediately)
  const cacheKey = `v19-project-showcase:${config.provider}:${config.baseUrl}:${config.model}:${vectorState.stats.corpusHash}:${mode}:${language}:${req.activeArtifact?.id || 'none'}:${req.activeArtifact?.version || 0}:${req.message.trim().toLowerCase()}`;
  if (history.length === 0 && !isBookingMsg && !req.activeArtifact) {
    const cached = getResponseCache().get(cacheKey);
    if (cached && Date.now() - cached.ts < 10 * 60_000) {
      if (callbacks.onThinking) {
        for (const step of cached.result.thinking) callbacks.onThinking(step);
      }
      if (callbacks.onToken && cached.result.reply) {
        callbacks.onToken(cached.result.reply);
      }
      if (callbacks.onArtifact && cached.result.artifact) {
        callbacks.onArtifact(cached.result.artifact);
      }
      return {
        ...cached.result,
        tokenMetrics: {
          ...cached.result.tokenMetrics,
          ragInputTokens: 0,
          cacheHit: true,
        },
      };
    }
  }

  const allStoreDocs = vectorState.store.getAllDocuments();
  const query = req.message.toLowerCase();
  const namedProjectMatches = isGreeting || isBookingMsg ? [] : allStoreDocs
    .filter(({ metadata }) => metadata.entityType === 'project' && (metadata.chunkIndex ?? 0) === 0)
    .map(({ metadata }) => ({
      metadata,
      position: query.indexOf(metadata.title.trim().toLowerCase()),
    }))
    .filter(({ metadata, position }) => metadata.title.trim().length >= 4 && position >= 0)
    .sort((a, b) => a.position - b.position || b.metadata.title.length - a.metadata.title.length);
  const namedProjects = namedProjectMatches
    .filter((match, index) => !namedProjectMatches.slice(0, index).some((earlier) =>
      earlier.position + earlier.metadata.title.trim().length > match.position))
    .slice(0, 6)
    .map(({ metadata }) => metadata);
  const projectComparisonRequested = asksForProjectComparison(req.message);
  const stats = vectorState.stats;
  const fullDbChars = allStoreDocs.reduce((sum, d) => sum + d.pageContent.length, 0);
  const fullDbBaselineTokens = Math.max(1, Math.ceil((2200 + fullDbChars) / 3.6));

  const mwState: AgentMiddlewareState = {
    collectedHits: [],
    selectedCardKeys: [],
    queriedEntityTypes: new Set<EntityType>(),
    contactRequested: false,
  };

  const catalogIndex = isGreeting ? '' : buildStructuredCatalogIndex(allStoreDocs);

  const reactSystemPrompt = buildProfessionalSystemPrompt(
    {
      ownerName: config.ownerName,
      ownerTitle: config.ownerTitle,
      email: config.email,
      phone: config.phone,
      location: config.location,
      availability: config.availability,
      language,
      mode,
      catalogIndex,
      customSystemPrompt: config.customSystemPrompt,
      activeArtifact: req.activeArtifact,
    },
    { includeToolGuidance: !isGreeting }
  );

  // Lazy RAG fallback context (strictly respects any entityTypes already chosen by the ReAct agent)
  let fallbackRagSystemPrompt: string | null = null;
  const ensureFallbackRagPrompt = async (): Promise<string> => {
    if (fallbackRagSystemPrompt) return fallbackRagSystemPrompt;
    const agentTypes = mwState.queriedEntityTypes.size > 0
      ? Array.from(mwState.queriedEntityTypes)
      : undefined;
    const activeTypes = agentTypes || inferEntityFilter(req.message) ||
      (projectComparisonRequested && /\bprojects?\b|प्रोजेक्ट|परियोजना/i.test(req.message) ? ['project' as const] : undefined);

    if (agentTypes) {
      mwState.collectedHits = mwState.collectedHits.filter((h) =>
        mwState.queriedEntityTypes.has(h.document.metadata.entityType)
      );
    }

    if (namedProjects.length) {
      mwState.collectedHits = namedProjects.slice(0, 3).flatMap((project) =>
        vectorState.store.getEntityChunks(`project:${project.entityId}`, 2).map((document) => ({
          document, vectorScore: 1, lexicalScore: 1, combinedScore: 1,
        }))
      );
      mwState.queriedEntityTypes = new Set(['project']);
    } else if (!isGreeting && mwState.collectedHits.length === 0) {
      const { hits } = await searchPortfolioVectorDB(req.message, { k: 6, entityType: activeTypes });
      if (activeTypes && (hits[0]?.combinedScore ?? 0) < 0.22) {
        const filteredDocs = vectorState.store.filterEntities({ entityType: activeTypes, limit: 8 });
        for (const d of filteredDocs) {
          mwState.collectedHits.push({
            document: d,
            vectorScore: 1,
            lexicalScore: 1,
            combinedScore: 1,
          });
        }
      } else {
        mwState.collectedHits.push(...hits);
      }
    }
    const topHits = mwState.collectedHits.slice(0, 6);
    const contextText = topHits
      .map((h) => {
        const m = h.document.metadata;
        return `[${m.entityType}:${m.entityId} | source=${m.documentationUrl || m.url || 'N/A'}]\n${compressChunkForLLM(h.document.pageContent, 750)}`;
      })
      .join('\n---\n');

    fallbackRagSystemPrompt = buildProfessionalSystemPrompt(
      {
        ownerName: config.ownerName,
        ownerTitle: config.ownerTitle,
        email: config.email,
        phone: config.phone,
        location: config.location,
        availability: config.availability,
        language,
        mode,
        catalogIndex,
        preRetrievedContext: contextText,
        customSystemPrompt: config.customSystemPrompt,
        activeArtifact: req.activeArtifact,
      },
      { includeToolGuidance: false }
    );
    return fallbackRagSystemPrompt;
  };

  const historyText = history.slice(-4).map((m) => m.content.slice(0, 350)).join(' ');
  const ragInputTokens = estimateTokensApprox(reactSystemPrompt + historyText + req.message);
  const savedTokens = Math.max(0, fullDbBaselineTokens - ragInputTokens);
  const savingsPercent =
    fullDbBaselineTokens > 0 ? Math.round((savedTokens / fullDbBaselineTokens) * 100) : 0;

  emitThinking({
    title: 'Vector Database Retrieval',
    description: `✓ Structured catalog ready (${stats.documentCount} entities / ${stats.chunkCount} chunks, ~${ragInputTokens} tokens vs ~${fullDbBaselineTokens} full-DB, ${savingsPercent}% saved)`,
    status: 'complete',
    thoughts: [
      `Source: ${stats.source} | Entities: ${stats.documentCount} | Corpus Hash: ${stats.corpusHash}`,
      isGreeting
        ? 'Greeting turn — skipping heavy retrieval'
        : 'ReAct Agent + Middleware armed with structured filter, deep-detail, and UI-card selection tools',
    ],
  });

  let reply = '';
  let provider: ChatTurnResult['provider'] = 'langchain-vector-fallback';
  let modelUsed = 'vector-synthesizer';

  // Step 2: Run LangChain ReAct Agent with Custom Endpoint / OpenAI / Groq routing
  const useOpenAICompat =
    Boolean(config.baseUrl) ||
    config.provider === 'openai' ||
    config.provider === 'custom' ||
    (!config.apiKey && Boolean(process.env.OPENAI_API_KEY));
  const hasExternalLLM = Boolean((config.apiKey && config.apiKey.trim()) || config.baseUrl);
  const signal = callbacks.signal;
  const preview = callbacks.onPreview ? createChatPreview(callbacks.onPreview) : null;

  const extractContent = (msg: { content: unknown } | undefined): string => {
    if (!msg) return '';
    if (typeof msg.content === 'string') return msg.content.trim();
    if (Array.isArray(msg.content)) {
      return msg.content.map((c: any) => (typeof c === 'string' ? c : c?.text || '')).join('').trim();
    }
    return '';
  };

  const makeChatModel = (modelName: string) =>
    useOpenAICompat
      ? new ChatOpenAI({
          apiKey: config.apiKey || 'custom-endpoint-key',
          model: modelName,
          configuration: config.baseUrl ? { baseURL: config.baseUrl } : undefined,
          temperature: mode === 'secretary' ? 0.3 : 0.35,
          maxTokens: 4096,
          maxRetries: preview ? 0 : undefined,
        })
      : new ChatGroq({
          apiKey: config.apiKey,
          model: modelName,
          temperature: mode === 'secretary' ? 0.3 : 0.35,
          maxTokens: 4096,
          maxRetries: preview ? 0 : undefined,
        });

  if (hasExternalLLM) {
    const lcMessages = [
      ...history
        .slice(-4)
        .map((m) =>
          m.role === 'assistant'
            ? new AIMessage(m.content.slice(0, 350))
            : new HumanMessage(m.content.slice(0, 350))
        ),
      new HumanMessage(req.message),
    ];

    const allCandidates = useOpenAICompat
      ? [config.model || 'gpt-4o-mini']
      : await discoverGroqCandidateModels(config.apiKey, config.model || 'openai/gpt-oss-120b');

    const orderedModels = [
      ...allCandidates.filter((m) => isModelWithinBudget(m, ragInputTokens + 750)),
      ...allCandidates.filter((m) => !isModelWithinBudget(m, ragInputTokens + 750)),
    ];

    const endpointLabel = config.baseUrl
      ? `Custom (${new URL(config.baseUrl).hostname})`
      : useOpenAICompat
        ? 'OpenAI'
        : 'Groq';

    emitThinking({
      title: 'Thinking & Grounded Reasoning',
      description: `Running ${mode} ReAct Agent (${endpointLabel}: ${orderedModels[0]})...`,
      status: 'in_progress',
      thoughts: [
        `Agent decides entityType filters, detail lookups, and UI cards (~${ragInputTokens} input tokens; ${savingsPercent}% smaller than full DB dump)`,
      ],
    });

    let lastErr = '';

    // Attempt 1: Full ReAct Agent (the agent decides filtering & UI cards via tools)
    if (!isGreeting) {
      for (const chosen of orderedModels) {
        try {
          const tools = createPortfolioTools(config, mwState, emitThinking);
          const agent = createAgent({
            model: makeChatModel(chosen),
            tools,
            systemPrompt: reactSystemPrompt,
          });
          let finalMessage;
          if (preview) {
            const stream = await agent.stream({ messages: lcMessages }, {
              streamMode: ['messages', 'values'],
              recursionLimit: 8,
              signal,
            });
            let modelStep: unknown;
            for await (const [kind, event] of stream) {
              if (kind === 'values') {
                const message = event.messages.at(-1);
                finalMessage = message && isAIMessage(message) && !message.tool_calls?.length ? message : undefined;
                if (!finalMessage) preview.reset();
                continue;
              }
              const [token, metadata] = event;
              if (metadata.langgraph_node !== 'model' || !isAIMessage(token)) continue;
              if (modelStep !== metadata.langgraph_step) {
                preview.reset();
                modelStep = metadata.langgraph_step;
              }
              if (token.tool_calls?.length) {
                preview.reset();
                continue;
              }
              preview.push(token.contentBlocks.filter((block) => block.type === 'text').map((block) => block.text).join(''));
            }
          } else {
            const result = await agent.invoke({ messages: lcMessages }, { recursionLimit: 8, signal });
            finalMessage = result.messages.at(-1);
          }
          const rawText = extractContent(finalMessage);
          if (rawText) {
            const parsed = extractThoughtAndReply(rawText);
            reply = parsed.body;
            modelUsed = chosen;
            provider = useOpenAICompat ? 'langchain-openai-react' : 'langchain-groq-react';
            recordModelUsage(chosen, ragInputTokens * 2 + estimateTokensApprox(rawText));
            break;
          }
        } catch (err) {
          signal?.throwIfAborted();
          preview?.reset();
          lastErr = err instanceof Error ? err.message : String(err);
          const is429 = lastErr.includes('429') || lastErr.toLowerCase().includes('rate_limit');
          recordModelUsage(chosen, ragInputTokens, is429);
          console.warn(`[LangChain ReAct] Model ${chosen} failed:`, lastErr);
        }
      }
    }

    // Attempt 2: Greeting or fallback when custom model doesn't support tool calling (skip models that just 429'd)
    if (!reply) {
      const noToolPrompt = await ensureFallbackRagPrompt();
      const budgetModels = orderedModels.filter((m) => isModelWithinBudget(m, ragInputTokens + 500));
      for (const modelName of budgetModels) {
        try {
          const llm = makeChatModel(modelName);
          const prompt = [new SystemMessage(noToolPrompt), ...lcMessages];
          let rawText = '';
          if (preview) {
            for await (const chunk of await llm.stream(prompt, { signal })) {
              const text = chunk.contentBlocks.filter((block) => block.type === 'text').map((block) => block.text).join('');
              rawText += text;
              preview.push(text);
            }
          } else {
            rawText = extractContent(await llm.invoke(prompt, { signal }));
          }
          if (rawText) {
            const parsed = extractThoughtAndReply(rawText);
            reply = parsed.body;
            modelUsed = modelName;
            provider = useOpenAICompat ? 'langchain-openai-react' : 'langchain-groq-react';
            recordModelUsage(modelName, ragInputTokens + estimateTokensApprox(rawText));
            break;
          }
        } catch (err) {
          signal?.throwIfAborted();
          preview?.reset();
          lastErr = err instanceof Error ? err.message : String(err);
          const is429 = lastErr.includes('429') || lastErr.toLowerCase().includes('rate_limit');
          recordModelUsage(modelName, ragInputTokens, is429);
          console.warn(`[LangChain Fallback RAG] Model ${modelName} failed:`, lastErr);
        }
      }
    }

    emitThinking({
      title: 'Thinking & Grounded Reasoning',
      description: reply
        ? `✓ Reasoned via ${modelUsed} (${endpointLabel}, ${savingsPercent}% saved)`
        : 'Primary LLM rate-limited or unavailable — switching to fallback',
      status: 'complete',
      thoughts: [
        reply ? `Provider: ${provider} (${modelUsed})` : `Last provider error: ${lastErr.slice(0, 140)}`,
        `Input tokens: ~${ragInputTokens} vs ~${fullDbBaselineTokens} full-DB baseline (${savingsPercent}% reduction)`,
      ],
    });
  }

  // Tier 2: Z-AI SDK with LangChain Vector RAG Prompt
  if (!reply) {
    const noToolPrompt = await ensureFallbackRagPrompt();
    const zaiReply = await callZaiFallback(noToolPrompt, history, req.message);
    if (zaiReply) {
      const parsed = extractThoughtAndReply(zaiReply);
      reply = parsed.body;
      modelUsed = 'z-ai-sdk';
      provider = 'langchain-rag-zai';
    }
  }

  // Tier 3: Deterministic Vector-Grounded Synthesizer (offline-safe, zero-hallucination)
  if (!reply) {
    await ensureFallbackRagPrompt();
    emitThinking({
      title: 'LangChain Vector Synthesis',
      description: 'Synthesizing grounded answer directly from Vector DB chunks...',
      status: 'complete',
      thoughts: [
        'No external LLM reachable; synthesizing directly from cleaned LangChain Documents.',
        `Used ${mwState.collectedHits.length} vector-matched chunks without fabrication.`,
      ],
    });
    reply = mode === 'secretary' && isBookingMsg ? `${BOOKING_COPY[language].detailsPrompt}\n\n[TRIGGER_BOOKING:]` : synthesizeGroundedFallback(
      req.message,
      mwState.collectedHits,
      config,
      mode,
      language,
      mwState.queriedEntityTypes
    );
    provider = 'langchain-vector-fallback';
  }

  // Stage 3 & 4: Parse Structured AI Output, Bounded Repair if Truncated, Verify Links, & Attach Verified Data
  let responseType: ResponseType = 'text';
  let artifact: ArtifactData | null = null;
  let verifiedLinksCount = 0;
  let repairedLinks: string[] = [];

  let parsedOutput = parseStructuredAIResponse(reply, req.activeArtifact);

  // Bounded 1-turn regeneration if JSON/JS was truncated or malformed
  if (parsedOutput.needsRepair && hasExternalLLM && modelUsed !== 'vector-synthesizer' && modelUsed !== 'z-ai-sdk' && isModelWithinBudget(modelUsed, 1800)) {
    try {
      const llm = makeChatModel(modelUsed);
      const repairPrompt = [
        'Your previous JSON output was truncated or malformed.',
        getLanguageDirective(language),
        'Answer the question in the message with a plain-language explanation, then localize every user-visible part of the artifact.',
        'Output ONLY valid, complete, concise JSON matching { "response_type": "hybrid", "message": "...", "artifact": { "id": "...", "title": "...", "description": "...", "type": "...", "html": "<div id=\\"app\\"></div>", "css": "...", "javascript": "(function(){const items=window.__PORTFOLIO_DATA__||[];...})();", "version": 1 } }.',
        'IMPORTANT: Do NOT repeat project arrays in HTML/JS — read window.__PORTFOLIO_DATA__ directly in JavaScript so the response is compact and never truncated.',
      ].join(' ');
      const repairMsg = await llm.invoke([
        new SystemMessage(repairPrompt),
        new HumanMessage(`User request: ${req.message}\nAvailable items count: ${mwState.collectedHits.length}`),
      ]);
      const repairedRaw = extractContent(repairMsg);
      if (repairedRaw) {
        const repParsed = extractThoughtAndReply(repairedRaw);
        const repStructured = parseStructuredAIResponse(repParsed.body || repairedRaw, req.activeArtifact);
        if (!repStructured.needsRepair) {
          parsedOutput = repStructured;
          repairedLinks.push('Bounded regeneration repaired truncated artifact');
        }
      }
    } catch {
      // Fall through cleanly to deterministic fallback if repair fails
    }
  }

  responseType = parsedOutput.structured.response_type;
  reply = parsedOutput.structured.message;
  artifact = parsedOutput.structured.artifact;

  // Recover a broken visual without upgrading ordinary text answers.
  if (!isGreeting && !isBookingMsg && mwState.collectedHits.length > 0 && parsedOutput.needsRepair) {
    const upgraded = ensureWebpageCanvasMiddleware(reply, mwState, language);
    if (/<canvas-html>/i.test(upgraded)) {
      const reParsed = parseStructuredAIResponse(upgraded, req.activeArtifact);
      if (reParsed.structured.artifact) {
        artifact = reParsed.structured.artifact;
        responseType = 'hybrid';
        reply = reParsed.structured.message || reply;
      }
    }
  }

  // Verify & sanitize links/HTML in prose message
  const msgAudit = verifyAndSanitizeReply(reply, allStoreDocs);
  reply = msgAudit.sanitizedReply;
  verifiedLinksCount += msgAudit.verifiedLinksCount;
  repairedLinks = [...repairedLinks, ...msgAudit.repairedLinks];

  // Attach verified portfolio data payload & sanitize artifact HTML/CSS/JS
  if (artifact) {
    const verifiedItems = buildVerifiedArtifactData(mwState, allStoreDocs, artifact);
    const wrappedHtml = `<canvas-html>${artifact.html}</canvas-html>`;
    const artAudit = verifyAndSanitizeReply(wrappedHtml, allStoreDocs);
    const cleanedHtml = artAudit.sanitizedReply.replace(/^<canvas-html>\s*|\s*<\/canvas-html>$/gi, '');
    const reValidated = validateAndSanitizeArtifact(
      {
        ...artifact,
        html: cleanedHtml,
        data: verifiedItems.length > 0 ? verifiedItems : artifact.data,
      },
      req.activeArtifact
    );
    artifact = reValidated.artifact;
    verifiedLinksCount += artAudit.verifiedLinksCount;
    repairedLinks.push(...artAudit.repairedLinks, ...reValidated.warnings);
  }

  if (!isGreeting) {
    emitThinking({
      title: 'Anti-Hallucination Fact Audit',
      description: `✓ Verified ${verifiedLinksCount} link(s), mode=${responseType}${repairedLinks.length ? `, sanitized ${repairedLinks.length} item(s)` : ''}`,
      status: 'complete',
      thoughts: [
        `Response mode: ${responseType}${artifact ? ` (${artifact.type} v${artifact.version})` : ''}`,
        `Verified internal URLs: ${verifiedLinksCount}`,
        ...(repairedLinks.length > 0 ? repairedLinks : ['All links & security checks passed']),
      ],
    });
  }

  // Attach verified cards (with images) when relevant entities were queried/discussed
  const cards = resolveCardsViaMiddleware(
    mwState,
    `${reply}\n${artifact?.html || ''}`,
    req.message,
    history,
    allStoreDocs,
    config,
    namedProjects
  ).map((card) => {
    const generatedExplanation = parsedOutput.structured.card_notes?.[`${card.type}:${card.id}`]?.trim();
    const explanation = generatedExplanation || (language !== 'english' ? explainPortfolioFact(card, language) : '');
    return explanation ? { ...card, explanation } : card;
  });

  const projects = cards.filter((card) => card.type === 'project');
  const primary = projects[0];
  const secondary = projects[1];
  const showcase = PROJECT_SHOWCASE_COPY[language];
  const compareProjects = projectComparisonRequested && projects.length >= 2;
  const followUps = primary ? [
    showcase.walkthrough(primary.title),
    primary.documentationUrl && showcase.architecture(primary.title),
    secondary && !compareProjects && showcase.comparison(primary.title, secondary.title),
    primary.externalLink && /^https?:\/\//i.test(primary.externalLink) && showcase.demo(primary.title),
  ].filter((question): question is string => Boolean(question) && question !== req.message.trim()).slice(0, 3) : [];
  const visibleReply = reply.replace(/\[TRIGGER_BOOKING:[^\]]*\]/gi, '').trim();
  if (!visibleReply) {
    const names = (cards.length ? cards : artifact?.data ?? []).slice(0, 4).map((item) => item.title);
    if (names.length) {
      reply = [CHAT_COPY[language].overview(names.join(', ')), reply].filter(Boolean).join('\n\n');
    }
  }
  if (reply && artifact) responseType = 'hybrid';
  if (reply) callbacks.onToken?.(reply);
  if (artifact) callbacks.onArtifact?.(artifact);

  emitThinking({
    title: 'AI GUI Canvas Ready',
    description: artifact
      ? `✓ Artifact "${artifact.title}" v${artifact.version} ready`
      : cards.length > 0
        ? `✓ Rendered response + ${cards.length} verified card(s)`
        : '✓ Complete response ready',
    status: 'complete',
    thoughts: ['Full response delivered after structured validation & security audit'],
  });

  const finalResult: ChatTurnResult = {
    reply,
    responseType,
    artifact,
    cards,
    followUps,
    compareProjects,
    thinking: thinkingSteps,
    mode,
    provider,
    retrievedDocs: mwState.collectedHits.map((h) => ({
      docId: h.document.metadata.docId,
      entityType: h.document.metadata.entityType,
      title: h.document.metadata.title,
      score: Number(h.combinedScore.toFixed(4)),
      url: h.document.metadata.url,
    })),
    vectorStats: stats,
    tokenMetrics: {
      ragInputTokens,
      fullDbBaselineTokens,
      savedTokens,
      savingsPercent,
      chunksUsed: mwState.collectedHits.length,
      modelUsed,
      cacheHit: false,
    },
  };

  if (history.length === 0 && !isBookingMsg && !req.activeArtifact && (reply || artifact) && !reply.includes('[TRIGGER_BOOKING:')) {
    const cache = getResponseCache();
    if (cache.size > 100) cache.clear();
    cache.set(cacheKey, { ts: Date.now(), result: finalResult });
  }

  return finalResult;
}
