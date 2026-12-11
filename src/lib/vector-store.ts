import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { Embeddings, type EmbeddingsParams } from '@langchain/core/embeddings';
import { VectorStore } from '@langchain/core/vectorstores';
import { Document, type DocumentInterface } from '@langchain/core/documents';
import { RecursiveCharacterTextSplitter } from '@langchain/textsplitters';
import { OpenAIEmbeddings } from '@langchain/openai';
import { db } from '@/lib/db';
import { safeJsonParse } from '@/lib/json-utils';
import { SERVICE_DEFAULTS } from '@/lib/portfolio-fetcher';
import {
  personalInfo as FALLBACK_PERSONAL_INFO,
  skillCategories as FALLBACK_SKILL_CATEGORIES,
  services as FALLBACK_SERVICES,
  certificates as FALLBACK_CERTIFICATES,
  testimonials as FALLBACK_TESTIMONIALS,
  timeline as FALLBACK_TIMELINE,
  stats as FALLBACK_STATS,
} from '@/lib/portfolio-data';

// ─── Types ───────────────────────────────────────────────────────────────────

export type EntityType =
  | 'project'
  | 'service'
  | 'skill'
  | 'certificate'
  | 'testimonial'
  | 'timeline'
  | 'document'
  | 'profile';

export interface PortfolioDocMetadata {
  docId: string;
  entityType: EntityType;
  entityId: string;
  title: string;
  slug?: string;
  url?: string;
  documentationUrl?: string;
  category?: string;
  tags?: string[];
  featured?: boolean;
  price?: string;
  issuer?: string;
  date?: string;
  image?: string;
  externalLink?: string;
  githubLink?: string;
  summary?: string;
  features?: string[];
  badge?: string;
  chunkIndex?: number;
  source: 'database' | 'fallback';
}

export interface VectorSearchHit {
  document: Document<PortfolioDocMetadata>;
  vectorScore: number;
  lexicalScore: number;
  combinedScore: number;
}

export interface VectorStoreStats {
  ready: boolean;
  source: 'database' | 'fallback' | 'mixed';
  corpusHash: string;
  documentCount: number;
  chunkCount: number;
  embeddingBackend: 'openai' | 'hybrid-local-512d';
  countsByType: Record<EntityType, number>;
  lastIndexedAt: string;
  persistedPath: string | null;
}

export interface VectorFilter {
  entityType?: EntityType | EntityType[];
  entityId?: string;
  category?: string;
  featuredOnly?: boolean;
  tag?: string;
}

// ─── Constants & Domain Synonyms ─────────────────────────────────────────────

const LOCAL_EMBEDDING_DIMS = 512;
const PERSIST_PATH = path.join(process.cwd(), 'db', 'vector-index.json');
const VECTOR_TTL_MS = 5 * 60 * 1000; // 5 minutes before checking DB hash again

const STOP_WORDS = new Set([
  'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of',
  'with', 'by', 'is', 'are', 'was', 'were', 'be', 'been', 'being', 'have',
  'has', 'had', 'do', 'does', 'did', 'will', 'would', 'should', 'could',
  'can', 'may', 'might', 'this', 'that', 'these', 'those', 'i', 'you', 'he',
  'she', 'it', 'we', 'they', 'me', 'my', 'your', 'his', 'our', 'their',
  'what', 'which', 'who', 'whom', 'where', 'when', 'why', 'how', 'all',
  'any', 'some', 'please', 'tell', 'give', 'show', 'about', 'ka', 'ki',
  'ke', 'ko', 'me', 'hai', 'hain', 'kya', 'ahe', 'aahe', 'mala', 'tumhala',
  'baddal', 'baddle', 'badal', 'sanga', 'sang', 'dakhav', 'batao', 'bata', 'kay', 'te', 'tya',
  'madhe', 'cha', 'chi', 'che', 'chya', 'kasa', 'kashi', 'detail', 'details',
  'ok', 'okay', 'bol', 'info', 'information', 'explain',
]);

// Cross-lingual & domain synonym clusters so Marathi/Marathish/Hindi/English queries align in vector space
const SYNONYM_MAP: Record<string, string[]> = {
  price: ['pricing', 'cost', 'rate', 'rates', 'charge', 'charges', 'package', 'packages', 'plan', 'plans', 'budget', 'quote', 'fee', 'kimmat', 'kharch'],
  pricing: ['price', 'cost', 'rate', 'package', 'plan', 'quote'],
  cost: ['price', 'pricing', 'rate', 'package', 'budget'],
  project: ['projects', 'work', 'works', 'portfolio', 'built', 'made', 'creation', 'creations', 'app', 'application', 'github', 'demo'],
  projects: ['project', 'work', 'portfolio', 'built', 'app'],
  service: ['services', 'offer', 'offering', 'freelance', 'consulting', 'solution', 'solutions', 'seva'],
  services: ['service', 'offer', 'freelance', 'package', 'pricing'],
  skill: ['skills', 'tech', 'stack', 'technology', 'technologies', 'framework', 'frameworks', 'language', 'languages', 'expertise', 'kaushalya'],
  skills: ['skill', 'tech', 'stack', 'technology', 'expertise'],
  certificate: ['certificates', 'certification', 'certifications', 'credential', 'credentials', 'badge', 'degree'],
  certificates: ['certificate', 'certification', 'credential'],
  contact: ['reach', 'email', 'gmail', 'phone', 'mobile', 'number', 'call', 'whatsapp', 'location', 'address', 'hire', 'book', 'appointment', 'meeting', 'sampark'],
  phone: ['mobile', 'number', 'call', 'whatsapp', 'contact', 'hotline'],
  email: ['gmail', 'mail', 'contact', 'reach'],
  book: ['booking', 'appointment', 'schedule', 'meeting', 'consultation', 'call', 'slot'],
  appointment: ['book', 'booking', 'schedule', 'meeting', 'consultation'],
  blog: ['article', 'articles', 'post', 'posts', 'writeup', 'guide', 'document'],
  experience: ['timeline', 'career', 'journey', 'history', 'background', 'about', 'anubhav'],
  testimonial: ['testimonials', 'review', 'reviews', 'feedback', 'client', 'clients', 'rating'],
  chatbot: ['bot', 'assistant', 'ai', 'rag', 'langchain', 'llm', 'agent', 'agentic'],
  ecommerce: ['store', 'shop', 'shopping', 'cart', 'checkout', 'stripe', 'razorpay'],
};

// ─── Helper Utilities ────────────────────────────────────────────────────────

function parseTagList(raw: unknown): string[] {
  if (!raw) return [];
  if (Array.isArray(raw)) {
    return raw
      .map((item) => {
        if (item && typeof item === 'object') {
          const obj = item as Record<string, unknown>;
          return String(obj.title || obj.name || obj.label || '').trim();
        }
        return String(item).trim();
      })
      .filter(Boolean);
  }
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (!trimmed) return [];
    if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
      const parsed = safeJsonParse<unknown>(trimmed, null);
      if (Array.isArray(parsed)) return parseTagList(parsed);
    }
    return trimmed
      .split(',')
      .map((t) => t.trim().replace(/^["'\[]+|["'\]]+$/g, ''))
      .filter(Boolean);
  }
  return [];
}

function firstGalleryImage(raw: unknown): string | undefined {
  const images = typeof raw === 'string' ? safeJsonParse<unknown>(raw, null) : raw;
  const image = Array.isArray(images)
    ? images.find((value): value is string => typeof value === 'string' && !!value.trim())
    : undefined;
  return image?.trim();
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function fnv1aHash(str: string, seed = 2166136261): number {
  let h = seed >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/https?:\/\/\S+/g, ' ')
    .replace(/[^a-z0-9+.#\-/\s]/g, ' ')
    .split(/\s+/)
    .map((t) => t.replace(/^[.\-/]+|[.\-/]+$/g, ''))
    .filter((t) => t.length >= 2 && !STOP_WORDS.has(t));
}

function expandTokens(tokens: string[]): Map<string, number> {
  const weights = new Map<string, number>();
  for (const tok of tokens) {
    weights.set(tok, (weights.get(tok) || 0) + 1.0);
    // Light stem for plurals
    if (tok.length > 4 && tok.endsWith('s') && !tok.endsWith('ss')) {
      const stem = tok.slice(0, -1);
      weights.set(stem, (weights.get(stem) || 0) + 0.65);
    }
    const synonyms = SYNONYM_MAP[tok];
    if (synonyms) {
      for (const syn of synonyms) {
        weights.set(syn, (weights.get(syn) || 0) + 0.45);
      }
    }
  }
  return weights;
}

function boundedLevenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (Math.abs(m - n) > 4) return Math.abs(m - n);
  const prev = new Array<number>(n + 1);
  const curr = new Array<number>(n + 1);
  for (let j = 0; j <= n; j++) prev[j] = j;
  for (let i = 1; i <= m; i++) {
    curr[0] = i;
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
    }
    for (let j = 0; j <= n; j++) prev[j] = curr[j];
  }
  return prev[n];
}

export function fuzzyTokenSimilarity(a: string, b: string): number {
  if (a === b) return 1;
  if (a.length < 3 || b.length < 3) return 0;
  if (a.includes(b) || b.includes(a)) {
    return Math.min(a.length, b.length) / Math.max(a.length, b.length) + 0.15;
  }
  const dist = boundedLevenshtein(a, b);
  const rawSim = 1 - dist / Math.max(a.length, b.length);
  // Consonant skeleton check catches vowel typos like "straneth hyb" -> "strength hub"
  const consA = a.replace(/[aeiou]/g, '');
  const consB = b.replace(/[aeiou]/g, '');
  let consSim = 0;
  if (consA.length >= 2 && consB.length >= 2) {
    const consDist = boundedLevenshtein(consA, consB);
    consSim = 1 - consDist / Math.max(consA.length, consB.length);
  }
  return Math.min(1, Math.max(rawSim, consSim * 0.92));
}

export function normalizeGithubUrl(raw: unknown): string | undefined {
  if (!raw || typeof raw !== 'string') return undefined;
  let trimmed = raw.trim();
  if (!trimmed) return undefined;
  const ghClone = /^gh\s+repo\s+clone\s+([a-zA-Z0-9_.-]+\/[a-zA-Z0-9_.-]+)(?:\.git)?/i.exec(trimmed);
  if (ghClone?.[1]) {
    return `https://github.com/${ghClone[1]}`;
  }
  if (/^github\.com\//i.test(trimmed)) {
    trimmed = `https://${trimmed}`;
  }
  return trimmed;
}

export function stripHtmlToMarkdown(raw: string): string {
  let out = raw;
  // Convert HTML links while stripping nested formatting tags inside anchor body
  out = out.replace(/<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi, (_m, href: string, body: string) => {
    const cleanBody = body.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
    const cleanHref = href.split(/["'\s<>]/)[0].trim();
    return cleanBody && cleanHref ? `[${cleanBody}](${cleanHref})` : cleanBody || '';
  });
  out = out.replace(/<!--[\s\S]*?-->/g, ' ');
  out = out.replace(/<h([1-6])[^>]*>([\s\S]*?)<\/h\1>/gi, (_m, _lvl, text: string) => `\n### ${text.replace(/<[^>]+>/g, '').trim()}\n`);
  out = out.replace(/<br\s*\/?>/gi, '\n');
  out = out.replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, (_m, text: string) => `\n- ${text.replace(/<[^>]+>/g, '').trim()}`);
  out = out.replace(/<(?:strong|b)[^>]*>([\s\S]*?)<\/(?:strong|b)>/gi, '**$1**');
  out = out.replace(/<(?:em|i)[^>]*>([\s\S]*?)<\/(?:em|i)>/gi, '*$1*');
  out = out.replace(/<code[^>]*>([\s\S]*?)<\/code>/gi, '`$1`');
  out = out.replace(/<\/?(?:div|sub|sup|p|span|section|header|footer|article|aside|ul|ol|table|thead|tbody|tr|th|td|img|picture|source|details|summary|hr)[^>]*>/gi, '\n');
  out = out.replace(/<[^>]+>/g, '');
  // Convert GitHub-style alerts `> [!TIP]` into clean Markdown bold labels
  out = out.replace(/^>\s*\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*$/gim, (_m, kind: string) => `> **${kind}:**`);
  out = out.replace(/&nbsp;/gi, ' ').replace(/&amp;/gi, '&').replace(/&lt;/gi, '<').replace(/&gt;/gi, '>');
  out = out.replace(/\n{3,}/g, '\n\n');
  return out.trim();
}

function l2Normalize(vec: number[]): number[] {
  let sumSq = 0;
  for (let i = 0; i < vec.length; i++) {
    sumSq += vec[i] * vec[i];
  }
  const norm = Math.sqrt(sumSq);
  if (norm === 0) return vec;
  const out = new Array<number>(vec.length);
  for (let i = 0; i < vec.length; i++) {
    out[i] = vec[i] / norm;
  }
  return out;
}

function cosineSimilarity(a: number[], b: number[]): number {
  const len = Math.min(a.length, b.length);
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < len; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  return denom > 0 ? dot / denom : 0;
}

// ─── LangChain Custom Hybrid Embeddings ──────────────────────────────────────

/**
 * Deterministic 512-dim dense vector embeddings extending LangChain's Embeddings.
 * Uses multi-scale feature hashing:
 * - Expanded unigram tokens (with cross-lingual/domain synonym projection)
 * - Word bigrams (e.g., "ai chatbot", "starter plan", "full stack")
 * - Character 3-grams and 4-grams (typo & subword resilience)
 * Signed feature hashing (CountSketch) minimizes collision bias.
 */
export class HybridLocalEmbeddings extends Embeddings {
  readonly dimensions = LOCAL_EMBEDDING_DIMS;

  constructor(params: EmbeddingsParams = {}) {
    super(params);
  }

  private embedSingle(text: string): number[] {
    const vec = new Array<number>(this.dimensions).fill(0);
    const rawTokens = tokenize(text);
    if (rawTokens.length === 0) return vec;

    const expanded = expandTokens(rawTokens);
    for (const [token, weight] of expanded.entries()) {
      const idx = fnv1aHash(`u:${token}`) % this.dimensions;
      const sign = (fnv1aHash(`s:${token}`, 0x811c9dc5) & 1) === 0 ? 1 : -1;
      vec[idx] += sign * (1 + Math.log1p(weight)) * 1.4;

      // Character n-grams for subword/typo matching
      if (token.length >= 4) {
        const padded = `<${token}>`;
        for (let i = 0; i <= padded.length - 3; i++) {
          const gram3 = padded.slice(i, i + 3);
          const gIdx = fnv1aHash(`c3:${gram3}`) % this.dimensions;
          const gSign = (fnv1aHash(`cs3:${gram3}`, 1337) & 1) === 0 ? 1 : -1;
          vec[gIdx] += gSign * 0.28;
        }
      }
    }

    // Word bigrams capture multi-word intent ("starter plan", "e-commerce dashboard")
    for (let i = 0; i < rawTokens.length - 1; i++) {
      const bigram = `${rawTokens[i]}_${rawTokens[i + 1]}`;
      const bIdx = fnv1aHash(`b:${bigram}`) % this.dimensions;
      const bSign = (fnv1aHash(`bs:${bigram}`, 7919) & 1) === 0 ? 1 : -1;
      vec[bIdx] += bSign * 1.15;
    }

    return l2Normalize(vec);
  }

  async embedDocuments(documents: string[]): Promise<number[][]> {
    return documents.map((doc) => this.embedSingle(doc));
  }

  async embedQuery(document: string): Promise<number[]> {
    return this.embedSingle(document);
  }
}

// ─── LangChain VectorStore Implementation ────────────────────────────────────

interface StoredVectorRecord {
  vector: number[];
  document: Document<PortfolioDocMetadata>;
}

export class PortfolioVectorStore extends VectorStore {
  declare FilterType: VectorFilter;

  lc_namespace = ['vercel_portfolio', 'vectorstores', 'portfolio'];
  private records: StoredVectorRecord[] = [];

  constructor(embeddings: Embeddings) {
    super(embeddings, {});
  }

  _vectorstoreType(): string {
    return 'portfolio_hybrid_vector_store';
  }

  get size(): number {
    return this.records.length;
  }

  getAllDocuments(): Document<PortfolioDocMetadata>[] {
    return this.records.map((r) => r.document);
  }

  async addVectors(
    vectors: number[][],
    documents: DocumentInterface<PortfolioDocMetadata>[]
  ): Promise<string[]> {
    const ids: string[] = [];
    for (let i = 0; i < documents.length; i++) {
      const doc = new Document<PortfolioDocMetadata>({
        pageContent: documents[i].pageContent,
        metadata: documents[i].metadata as PortfolioDocMetadata,
        id: documents[i].id || documents[i].metadata?.docId || `vec-${this.records.length + i}`,
      });
      this.records.push({
        vector: vectors[i],
        document: doc,
      });
      ids.push(doc.id || `vec-${i}`);
    }
    return ids;
  }

  async addDocuments(
    documents: DocumentInterface<PortfolioDocMetadata>[]
  ): Promise<string[]> {
    if (documents.length === 0) return [];
    const texts = documents.map((d) => d.pageContent);
    const vectors = await this.embeddings.embedDocuments(texts);
    return this.addVectors(vectors, documents);
  }

  async delete(params?: { ids?: string[]; clearAll?: boolean }): Promise<void> {
    if (params?.clearAll) {
      this.records = [];
      return;
    }
    if (params?.ids && params.ids.length > 0) {
      const toDelete = new Set(params.ids);
      this.records = this.records.filter((r) => !toDelete.has(r.document.id || ''));
    }
  }

  private matchesFilter(doc: Document<PortfolioDocMetadata>, filter?: VectorFilter): boolean {
    if (!filter) return true;
    if (filter.entityId && doc.metadata.entityId !== filter.entityId) return false;
    if (filter.entityType) {
      const allowed = Array.isArray(filter.entityType) ? filter.entityType : [filter.entityType];
      if (!allowed.includes(doc.metadata.entityType)) return false;
    }
    if (filter.featuredOnly && !doc.metadata.featured) return false;
    if (filter.category) {
      const cat = (doc.metadata.category || '').toLowerCase();
      if (!cat.includes(filter.category.toLowerCase())) return false;
    }
    if (filter.tag) {
      const tagQ = filter.tag.toLowerCase();
      const tags = (doc.metadata.tags || []).map((t) => t.toLowerCase());
      if (!tags.some((t) => t.includes(tagQ))) return false;
    }
    return true;
  }

  /**
   * Return primary summary documents (1 per entity) matching structured metadata filters.
   */
  filterEntities(filter: VectorFilter & { limit?: number } = {}): Document<PortfolioDocMetadata>[] {
    const seen = new Set<string>();
    const results: Document<PortfolioDocMetadata>[] = [];
    const limit = filter.limit ?? 20;

    for (const rec of this.records) {
      const doc = rec.document;
      if (!this.matchesFilter(doc, filter)) continue;
      if ((doc.metadata.chunkIndex ?? 0) !== 0) continue;
      const key = `${doc.metadata.entityType}:${doc.metadata.entityId}`;
      if (seen.has(key)) continue;
      seen.add(key);
      results.push(doc);
      if (results.length >= limit) break;
    }
    return results;
  }

  /**
   * Retrieve ordered chunks (summary first, then README/details) for a specific entityKey (`type:id`).
   */
  getEntityChunks(entityKey: string, maxChunks = 3): Document<PortfolioDocMetadata>[] {
    const [entityType, ...rest] = entityKey.split(':');
    const entityId = rest.join(':');
    return this.records
      .map((r) => r.document)
      .filter((d) => d.metadata.entityType === entityType && d.metadata.entityId === entityId)
      .sort((a, b) => (a.metadata.chunkIndex ?? 0) - (b.metadata.chunkIndex ?? 0))
      .slice(0, maxChunks);
  }

  async similaritySearchVectorWithScore(
    query: number[],
    k: number,
    filter?: VectorFilter
  ): Promise<[Document<PortfolioDocMetadata>, number][]> {
    const scored: [Document<PortfolioDocMetadata>, number][] = [];
    for (const rec of this.records) {
      if (!this.matchesFilter(rec.document, filter)) continue;
      const score = cosineSimilarity(query, rec.vector);
      scored.push([rec.document, score]);
    }
    scored.sort((a, b) => b[1] - a[1]);
    return scored.slice(0, k);
  }

  /**
   * Hybrid vector + lexical/metadata re-ranked search with entity diversity.
   */
  async hybridSearch(
    query: string,
    options: { k?: number; filter?: VectorFilter; diversifyByEntity?: boolean } = {}
  ): Promise<VectorSearchHit[]> {
    const k = options.k ?? 8;
    const diversify = options.diversifyByEntity ?? true;
    const candidateLimit = this.records.length <= 1000 ? this.records.length : Math.max(k * 6, 48);

    const queryVec = await this.embeddings.embedQuery(query);
    const vectorHits = await this.similaritySearchVectorWithScore(
      queryVec,
      candidateLimit,
      options.filter
    );

    const queryTokens = tokenize(query);
    const expandedQuery = expandTokens(queryTokens);
    const queryLower = query.toLowerCase();

    const hits: VectorSearchHit[] = vectorHits.map(([document, vectorScore]) => {
      const titleLower = (document.metadata.title || '').toLowerCase();
      const contentLower = document.pageContent.toLowerCase();
      const tagsLower = (document.metadata.tags || []).join(' ').toLowerCase();
      const titleTokens = tokenize(titleLower);

      let lexicalHits = 0;
      let possibleWeight = 0;
      for (const [tok, w] of expandedQuery.entries()) {
        possibleWeight += w;
        if (titleLower.includes(tok)) lexicalHits += w * 2.4;
        else if (tagsLower.includes(tok)) lexicalHits += w * 1.5;
        else if (contentLower.includes(tok)) lexicalHits += w * 0.9;
      }

      // Direct phrase, concatenated compound & typo-tolerant fuzzy match against entity title tokens
      const titleJoined = titleTokens.slice(0, 3).join('');
      const compoundMatch =
        titleJoined.length >= 6 &&
        queryTokens.some((qt) => qt.length >= 5 && fuzzyTokenSimilarity(qt, titleJoined) >= 0.72);
      const twoWordPrefix = titleTokens.slice(0, 2).join('');
      const twoWordMatch =
        twoWordPrefix.length >= 5 &&
        queryTokens.some((qt) => qt.length >= 5 && fuzzyTokenSimilarity(qt, twoWordPrefix) >= 0.72);

      if ((titleLower.length > 3 && queryLower.includes(titleLower)) || compoundMatch || twoWordMatch) {
        lexicalHits += 6.0;
      } else if (titleTokens.length > 0 && queryTokens.length > 0) {
        let titleFuzzySum = 0;
        let queryMatchedCount = 0;
        for (const qt of queryTokens) {
          let best = 0;
          for (const tt of titleTokens) {
            best = Math.max(best, fuzzyTokenSimilarity(qt, tt));
          }
          if (best >= 0.62) {
            titleFuzzySum += best;
            queryMatchedCount += 1;
          }
        }
        if (queryMatchedCount > 0) {
          const titleCoverage = titleFuzzySum / Math.max(titleTokens.length, queryTokens.length);
          lexicalHits += titleCoverage * 4.5 + (queryMatchedCount >= 2 ? 1.5 : 0);
        }
      }

      const lexicalScore = possibleWeight > 0 ? Math.min(1.8, lexicalHits / possibleWeight) : 0;
      const summaryBoost = (document.metadata.chunkIndex ?? 0) === 0 ? 0.04 : 0;
      const combinedScore = vectorScore * 0.56 + lexicalScore * 0.44 + summaryBoost;

      return {
        document,
        vectorScore,
        lexicalScore,
        combinedScore,
      };
    });

    hits.sort((a, b) => b.combinedScore - a.combinedScore);

    if (!diversify) {
      return hits.slice(0, k);
    }

    // Keep at most 2 chunks per entity so multiple distinct projects/services appear
    const perEntityCount = new Map<string, number>();
    const selected: VectorSearchHit[] = [];
    for (const hit of hits) {
      const entityKey = `${hit.document.metadata.entityType}:${hit.document.metadata.entityId}`;
      const count = perEntityCount.get(entityKey) || 0;
      if (count >= 2) continue;
      perEntityCount.set(entityKey, count + 1);
      selected.push(hit);
      if (selected.length >= k) break;
    }

    return selected;
  }

  serialize(): { records: Array<{ vector: number[]; pageContent: string; metadata: PortfolioDocMetadata; id?: string }> } {
    return {
      records: this.records.map((r) => ({
        vector: r.vector,
        pageContent: r.document.pageContent,
        metadata: r.document.metadata,
        id: r.document.id,
      })),
    };
  }

  async loadSerialized(
    data: { records: Array<{ vector: number[]; pageContent: string; metadata: PortfolioDocMetadata; id?: string }> }
  ): Promise<void> {
    this.records = data.records.map((r) => ({
      vector: r.vector,
      document: new Document<PortfolioDocMetadata>({
        pageContent: r.pageContent,
        metadata: r.metadata,
        id: r.id,
      }),
    }));
  }
}

// ─── Database + Fallback Corpus Loader ───────────────────────────────────────

interface RawCorpusSnapshot {
  source: 'database' | 'fallback' | 'mixed';
  personalInfo: Record<string, any>;
  stats: Array<{ label: string; value: unknown; suffix?: string }>;
  projects: any[];
  skills: any[];
  services: any[];
  certificates: any[];
  testimonials: any[];
  timeline: any[];
  documents: any[];
  socialLinks: any[];
  openaiKey: string;
}

const PRIVATE_CONFIG_KEYS = new Set([
  'chatbot_api_key',
  'chatbot_base_url',
  'chatbot_embedding_key',
  'smtp_host',
  'smtp_port',
  'smtp_user',
  'smtp_pass',
  'admin_password',
]);

const REAL_FALLBACK_PROFILE = {
  ...FALLBACK_PERSONAL_INFO,
  name: 'Ganesha Raut',
  title: 'Full Stack & AI Developer',
  email: 'ganeshraut.contact@gmail.com',
  phone: '+91-93706-91334',
  location: 'Yeola, Nashik, Maharashtra, India',
};

async function loadRawCorpusSnapshot(): Promise<RawCorpusSnapshot> {
  let source: 'database' | 'fallback' | 'mixed' = 'database';
  let openaiKey = process.env.OPENAI_API_KEY || '';

  const buildFallbackSnapshot = (
    overrideSource: 'fallback' | 'mixed' = 'fallback',
    personalInfoOverride?: Record<string, any>
  ): RawCorpusSnapshot => ({
    source: overrideSource,
    personalInfo: personalInfoOverride || REAL_FALLBACK_PROFILE,
    stats: FALLBACK_STATS,
    projects: [],
    skills: FALLBACK_SKILL_CATEGORIES.flatMap((cat, cIdx) =>
      cat.skills.map((s, sIdx) => ({
        id: `fb-skill-${cIdx}-${sIdx}`,
        name: s.name,
        category: cat.name,
        level: s.level,
      }))
    ),
    services: FALLBACK_SERVICES.map((s) => ({
      ...s,
      ...(SERVICE_DEFAULTS[s.slug] || {}),
    })),
    certificates: FALLBACK_CERTIFICATES,
    testimonials: FALLBACK_TESTIMONIALS,
    timeline: FALLBACK_TIMELINE,
    documents: [],
    socialLinks: Object.entries(FALLBACK_PERSONAL_INFO.social).map(([platform, url], idx) => ({
      id: `fb-soc-${idx}`,
      platform,
      url,
      visible: true,
    })),
    openaiKey,
  });

  if (!process.env.DATABASE_URL) {
    return buildFallbackSnapshot('fallback');
  }

  try {
    const [
      projects,
      skills,
      certificates,
      services,
      testimonials,
      timeline,
      documents,
      socialLinks,
      siteConfigs,
    ] = await Promise.all([
      db.project.findMany({ orderBy: { order: 'asc' } }),
      db.skill.findMany({ orderBy: [{ category: 'asc' }, { order: 'asc' }] }),
      db.certificate.findMany({ orderBy: { order: 'asc' } }),
      db.service.findMany({ orderBy: { order: 'asc' } }),
      db.testimonial.findMany({ where: { status: 'approved' }, orderBy: { createdAt: 'desc' } }),
      db.timeline.findMany({ orderBy: { order: 'asc' } }),
      db.document.findMany({ where: { status: 'published' }, orderBy: { updatedAt: 'desc' } }),
      db.socialLink.findMany({ where: { visible: true }, orderBy: { order: 'asc' } }),
      db.siteConfig.findMany(),
    ]);

    const configMap: Record<string, any> = {};
    for (const cfg of siteConfigs) {
      if (cfg.key === 'chatbot_embedding_key' && cfg.value) {
        openaiKey = cfg.value;
      }
      if (PRIVATE_CONFIG_KEYS.has(cfg.key)) continue;
      configMap[cfg.key] = safeJsonParse(cfg.value, cfg.value);
    }

    const personalInfo = (configMap.personalInfo && typeof configMap.personalInfo === 'object')
      ? configMap.personalInfo
      : REAL_FALLBACK_PROFILE;

    const stats = Array.isArray(configMap.stats) ? configMap.stats : FALLBACK_STATS;

    // If DB connected but has zero projects/services (unseeded), blend fallback safely
    const hasAnyDbRecords = projects.length > 0 || services.length > 0 || skills.length > 0;
    if (!hasAnyDbRecords) {
      source = 'mixed';
    }

    return {
      source,
      personalInfo,
      stats,
      projects,
      skills: skills.length > 0
        ? skills
        : FALLBACK_SKILL_CATEGORIES.flatMap((cat, cIdx) =>
            cat.skills.map((s, sIdx) => ({
              id: `fb-skill-${cIdx}-${sIdx}`,
              name: s.name,
              category: cat.name,
              level: s.level,
            }))
          ),
      services: services.length > 0
        ? services.map((s) => {
            const defs = SERVICE_DEFAULTS[s.slug] || {};
            const has = (v: unknown) => Boolean(v && String(v).trim() && String(v).trim() !== '[]' && String(v).trim() !== '{}');
            return {
              ...s,
              benefits: has(s.benefits) ? s.benefits : defs.benefits,
              process: has(s.process) ? s.process : defs.process,
              pricingPlans: has(s.pricingPlans) ? s.pricingPlans : defs.pricingPlans,
              techStack: has(s.techStack) ? s.techStack : defs.techStack,
              faqs: has(s.faqs) ? s.faqs : defs.faqs,
            };
          })
        : FALLBACK_SERVICES.map((s) => ({
            ...s,
            ...(SERVICE_DEFAULTS[s.slug] || {}),
          })),
      certificates: certificates.length > 0 ? certificates : FALLBACK_CERTIFICATES,
      testimonials: testimonials.length > 0 ? testimonials : FALLBACK_TESTIMONIALS,
      timeline: timeline.length > 0 ? timeline : FALLBACK_TIMELINE,
      documents,
      socialLinks: socialLinks.length > 0
        ? socialLinks
        : Object.entries(FALLBACK_PERSONAL_INFO.social).map(([platform, url], idx) => ({
            id: `fb-soc-${idx}`,
            platform,
            url,
            visible: true,
          })),
      openaiKey,
    };
  } catch (err) {
    console.warn('[VectorStore] PostgreSQL unavailable, using fallback portfolio corpus:', err instanceof Error ? err.message : err);
    return buildFallbackSnapshot('fallback');
  }
}

async function buildDocumentsFromCorpus(snapshot: RawCorpusSnapshot): Promise<{
  docs: Document<PortfolioDocMetadata>[];
  countsByType: Record<EntityType, number>;
}> {
  const docs: Document<PortfolioDocMetadata>[] = [];
  const countsByType: Record<EntityType, number> = {
    project: 0,
    service: 0,
    skill: 0,
    certificate: 0,
    testimonial: 0,
    timeline: 0,
    document: 0,
    profile: 0,
  };

  const splitter = new RecursiveCharacterTextSplitter({
    chunkSize: 1150,
    chunkOverlap: 150,
  });

  const dataOrigin: 'database' | 'fallback' = snapshot.source === 'fallback' ? 'fallback' : 'database';

  // 1. Profile & Contact + Stats + Social Links
  {
    const info = snapshot.personalInfo;
    const socialsText = snapshot.socialLinks
      .map((s: any) => `- ${s.platform}: ${s.url}`)
      .join('\n');
    const statsText = snapshot.stats
      .map((s: any) => `- ${s.label}: ${s.value}${s.suffix || ''}`)
      .join('\n');

    const profileText = [
      `# Developer Profile & Contact Information`,
      `Name: ${info.name || 'Ganesha Raut'}`,
      `Title: ${info.title || 'Full Stack & AI Developer'}`,
      info.tagline ? `Tagline: ${info.tagline}` : '',
      `Email: ${info.email || 'ganeshraut.contact@gmail.com'}`,
      `Public Business Hotline / Phone / WhatsApp: ${info.phone || '+91-93706-91334'}`,
      `Location: ${info.location || 'Yeola, Nashik, Maharashtra, India'}`,
      `Availability: ${info.availability || 'Available for freelance & full-time roles'}`,
      `Status: ${info.status || 'Open for Opportunities'}`,
      info.bio ? `Bio: ${info.bio}` : '',
      socialsText ? `\nSocial Profiles:\n${socialsText}` : '',
      statsText ? `\nPortfolio Metrics:\n${statsText}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    docs.push(
      new Document<PortfolioDocMetadata>({
        id: 'profile-main',
        pageContent: profileText,
        metadata: {
          docId: 'profile-main',
          entityType: 'profile',
          entityId: 'personalInfo',
          title: `${info.name || 'Ganesha Raut'} — Contact & Profile`,
          url: '/contact',
          tags: ['contact', 'profile', 'email', 'phone', 'location', 'social', 'availability'],
          source: dataOrigin,
        },
      })
    );
    countsByType.profile += 1;
  }

  // 2. Projects (summary card doc + cleaned Markdown README chunks)
  for (const p of snapshot.projects) {
    const slug = p.slug || slugify(p.title || p.id);
    const tags = parseTagList(p.techStack);
    const features = parseTagList(p.features);
    const projectUrl = `/project/${slug}`;
    const normalizedGithub = normalizeGithubUrl(p.githubUrl);
    const cleanSummary = p.description ? stripHtmlToMarkdown(String(p.description)).trim() : '';

    const summaryContent = [
      `# Project: ${p.title}`,
      `Details Page URL: ${projectUrl}`,
      `Category: ${p.category || 'Software Engineering'}`,
      p.featured ? `Featured: Yes (Flagship Project)` : '',
      tags.length ? `Tech Stack: ${tags.join(', ')}` : '',
      p.liveUrl ? `Live Demo URL: ${p.liveUrl}` : '',
      normalizedGithub ? `GitHub Repository: ${normalizedGithub}` : '',
      `Description: ${cleanSummary}`,
      features.length ? `Key Features: ${features.join('; ')}` : '',
      typeof p.views === 'number' ? `Engagement: ${p.views} views, ${p.likes || 0} likes` : '',
    ]
      .filter(Boolean)
      .join('\n');

    const baseMeta: PortfolioDocMetadata = {
      docId: `project-${p.id}-summary`,
      entityType: 'project',
      entityId: String(p.id),
      title: p.title,
      slug,
      url: projectUrl,
      category: p.category,
      tags,
      featured: Boolean(p.featured),
      image: p.image?.trim() || firstGalleryImage(p.images),
      externalLink: p.liveUrl || undefined,
      githubLink: normalizedGithub,
      summary: cleanSummary || undefined,
      features,
      chunkIndex: 0,
      source: dataOrigin,
    };

    docs.push(new Document<PortfolioDocMetadata>({ id: baseMeta.docId, pageContent: summaryContent, metadata: baseMeta }));

    if (p.readme && String(p.readme).trim().length > 40) {
      const cleanedReadme = stripHtmlToMarkdown(String(p.readme));
      if (cleanedReadme.replace(/[^a-z0-9]/gi, '').length >= 30) {
        const readmeChunks = await splitter.splitText(cleanedReadme);
        readmeChunks.forEach((chunk, idx) => {
          const strippedChunk = chunk.trim();
          if (strippedChunk.replace(/[^a-z0-9]/gi, '').length < 25) return;
          const chunkId = `project-${p.id}-readme-${idx}`;
          docs.push(
            new Document<PortfolioDocMetadata>({
              id: chunkId,
              pageContent: `Project: ${p.title} (${projectUrl}) — Architecture & Highlights:\n${strippedChunk}`,
              metadata: {
                ...baseMeta,
                docId: chunkId,
                chunkIndex: idx + 1,
                documentationUrl: `${projectUrl}#project-documentation`,
              },
            })
          );
        });
      }
    }
    countsByType.project += 1;
  }

  // 3. Services (with pricing plans, benefits, process, FAQs)
  for (const s of snapshot.services) {
    if (s.status && s.status === 'archived') continue;
    const slug = s.slug || slugify(s.title || s.id);
    const serviceUrl = `/services/${slug}`;
    const features = parseTagList(s.features);
    const benefits = parseTagList(s.benefits);
    const tech = parseTagList(s.techStack);
    const pricingPlans = Array.isArray(s.pricingPlans)
      ? s.pricingPlans
      : safeJsonParse<any[]>(s.pricingPlans, []);
    const faqs = Array.isArray(s.faqs) ? s.faqs : safeJsonParse<any[]>(s.faqs, []);
    const processSteps = Array.isArray(s.process) ? s.process : safeJsonParse<any[]>(s.process, []);

    const plansText = pricingPlans
      .map((plan: any) =>
        `  * ${plan.name}: ${plan.price || ''} — ${plan.description || ''} (Features: ${parseTagList(plan.features).join(', ')})`
      )
      .join('\n');

    const faqsText = faqs
      .map((f: any) => `  Q: ${f.question}\n  A: ${f.answer}`)
      .join('\n');

    const processText = processSteps
      .map((step: any, i: number) => `  ${i + 1}. ${step.title}: ${step.description || ''}`)
      .join('\n');

    const priceDisplay = s.startingPrice || s.price || 'Flexible / Custom Quote';
    const cleanSvcShort = stripHtmlToMarkdown(String(s.shortDescription || s.description || ''));
    const cleanSvcLong = s.longDescription ? stripHtmlToMarkdown(String(s.longDescription)) : '';
    const serviceBody = [
      `# Service: ${s.title}`,
      `Details Page URL: ${serviceUrl}`,
      s.category ? `Category: ${s.category}` : '',
      `Starting Price: ${priceDisplay}`,
      s.deliveryTime ? `Delivery Time: ${s.deliveryTime}` : '',
      (s.isPopular || s.popular) ? `Popularity: Most Popular Service` : '',
      `Summary: ${cleanSvcShort}`,
      cleanSvcLong ? `Overview: ${cleanSvcLong}` : '',
      features.length ? `Included Features: ${features.join('; ')}` : '',
      benefits.length ? `Benefits: ${benefits.join('; ')}` : '',
      tech.length ? `Tech Stack: ${tech.join(', ')}` : '',
      plansText ? `Pricing Plans:\n${plansText}` : '',
      processText ? `Development Process:\n${processText}` : '',
      faqsText ? `FAQs:\n${faqsText}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    const serviceChunks = await splitter.splitText(serviceBody);
    serviceChunks.forEach((chunk, idx) => {
      const chunkId = `service-${s.id}-${idx}`;
      docs.push(
        new Document<PortfolioDocMetadata>({
          id: chunkId,
          pageContent: chunk,
          metadata: {
            docId: chunkId,
            entityType: 'service',
            entityId: String(s.id),
            title: s.title,
            slug,
            summary: cleanSvcShort || undefined,
            url: serviceUrl,
            category: s.category || 'Freelance Service',
            tags: [...tech, slug, 'service', 'pricing'],
            featured: Boolean(s.isPopular || s.popular),
            price: priceDisplay,
            image: s.featuredImage?.trim() || s.posterImage?.trim() || firstGalleryImage(s.galleryImages),
            features,
            badge: s.icon || undefined,
            chunkIndex: idx,
            source: dataOrigin,
          },
        })
      );
    });
    countsByType.service += 1;
  }

  // 4. Skills (grouped by category + overall catalog)
  {
    const byCat = new Map<string, Array<{ name: string; level: number }>>();
    for (const sk of snapshot.skills) {
      const cat = sk.category || 'General';
      if (!byCat.has(cat)) byCat.set(cat, []);
      byCat.get(cat)!.push({ name: sk.name, level: Number(sk.level) || 80 });
    }

    const allSkillLines: string[] = ['# Complete Technical Skills Inventory'];
    for (const [category, items] of byCat.entries()) {
      const formatted = items.map((i) => `${i.name} (${i.level}%)`).join(', ');
      allSkillLines.push(`- ${category}: ${formatted}`);
      const docId = `skill-cat-${slugify(category)}`;
      docs.push(
        new Document<PortfolioDocMetadata>({
          id: docId,
          pageContent: `# Skills Category: ${category}\nTechnologies & Proficiency:\n${items.map((i) => `- ${i.name}: ${i.level}% proficiency`).join('\n')}\nSkills Page URL: /skills`,
          metadata: {
            docId,
            entityType: 'skill',
            entityId: slugify(category),
            title: `${category} Skills`,
            url: '/skills',
            category,
            tags: items.map((i) => i.name),
            source: dataOrigin,
          },
        })
      );
      countsByType.skill += 1;
    }

    if (byCat.size > 0) {
      docs.push(
        new Document<PortfolioDocMetadata>({
          id: 'skill-all-overview',
          pageContent: allSkillLines.join('\n') + '\nSkills Page URL: /skills',
          metadata: {
            docId: 'skill-all-overview',
            entityType: 'skill',
            entityId: 'all-skills',
            title: 'All Technical Skills & Stack',
            url: '/skills',
            tags: snapshot.skills.map((s: any) => s.name),
            source: dataOrigin,
          },
        })
      );
    }
  }

  // 5. Certificates
  for (const c of snapshot.certificates) {
    const slug = c.slug || slugify(c.title || c.id);
    const certUrl = `/certificate/${slug}`;
    const skillsList = parseTagList(c.skills);
    const docId = `cert-${c.id}`;

    docs.push(
      new Document<PortfolioDocMetadata>({
        id: docId,
        pageContent: [
          `# Certificate: ${c.title}`,
          `Issued By: ${c.organization}`,
          `Issue Date: ${c.issueDate}`,
          skillsList.length ? `Verified Skills: ${skillsList.join(', ')}` : '',
          c.verifyUrl ? `Verification URL: ${c.verifyUrl}` : '',
          `Details Page URL: ${certUrl}`,
        ]
          .filter(Boolean)
          .join('\n'),
        metadata: {
          docId,
          entityType: 'certificate',
          entityId: String(c.id),
          title: c.title,
          slug,
          url: certUrl,
          issuer: c.organization,
          date: c.issueDate,
          image: c.image || undefined,
          externalLink: c.verifyUrl || undefined,
          tags: skillsList,
          source: dataOrigin,
        },
      })
    );
    countsByType.certificate += 1;
  }

  // 6. Testimonials
  if (snapshot.testimonials.length > 0) {
    const lines = snapshot.testimonials.map(
      (t: any) => `- "${t.content}" — ${t.name}, ${t.role}${t.company ? ` at ${t.company}` : ''} (${t.rating || 5}/5 stars)`
    );
    docs.push(
      new Document<PortfolioDocMetadata>({
        id: 'testimonials-all',
        pageContent: `# Client Testimonials & Reviews\n${lines.join('\n')}`,
        metadata: {
          docId: 'testimonials-all',
          entityType: 'testimonial',
          entityId: 'testimonials',
          title: 'Client Testimonials & Reviews',
          url: '/#testimonials',
          tags: ['testimonial', 'review', 'feedback', 'client', 'rating'],
          source: dataOrigin,
        },
      })
    );
    countsByType.testimonial = snapshot.testimonials.length;
  }

  // 7. Career Timeline
  if (snapshot.timeline.length > 0) {
    const lines = snapshot.timeline.map((t: any) => {
      const ach = parseTagList(t.achievements);
      const sk = parseTagList(t.skills);
      return [
        `- **${t.year} — ${t.title}**: ${t.description}`,
        ach.length ? `  Achievements: ${ach.join('; ')}` : '',
        sk.length ? `  Skills: ${sk.join(', ')}` : '',
      ]
        .filter(Boolean)
        .join('\n');
    });
    docs.push(
      new Document<PortfolioDocMetadata>({
        id: 'timeline-career',
        pageContent: `# Career Experience & Timeline\n${lines.join('\n')}\nAbout & Resume URLs: /about, /resume`,
        metadata: {
          docId: 'timeline-career',
          entityType: 'timeline',
          entityId: 'timeline',
          title: 'Career Experience & Timeline',
          url: '/about',
          tags: ['career', 'experience', 'timeline', 'history', 'resume'],
          source: dataOrigin,
        },
      })
    );
    countsByType.timeline = snapshot.timeline.length;
  }

  // 8. CMS Documents (Blogs & Legal/Static Pages)
  for (const d of snapshot.documents) {
    const docUrl = d.type === 'blog' ? `/blog/${d.slug}` : `/${d.slug}`;
    const tags = parseTagList(d.tags);
    const cleanExcerpt = d.excerpt ? stripHtmlToMarkdown(String(d.excerpt)) : '';
    const cleanContent = d.content ? stripHtmlToMarkdown(String(d.content)) : '';
    const fullText = [
      `# ${d.type === 'blog' ? 'Blog Article' : 'Page'}: ${d.title}`,
      `URL: ${docUrl}`,
      d.category ? `Category: ${d.category}` : '',
      d.author ? `Author: ${d.author}` : '',
      cleanExcerpt ? `Summary: ${cleanExcerpt}` : '',
      tags.length ? `Tags: ${tags.join(', ')}` : '',
      cleanContent ? `\nContent:\n${cleanContent}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    const chunks = await splitter.splitText(fullText);
    chunks.forEach((chunk, idx) => {
      const chunkId = `cms-${d.id}-${idx}`;
      docs.push(
        new Document<PortfolioDocMetadata>({
          id: chunkId,
          pageContent: chunk,
          metadata: {
            docId: chunkId,
            entityType: 'document',
            entityId: String(d.id),
            title: d.title,
            slug: d.slug,
            url: docUrl,
            category: d.category || d.type,
            tags,
            featured: Boolean(d.featured),
            chunkIndex: idx,
            source: dataOrigin,
          },
        })
      );
    });
    countsByType.document += 1;
  }

  return { docs, countsByType };
}

// ─── Global Vector Store Singleton & Lifecycle ───────────────────────────────

interface CachedVectorState {
  store: PortfolioVectorStore;
  stats: VectorStoreStats;
  builtAtMs: number;
}

const VECTOR_SCHEMA_VERSION = 'v7-project-sources';

const globalForVector = globalThis as unknown as {
  __gravitasPortfolioVectorState?: CachedVectorState | null;
  __gravitasPortfolioVectorPromise?: Promise<CachedVectorState> | null;
  __gravitasVectorSchemaVersion?: string;
};

function computeCorpusHash(snapshot: RawCorpusSnapshot): string {
  const hashable = {
    schemaVersion: VECTOR_SCHEMA_VERSION,
    source: snapshot.source,
    personalInfo: snapshot.personalInfo,
    projects: snapshot.projects.map((p) => ({
      id: p.id, slug: p.slug, title: p.title, description: p.description, updatedAt: p.updatedAt,
      category: p.category, techStack: p.techStack, features: p.features, readme: p.readme,
      image: p.image, images: p.images, githubUrl: p.githubUrl, liveUrl: p.liveUrl,
    })),
    skills: snapshot.skills.map((s) => ({ id: s.id, name: s.name, level: s.level })),
    services: snapshot.services.map((s) => ({ id: s.id, title: s.title, updatedAt: s.updatedAt, price: s.startingPrice || s.price })),
    certificates: snapshot.certificates.map((c) => ({ id: c.id, title: c.title, image: c.image })),
    testimonials: snapshot.testimonials.map((t) => ({ id: t.id, content: t.content })),
    timeline: snapshot.timeline.map((t) => ({ year: t.year, title: t.title })),
    documents: snapshot.documents.map((d) => ({ id: d.id, slug: d.slug, updatedAt: d.updatedAt })),
    socialLinks: snapshot.socialLinks.map((s) => ({ platform: s.platform, url: s.url })),
  };
  return crypto.createHash('sha256').update(JSON.stringify(hashable)).digest('hex').slice(0, 16);
}

function tryReadPersistedSnapshot(expectedHash: string, expectedBackend: string): {
  records: Array<{ vector: number[]; pageContent: string; metadata: PortfolioDocMetadata; id?: string }>;
  stats: VectorStoreStats;
} | null {
  try {
    if (!fs.existsSync(PERSIST_PATH)) return null;
    const raw = fs.readFileSync(PERSIST_PATH, 'utf-8');
    const parsed = JSON.parse(raw);
    if (
      parsed?.stats?.corpusHash === expectedHash &&
      parsed?.stats?.embeddingBackend === expectedBackend &&
      Array.isArray(parsed?.records) &&
      parsed.records.length > 0
    ) {
      return parsed;
    }
  } catch {
    // Ignore corrupt or unavailable cache
  }
  return null;
}

function tryWritePersistedSnapshot(store: PortfolioVectorStore, stats: VectorStoreStats): string | null {
  try {
    const dir = path.dirname(PERSIST_PATH);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    const payload = {
      stats,
      ...store.serialize(),
    };
    fs.writeFileSync(PERSIST_PATH, JSON.stringify(payload), 'utf-8');
    return PERSIST_PATH;
  } catch {
    // Read-only filesystem (e.g. Vercel serverless) — in-memory store still works
    return null;
  }
}

export function invalidatePortfolioVectorStore(): void {
  globalForVector.__gravitasPortfolioVectorState = null;
  globalForVector.__gravitasPortfolioVectorPromise = null;
  const g = globalThis as unknown as { __gravitasResponseCache?: Map<string, unknown> };
  g.__gravitasResponseCache?.clear();
}

async function buildOrLoadVectorState(forceRebuild = false): Promise<CachedVectorState> {
  const existing = globalForVector.__gravitasPortfolioVectorState;
  const hasStalePrototype = Boolean(
    existing &&
      (typeof existing.store?.filterEntities !== 'function' ||
        typeof existing.store?.getEntityChunks !== 'function')
  );

  if (globalForVector.__gravitasVectorSchemaVersion !== VECTOR_SCHEMA_VERSION || hasStalePrototype) {
    invalidatePortfolioVectorStore();
    globalForVector.__gravitasVectorSchemaVersion = VECTOR_SCHEMA_VERSION;
  }

  const validExisting = globalForVector.__gravitasPortfolioVectorState;
  if (!forceRebuild && validExisting && Date.now() - validExisting.builtAtMs < VECTOR_TTL_MS) {
    return validExisting;
  }

  const snapshot = await loadRawCorpusSnapshot();
  const corpusHash = computeCorpusHash(snapshot);
  const useOpenAI = Boolean(snapshot.openaiKey && snapshot.openaiKey.trim());
  const embeddingBackend: 'openai' | 'hybrid-local-512d' = useOpenAI ? 'openai' : 'hybrid-local-512d';

  if (!forceRebuild && existing && existing.stats.corpusHash === corpusHash) {
    existing.builtAtMs = Date.now();
    return existing;
  }

  const embeddings: Embeddings = useOpenAI
    ? new OpenAIEmbeddings({ apiKey: snapshot.openaiKey, model: 'text-embedding-3-small' })
    : new HybridLocalEmbeddings();

  const store = new PortfolioVectorStore(embeddings);

  // Try loading persisted vector snapshot if corpus hash matches
  if (!forceRebuild) {
    const persisted = tryReadPersistedSnapshot(corpusHash, embeddingBackend);
    if (persisted) {
      await store.loadSerialized(persisted);
      const state: CachedVectorState = {
        store,
        stats: { ...persisted.stats, ready: true },
        builtAtMs: Date.now(),
      };
      globalForVector.__gravitasPortfolioVectorState = state;
      return state;
    }
  }

  const { docs, countsByType } = await buildDocumentsFromCorpus(snapshot);
  await store.addDocuments(docs);

  const entityTotal = Object.values(countsByType).reduce((acc, n) => acc + n, 0);
  const stats: VectorStoreStats = {
    ready: true,
    source: snapshot.source,
    corpusHash,
    documentCount: entityTotal,
    chunkCount: docs.length,
    embeddingBackend,
    countsByType,
    lastIndexedAt: new Date().toISOString(),
    persistedPath: null,
  };

  stats.persistedPath = tryWritePersistedSnapshot(store, stats);

  const state: CachedVectorState = {
    store,
    stats,
    builtAtMs: Date.now(),
  };
  globalForVector.__gravitasPortfolioVectorState = state;
  return state;
}

export async function getPortfolioVectorStore(forceRebuild = false): Promise<CachedVectorState> {
  if (!forceRebuild && globalForVector.__gravitasPortfolioVectorPromise) {
    return globalForVector.__gravitasPortfolioVectorPromise;
  }
  const promise = buildOrLoadVectorState(forceRebuild).finally(() => {
    globalForVector.__gravitasPortfolioVectorPromise = null;
  });
  globalForVector.__gravitasPortfolioVectorPromise = promise;
  return promise;
}

export async function searchPortfolioVectorDB(
  query: string,
  options: { k?: number; entityType?: EntityType | EntityType[] } = {}
): Promise<{ hits: VectorSearchHit[]; stats: VectorStoreStats }> {
  const { store, stats } = await getPortfolioVectorStore(false);
  const filter: VectorFilter | undefined = options.entityType
    ? { entityType: options.entityType }
    : undefined;
  const hits = await store.hybridSearch(query, {
    k: options.k ?? 6,
    filter,
    diversifyByEntity: true,
  });
  return { hits, stats };
}

export async function getPortfolioVectorStats(): Promise<VectorStoreStats> {
  const { stats } = await getPortfolioVectorStore(false);
  return stats;
}
