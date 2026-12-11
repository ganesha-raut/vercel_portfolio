import { z } from 'zod';

// ─── Structured Generative UI Artifact Schemas ───────────────────────────────

export const ArtifactTypeSchema = z.enum([
  'webpage',
  'dashboard',
  'gallery',
  'timeline',
  'comparison',
  'calculator',
  'chart',
  'interactive',
]);

export const ResponseTypeSchema = z.enum(['text', 'artifact', 'hybrid']);

export const StructuredArtifactItemSchema = z.object({
  id: z.string(),
  entityType: z.string(),
  title: z.string(),
  description: z.string().default(''),
  category: z.string().default(''),
  techStack: z.array(z.string()).default([]),
  imageUrl: z.string().nullable().optional(),
  image: z.string().optional(),
  liveUrl: z.string().nullable().optional(),
  githubUrl: z.string().nullable().optional(),
  detailsUrl: z.string().nullable().optional(),
  url: z.string().optional(),
  price: z.string().optional(),
  issuer: z.string().optional(),
  date: z.string().optional(),
  features: z.array(z.string()).default([]),
  architecture: z.string().nullable().optional(),
});

export const ArtifactDataSchema = z.object({
  id: z.string().min(1).max(80),
  title: z.string().min(1).max(160),
  description: z.string().max(400).default(''),
  type: ArtifactTypeSchema.default('webpage'),
  html: z.string().max(32_000),
  css: z.string().max(16_000).default(''),
  javascript: z.string().max(16_000).default(''),
  version: z.number().int().min(1).default(1),
  data: z.array(StructuredArtifactItemSchema).optional(),
});

export const StructuredAIResponseSchema = z.object({
  response_type: ResponseTypeSchema,
  message: z.string().default(''),
  card_notes: z.record(z.string().max(160), z.string().max(320)).optional(),
  artifact: ArtifactDataSchema.nullable().default(null),
});

export type ArtifactType = z.infer<typeof ArtifactTypeSchema>;
export type ResponseType = z.infer<typeof ResponseTypeSchema>;
export type StructuredArtifactItem = z.infer<typeof StructuredArtifactItemSchema>;
export type ArtifactData = z.infer<typeof ArtifactDataSchema>;
export type StructuredAIResponse = z.infer<typeof StructuredAIResponseSchema>;

// ─── Security Sanitization & Completeness Checks ─────────────────────────────

const BLOCKED_JS_PATTERNS: Array<{ re: RegExp; reason: string }> = [
  { re: /\bdocument\s*\.\s*cookie\b/gi, reason: 'blocked document.cookie' },
  { re: /\b(?:localStorage|sessionStorage|indexedDB)\b/gi, reason: 'blocked storage access' },
  { re: /\bwindow\s*\.\s*(?:parent|top|opener)\b/gi, reason: 'blocked parent window access' },
  { re: /\beval\s*\(|\bnew\s+Function\s*\(|\bFunction\s*\(/g, reason: 'blocked dynamic code evaluation' },
  { re: /\b(?:fetch|XMLHttpRequest|WebSocket|EventSource)\b/gi, reason: 'blocked unauthorized network API' },
  { re: /\bnavigator\s*\.\s*sendBeacon\b/gi, reason: 'blocked sendBeacon' },
  { re: /\bimport\s*\(/gi, reason: 'blocked dynamic import' },
  { re: /\bdocument\s*\.\s*write\b/gi, reason: 'blocked document.write' },
];

const BLOCKED_HTML_TAGS = /<\/?(?:iframe|object|embed|applet|base|meta|link|form)\b[^>]*>/gi;

export function isSafeResourceUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed === '#') return true;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return true;
  if (/^https?:\/\//i.test(trimmed)) return true;
  if (/^data:image\/(?:png|jpeg|jpg|webp|gif|svg\+xml);base64,/i.test(trimmed)) return true;
  return false;
}

/**
 * Check whether JS has balanced braces/parens/brackets outside string literals (detects mid-output truncation).
 */
export function isBalancedJavaScript(code: string): boolean {
  const trimmed = code.trim();
  if (!trimmed) return true;
  let braces = 0;
  let parens = 0;
  let brackets = 0;
  let inSingle = false;
  let inDouble = false;
  let inTemplate = false;
  let escaped = false;

  for (let i = 0; i < trimmed.length; i++) {
    const ch = trimmed[i];
    if (escaped) {
      escaped = false;
      continue;
    }
    if (ch === '\\') {
      escaped = true;
      continue;
    }
    if (inSingle) {
      if (ch === "'") inSingle = false;
      continue;
    }
    if (inDouble) {
      if (ch === '"') inDouble = false;
      continue;
    }
    if (inTemplate) {
      if (ch === '`') inTemplate = false;
      continue;
    }
    if (ch === "'") { inSingle = true; continue; }
    if (ch === '"') { inDouble = true; continue; }
    if (ch === '`') { inTemplate = true; continue; }
    if (ch === '{') braces++;
    else if (ch === '}') braces--;
    else if (ch === '(') parens++;
    else if (ch === ')') parens--;
    else if (ch === '[') brackets++;
    else if (ch === ']') brackets--;

    if (braces < 0 || parens < 0 || brackets < 0) return false;
  }

  return !inSingle && !inDouble && !inTemplate && braces === 0 && parens === 0 && brackets === 0;
}

function stripWrapperTags(raw: string): string {
  return raw
    .replace(/<\/?canvas-html>/gi, '')
    .replace(/^```[a-zA-Z0-9_-]*\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
}

export function sanitizeArtifactHtml(rawHtml: string): { html: string; warnings: string[] } {
  const warnings: string[] = [];
  let html = stripWrapperTags(rawHtml).slice(0, 30_000);

  if (BLOCKED_HTML_TAGS.test(html)) {
    warnings.push('Stripped disallowed HTML tags (iframe/object/embed/base/meta/form)');
    html = html.replace(BLOCKED_HTML_TAGS, '');
  }

  html = html.replace(/\s+on(?:load|error|mouseover|focus)\s*=\s*["'][^"']*fetch\([^"']*["']/gi, '');

  html = html.replace(/(href|src)\s*=\s*["']([^"']*)["']/gi, (_full, attr: string, val: string) => {
    const clean = val.trim();
    if (/^\s*(?:javascript|vbscript|data:text\/html)/i.test(clean) || !isSafeResourceUrl(clean)) {
      warnings.push(`Blocked unsafe ${attr} URL`);
      return `${attr}="#"`;
    }
    return `${attr}="${clean}"`;
  });

  return { html: html.trim(), warnings };
}

export function sanitizeArtifactCss(rawCss: string): { css: string; warnings: string[] } {
  const warnings: string[] = [];
  let css = stripWrapperTags(rawCss).slice(0, 15_000);

  if (/@import\b/i.test(css)) {
    warnings.push('Stripped external @import from CSS');
    css = css.replace(/@import\s+[^;]+;/gi, '');
  }
  if (/expression\s*\(|javascript:/i.test(css)) {
    warnings.push('Stripped unsafe CSS expression/URL');
    css = css.replace(/expression\s*\([^)]*\)/gi, '').replace(/javascript:[^;}"']*/gi, '');
  }
  css = css.replace(/url\s*\(\s*["']?(?!data:image\/)([^"')]+)["']?\s*\)/gi, 'none');

  return { css: css.trim(), warnings };
}

export function sanitizeArtifactJs(rawJs: string): { javascript: string; warnings: string[]; truncated: boolean } {
  const warnings: string[] = [];
  let js = stripWrapperTags(rawJs).slice(0, 15_000);

  for (const rule of BLOCKED_JS_PATTERNS) {
    if (rule.re.test(js)) {
      warnings.push(rule.reason);
      js = js.replace(rule.re, '/* blocked */ void 0');
    }
  }

  js = js.replace(/<\/script>/gi, '<\\/script>');

  const balanced = isBalancedJavaScript(js);
  if (!balanced) {
    warnings.push('Detected incomplete/truncated JavaScript; skipped unsafe script execution');
    js = '';
  }

  return { javascript: js.trim(), warnings, truncated: !balanced };
}

export function validateAndSanitizeArtifact(
  raw: ArtifactData,
  previousArtifact?: ArtifactData | null
): { artifact: ArtifactData; warnings: string[]; truncated: boolean } {
  const htmlRes = sanitizeArtifactHtml(raw.html);
  const cssRes = sanitizeArtifactCss(raw.css);
  const jsRes = sanitizeArtifactJs(raw.javascript);

  const isUpdate = Boolean(previousArtifact && previousArtifact.id === raw.id);
  const nextVersion = isUpdate
    ? Math.max((previousArtifact?.version ?? 1) + 1, raw.version)
    : Math.max(1, raw.version || 1);

  const safeData = Array.isArray(raw.data)
    ? raw.data.map((item) => {
        const safeImg =
          (item.imageUrl && isSafeResourceUrl(item.imageUrl) ? item.imageUrl : undefined) ||
          (item.image && isSafeResourceUrl(item.image) ? item.image : undefined);
        const safeDetails =
          (item.detailsUrl && isSafeResourceUrl(item.detailsUrl) ? item.detailsUrl : undefined) ||
          (item.url && isSafeResourceUrl(item.url) ? item.url : undefined);
        return {
          ...item,
          description: item.description || '',
          techStack: Array.isArray(item.techStack) ? item.techStack : [],
          features: Array.isArray(item.features) ? item.features : [],
          imageUrl: safeImg || null,
          image: safeImg,
          detailsUrl: safeDetails || null,
          url: safeDetails,
          liveUrl: item.liveUrl && isSafeResourceUrl(item.liveUrl) ? item.liveUrl : null,
          githubUrl: item.githubUrl && isSafeResourceUrl(item.githubUrl) ? item.githubUrl : null,
          architecture: item.architecture ?? null,
        };
      })
    : undefined;

  return {
    artifact: {
      id: raw.id.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 64) || `artifact-${Date.now()}`,
      title: raw.title.trim() || 'Interactive Portfolio View',
      description: raw.description.trim(),
      type: raw.type,
      html: htmlRes.html,
      css: cssRes.css,
      javascript: jsRes.javascript,
      version: nextVersion,
      data: safeData,
    },
    warnings: [...htmlRes.warnings, ...cssRes.warnings, ...jsRes.warnings],
    truncated: jsRes.truncated,
  };
}

// ─── Resilient Structured Output Parser ──────────────────────────────────────

function tryParseJsonCandidate(raw: string): unknown | null {
  const trimmed = raw.trim();
  const candidates: string[] = [trimmed];

  const fenced = /```(?:json)?\s*([\s\S]*?)```/i.exec(trimmed);
  if (fenced?.[1]) candidates.unshift(fenced[1].trim());

  const firstBrace = trimmed.indexOf('{');
  const lastBrace = trimmed.lastIndexOf('}');
  if (firstBrace >= 0 && lastBrace > firstBrace) {
    candidates.push(trimmed.slice(firstBrace, lastBrace + 1));
  }

  for (const cand of candidates) {
    if (!cand.startsWith('{')) continue;
    try {
      return JSON.parse(cand);
    } catch {
      // try next candidate
    }
  }
  return null;
}

function extractHtmlCssJsFromMixed(raw: string): { html: string; css: string; js: string } {
  let htmlPart = raw;
  let cssPart = '';
  let jsPart = '';

  const styleMatches = htmlPart.match(/<style[^>]*>([\s\S]*?)<\/style>/gi);
  if (styleMatches) {
    cssPart = styleMatches.map((s) => s.replace(/<\/?style[^>]*>/gi, '')).join('\n');
    htmlPart = htmlPart.replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '');
  }
  const scriptMatches = htmlPart.match(/<script[^>]*>([\s\S]*?)<\/script>/gi);
  if (scriptMatches) {
    jsPart = scriptMatches.map((s) => s.replace(/<\/?script[^>]*>/gi, '')).join('\n');
    htmlPart = htmlPart.replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '');
  }

  return { html: htmlPart.trim(), css: cssPart.trim(), js: jsPart.trim() };
}

export function parseStructuredAIResponse(
  rawText: string,
  previousArtifact?: ArtifactData | null
): { structured: StructuredAIResponse; warnings: string[]; needsRepair: boolean } {
  const trimmed = rawText.trim();
  const jsonCandidate = tryParseJsonCandidate(trimmed);

  if (jsonCandidate && typeof jsonCandidate === 'object') {
    const obj = jsonCandidate as Record<string, unknown>;
    const notes = StructuredAIResponseSchema.shape.card_notes.safeParse(obj.card_notes);
    const card_notes = notes.success ? notes.data : undefined;
    const rawArt = obj.artifact && typeof obj.artifact === 'object' ? (obj.artifact as Record<string, unknown>) : null;

    if (rawArt && typeof rawArt.html === 'string' && rawArt.html.trim().length > 0) {
      const candidateArtifact: ArtifactData = {
        id: String(rawArt.id || previousArtifact?.id || `artifact-${Date.now()}`),
        title: String(rawArt.title || 'Interactive Portfolio Artifact'),
        description: String(rawArt.description || ''),
        type: ArtifactTypeSchema.safeParse(rawArt.type).success
          ? (rawArt.type as ArtifactType)
          : 'webpage',
        html: String(rawArt.html),
        css: String(rawArt.css || ''),
        javascript: String(rawArt.javascript || ''),
        version: Number(rawArt.version) || (previousArtifact ? previousArtifact.version + 1 : 1),
      };
      const sanitized = validateAndSanitizeArtifact(candidateArtifact, previousArtifact);
      const rType = ResponseTypeSchema.safeParse(obj.response_type).success
        ? (obj.response_type as ResponseType)
        : obj.message
          ? 'hybrid'
          : 'artifact';

      return {
        structured: {
          response_type: rType,
          message: String(obj.message || '').trim(),
          card_notes,
          artifact: sanitized.artifact,
        },
        warnings: sanitized.warnings,
        needsRepair: sanitized.truncated,
      };
    }

    if (typeof obj.message === 'string') {
      const msgText = obj.message.trim();
      // If LLM accidentally placed ```html ... ``` or raw <div>/<style> inside `message` with `artifact: null`,
      // extract it into a proper Artifact so raw HTML is NEVER rendered as plain text in chat.
      const fencedInMsg = /```html\s*([\s\S]*?)```/i.exec(msgText);
      const rawHtmlMatch = /<(?:div|section|style)\b[^>]*>[\s\S]*<\/(?:div|section|style)>/i.exec(msgText);
      const rawHtmlInMsg =
        fencedInMsg?.[1] && /<(?:div|section|style|article|table|select|button)\b/i.test(fencedInMsg[1])
          ? fencedInMsg[1]
          : rawHtmlMatch?.[0] || null;

      if (rawHtmlInMsg) {
        const extracted = extractHtmlCssJsFromMixed(rawHtmlInMsg);
        const sanitized = validateAndSanitizeArtifact(
          {
            id: previousArtifact?.id || `artifact-${Date.now()}`,
            title: previousArtifact?.title || 'Interactive Portfolio View',
            description: 'Dynamically generated interactive UI',
            type: 'webpage',
            html: extracted.html,
            css: extracted.css,
            javascript: extracted.js,
            version: previousArtifact ? previousArtifact.version + 1 : 1,
          },
          previousArtifact
        );
        const cleanProse = msgText
          .replace(fencedInMsg?.[0] || rawHtmlInMsg, '')
          .trim();
        return {
          structured: {
            response_type: cleanProse ? 'hybrid' : 'artifact',
            message: cleanProse,
            card_notes,
            artifact: sanitized.artifact,
          },
          warnings: sanitized.warnings,
          needsRepair: sanitized.truncated,
        };
      }

      return {
        structured: {
          response_type: 'text',
          message: msgText,
          card_notes,
          artifact: null,
        },
        warnings: [],
        needsRepair: false,
      };
    }
  }

  // Detect truncated/malformed JSON so raw JSON is NEVER shown to the user
  if (/^\s*(?:```json\s*)?\{\s*"response_type"/i.test(trimmed)) {
    const msgMatch = /"message"\s*:\s*"((?:[^"\\]|\\.)*)"/.exec(trimmed);
    const extractedMsg = msgMatch?.[1]
      ? msgMatch[1].replace(/\\n/g, '\n').replace(/\\"/g, '"')
      : '';
    return {
      structured: {
        response_type: 'text',
        message: extractedMsg,
        artifact: null,
      },
      warnings: ['Recovered from truncated/malformed structured JSON'],
      needsRepair: true,
    };
  }

  // Fallback: handle <canvas-html>...</canvas-html> or ```html ... ``` blocks
  const canvasMatch = /<canvas-html>([\s\S]*?)(?:<\/canvas-html>|$)/i.exec(trimmed);
  const fencedHtml = /```html\s*([\s\S]*?)```/i.exec(trimmed);
  const rawHtmlBlock =
    canvasMatch?.[1] ||
    (fencedHtml?.[1] && /<(?:div|section|style|article)\b/i.test(fencedHtml[1]) ? fencedHtml[1] : null);

  if (rawHtmlBlock) {
    const extracted = extractHtmlCssJsFromMixed(rawHtmlBlock);

    const prose = trimmed
      .replace(canvasMatch?.[0] || fencedHtml?.[0] || '', '')
      .trim();

    const sanitized = validateAndSanitizeArtifact(
      {
        id: previousArtifact?.id || `artifact-${Date.now()}`,
        title: previousArtifact?.title || 'Interactive Portfolio View',
        description: 'Dynamically generated interactive UI',
        type: 'webpage',
        html: extracted.html,
        css: extracted.css,
        javascript: extracted.js,
        version: previousArtifact ? previousArtifact.version + 1 : 1,
      },
      previousArtifact
    );

    return {
      structured: {
        response_type: prose ? 'hybrid' : 'artifact',
        message: prose,
        artifact: sanitized.artifact,
      },
      warnings: sanitized.warnings,
      needsRepair: sanitized.truncated,
    };
  }

  // Plain conversational text response
  return {
    structured: {
      response_type: 'text',
      message: trimmed,
      artifact: null,
    },
    warnings: [],
    needsRepair: false,
  };
}
