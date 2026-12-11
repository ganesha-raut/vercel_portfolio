'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MessageCircle, X, Bot, Send, Loader2, CalendarDays,
  BrainCircuit,
  Globe, Copy, Check, Maximize2, Sparkles,
} from 'lucide-react';
import ChatPortfolioCards from '@/components/portfolio/ChatPortfolioCards';
import ChatProjectComparison from '@/components/portfolio/ChatProjectComparison';
import { PROJECT_SHOWCASE_COPY } from '@/lib/project-showcase';
import { useStreamingChat, ChatMessage, ThinkingStep, AssistantMode } from '@/hooks/useStreamingChat';
import ArtifactRenderer from '@/components/portfolio/ArtifactRenderer';
import { BOOKING_COPY, CHAT_COPY, CHAT_LANGUAGES, CHAT_LOCALES, normalizeChatLanguage, type ChatLanguage } from '@/lib/chat-language';
import { usePortfolio } from '@/components/portfolio/PortfolioDataProvider';

// ═══════════════════════════════════════════════════════════════════
//  SECTION 1 — CUSTOM MARKDOWN RENDERER
//  No react-markdown dependency — 100% reliable custom parser
// ═══════════════════════════════════════════════════════════════════

interface MarkdownProps { text: string; isUser?: boolean }

function sanitizeMarkdownDisplay(raw: string): string {
  // Preserve fenced code blocks while cleaning stray HTML in prose and table cells
  const segments = raw.split(/(```[\s\S]*?```)/g);
  return segments
    .map((seg, i) => {
      if (i % 2 === 1) return seg;
      let s = seg;
      s = s.replace(/<!--[\s\S]*?-->/g, ' ');
      s = s.replace(/<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi, (_m, href: string, body: string) => {
        const cleanBody = body.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
        const cleanHref = href.split(/["'\s<>]/)[0].trim();
        return cleanBody && cleanHref ? `[${cleanBody}](${cleanHref})` : cleanBody || '';
      });
      s = s.replace(/<(?:strong|b)[^>]*>([\s\S]*?)<\/(?:strong|b)>/gi, '**$1**');
      s = s.replace(/<(?:em|i)[^>]*>([\s\S]*?)<\/(?:em|i)>/gi, '*$1*');
      s = s.replace(/<code[^>]*>([\s\S]*?)<\/code>/gi, '`$1`');
      s = s
        .split('\n')
        .map((line) => {
          if (line.trim().startsWith('|')) {
            return line.replace(/<br\s*\/?>/gi, '\u000B');
          }
          return line.replace(/<br\s*\/?>/gi, '\n');
        })
        .join('\n');
      s = s.replace(/<\/?(?:div|sub|sup|p|span|section|ul|ol|li|table|thead|tbody|tr|th|td|img|details|summary|hr)[^>]*>/gi, '\n');
      s = s.replace(/<[^>]+>/g, '');
      s = s.replace(/^>\s*\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*$/gim, (_m, kind: string) => `> **${kind}:**`);
      s = s.replace(/&nbsp;/gi, ' ').replace(/&amp;/gi, '&');
      return s;
    })
    .join('');
}

function MarkdownBlock({ text, isUser = false }: MarkdownProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const cleanText = sanitizeMarkdownDisplay(text);

  const copyCode = (code: string, id: string) => {
    navigator.clipboard.writeText(code).catch(() => {});
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Inline markdown: bold, italic, inline-code, links
  const renderInline = (raw: string): React.ReactNode => {
    const parts: React.ReactNode[] = [];
    let remaining = raw;
    let i = 0;

    const patterns: { re: RegExp; render: (m: RegExpExecArray) => React.ReactNode }[] = [
      {
        re: /\*\*\*(.+?)\*\*\*/,
        render: (m) => <strong key={`bi-${i++}`} className="font-bold italic">{m[1]}</strong>,
      },
      {
        re: /\*\*(.+?)\*\*/,
        render: (m) => <strong key={`b-${i++}`} className={`font-semibold ${isUser ? 'text-white' : 'text-violet-700 dark:text-violet-300'}`}>{m[1]}</strong>,
      },
      {
        re: /\*(.+?)\*/,
        render: (m) => <em key={`i-${i++}`} className={`italic ${isUser ? 'opacity-90' : 'text-amber-700 dark:text-amber-300'}`}>{m[1]}</em>,
      },
      {
        re: /`([^`]+)`/,
        render: (m) => (
          <code key={`ic-${i++}`} className={`font-mono text-[10px] px-1.5 py-0.5 rounded-md ${isUser ? 'bg-white/20 text-white' : 'bg-cyan-50 dark:bg-cyan-950/60 text-cyan-700 dark:text-cyan-300 border border-cyan-200/70 dark:border-cyan-800/60'}`}>
            {m[1]}
          </code>
        ),
      },
      {
        re: /\[([^\]]+)\]\(([^)]+)\)/,
        render: (m) => {
          const href = m[2].trim();
          const isInternal = href.startsWith('/') || href.startsWith('#');
          return (
            <a
              key={`a-${i++}`}
              href={href}
              target={isInternal ? undefined : '_blank'}
              rel={isInternal ? undefined : 'noopener noreferrer'}
              className={`underline underline-offset-2 font-medium transition-colors ${isUser ? 'text-indigo-200 hover:text-white' : 'text-sky-600 dark:text-sky-400 hover:text-indigo-700 dark:hover:text-cyan-300'}`}
            >
              {m[1]}
            </a>
          );
        },
      },
      {
        re: /(https?:\/\/[^\s\)]+)/,
        render: (m) => {
          const url = m[1];
          let label = 'Visit Link 🔗';
          try {
            const parsed = new URL(url);
            if (parsed.hostname.includes('github.com')) label = 'GitHub Repo 🔗';
            else if (parsed.hostname.includes('linkedin.com')) label = 'LinkedIn 🔗';
            else if (parsed.hostname.includes('twitter.com') || parsed.hostname.includes('x.com')) label = 'X / Twitter 🔗';
            else if (parsed.hostname.includes('vercel.app') || parsed.hostname.includes('ganeshraut') || parsed.hostname.includes('ganesharaut')) label = 'Live Demo 🔗';
            else label = `${parsed.hostname} 🔗`;
          } catch {
            label = 'Visit Link 🔗';
          }
          return (
            <a key={`raw-a-${i++}`} href={url} target="_blank" rel="noopener noreferrer"
              className={`underline underline-offset-2 font-semibold ${isUser ? 'text-indigo-200 hover:text-white' : 'text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300'}`}>
              {label}
            </a>
          );
        },
      },
      {
        re: /#\b(home|about|projects|skills|services|certificates|contact|lordthongs)\b/,
        render: (m) => {
          const sectionId = m[1];
          const sectionName = sectionId === 'lordthongs' ? 'Admin' : sectionId.charAt(0).toUpperCase() + sectionId.slice(1);
          return (
            <a key={`sec-a-${i++}`} href={`#${sectionId}`}
              className={`underline underline-offset-2 font-semibold ${isUser ? 'text-indigo-200 hover:text-white' : 'text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300'}`}>
              {`Go to ${sectionName} 🚀`}
            </a>
          );
        },
      },
    ];

    while (remaining.length > 0) {
      let earliest: { index: number; match: RegExpExecArray; renderFn: (m: RegExpExecArray) => React.ReactNode } | null = null;

      for (const { re, render } of patterns) {
        const m = re.exec(remaining);
        if (m && (earliest === null || m.index < earliest.index)) {
          earliest = { index: m.index, match: m, renderFn: render };
        }
      }

      if (!earliest) {
        parts.push(<span key={`t-${i++}`}>{remaining}</span>);
        break;
      }

      if (earliest.index > 0) {
        parts.push(<span key={`t-${i++}`}>{remaining.slice(0, earliest.index)}</span>);
      }
      parts.push(earliest.renderFn(earliest.match));
      remaining = remaining.slice(earliest.index + earliest.match[0].length);
    }

    return <>{parts}</>;
  };

  // Render table cell cleanly with multi-item stacking support (`\u000B` or ` • `)
  const renderTableCell = (cell: string) => {
    const items = cell
      .split(/\u000B|\s+•\s+/)
      .map((item) => item.trim())
      .filter(Boolean);

    if (items.length <= 1) {
      return renderInline(cell);
    }

    return (
      <div className="space-y-1">
        {items.map((item, idx) => (
          <div key={idx} className="flex items-start gap-1.5 leading-snug">
            <span className="mt-1.5 w-1 h-1 rounded-full bg-indigo-400 dark:bg-indigo-500 flex-shrink-0" />
            <span>{renderInline(item)}</span>
          </div>
        ))}
      </div>
    );
  };

  // Attractive, responsive GFM Table renderer
  const renderTable = (lines: string[], startKey: string): React.ReactNode => {
    const parseRow = (l: string) =>
      l
        .replace(/^\|/, '')
        .replace(/\|$/, '')
        .split('|')
        .map((c) => c.trim());

    const rawRows = lines.map(parseRow).filter((r) => r.some(Boolean));
    if (rawRows.length === 0) return null;

    const head = rawRows[0];
    const hasSeparator =
      rawRows.length >= 2 &&
      rawRows[1].every((c) => c === '' || /^:?-{2,}:?$/.test(c.replace(/\s+/g, '')));
    const body = (hasSeparator ? rawRows.slice(2) : rawRows.slice(1)).filter(
      (r) => !r.every((c) => c === '' || /^:?-{2,}:?$/.test(c.replace(/\s+/g, '')))
    );

    return (
      <div
        key={startKey}
        className="overflow-x-auto my-2.5 rounded-xl border border-indigo-200/80 dark:border-indigo-800/60 shadow-sm bg-white/95 dark:bg-slate-900/90"
      >
        <table className="w-full text-[11px] border-collapse">
          <thead className="bg-gradient-to-r from-indigo-500/12 via-violet-500/12 to-cyan-500/12 dark:from-indigo-500/20 dark:via-violet-500/20 dark:to-cyan-500/20">
            <tr>
              {head.map((h, hi) => (
                <th
                  key={hi}
                  className="px-3 py-2 text-left font-bold text-[10.5px] uppercase tracking-wider text-indigo-950 dark:text-cyan-200 border-b border-indigo-200/80 dark:border-indigo-800/60 whitespace-nowrap"
                >
                  {renderInline(h)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {body.map((row, ri) => (
              <tr
                key={ri}
                className="odd:bg-white even:bg-slate-50/75 dark:odd:bg-slate-900/50 dark:even:bg-slate-800/35 hover:bg-indigo-50/50 dark:hover:bg-indigo-950/30 transition-colors"
              >
                {head.map((_, ci) => (
                  <td
                    key={ci}
                    className={`px-3 py-2 align-top leading-relaxed ${
                      ci === 0
                        ? 'font-semibold text-slate-900 dark:text-slate-100 min-w-[115px]'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {renderTableCell(row[ci] || '—')}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  // Block-level parsing
  const lines = cleanText.split('\n');
  const elements: React.ReactNode[] = [];
  let idx = 0;

  while (idx < lines.length) {
    const line = lines[idx];
    const trimmed = line.trim();

    // Skip empty lines
    if (!trimmed) { idx++; continue; }

    // H1
    if (trimmed.startsWith('# ')) {
      elements.push(
        <h1 key={idx} className={`text-sm font-extrabold mt-2.5 mb-1.5 ${isUser ? 'text-white' : 'bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-600 dark:from-indigo-400 dark:via-violet-400 dark:to-cyan-300 bg-clip-text text-transparent'}`}>
          {renderInline(trimmed.slice(2))}
        </h1>
      );
      idx++; continue;
    }

    // H2
    if (trimmed.startsWith('## ')) {
      elements.push(
        <h2 key={idx} className={`text-[13px] font-extrabold mt-2.5 mb-1 ${isUser ? 'text-white' : 'bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-600 dark:from-indigo-400 dark:via-violet-400 dark:to-cyan-300 bg-clip-text text-transparent'}`}>
          {renderInline(trimmed.slice(3))}
        </h2>
      );
      idx++; continue;
    }

    // H3
    if (trimmed.startsWith('### ')) {
      elements.push(
        <h3 key={idx} className={`flex items-center gap-1.5 text-xs font-bold mt-2.5 mb-1 pb-1 border-b ${isUser ? 'text-white/95 border-white/20' : 'text-cyan-700 dark:text-cyan-300 border-indigo-100/90 dark:border-slate-800'}`}>
          {!isUser && <span className="w-1.5 h-1.5 rounded-full bg-gradient-to-r from-indigo-500 to-cyan-400 flex-shrink-0" />}
          <span>{renderInline(trimmed.slice(4))}</span>
        </h3>
      );
      idx++; continue;
    }

    // H4
    if (trimmed.startsWith('#### ')) {
      elements.push(
        <h4 key={idx} className={`text-xs font-semibold mt-1.5 mb-0.5 ${isUser ? 'text-white/85' : 'text-emerald-600 dark:text-emerald-400'}`}>
          {renderInline(trimmed.slice(5))}
        </h4>
      );
      idx++; continue;
    }

    // H5
    if (trimmed.startsWith('##### ')) {
      elements.push(
        <h5 key={idx} className={`text-[11px] font-semibold mt-1 mb-0.5 ${isUser ? 'text-white/80' : 'text-slate-700 dark:text-slate-300'}`}>
          {renderInline(trimmed.slice(6))}
        </h5>
      );
      idx++; continue;
    }

    // Code block
    if (trimmed.startsWith('```')) {
      const lang = trimmed.slice(3).trim();
      const codeLines: string[] = [];
      idx++;
      while (idx < lines.length && !lines[idx].trim().startsWith('```')) {
        codeLines.push(lines[idx]);
        idx++;
      }
      idx++; // skip closing ```
      const code = codeLines.join('\n');
      const cid = `cb-${idx}`;
      elements.push(
        <div key={cid} className="relative group bg-slate-950 rounded-lg p-3 my-1.5 border border-slate-800 overflow-x-auto">
          {lang && <span className="absolute top-1.5 left-2.5 text-[9px] font-mono text-slate-500 uppercase tracking-widest">{lang}</span>}
          <button
            onClick={() => copyCode(code, cid)}
            className="absolute top-1.5 right-1.5 p-1 bg-slate-800 hover:bg-slate-700 rounded-md border border-slate-700 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
          >
            {copiedId === cid
              ? <Check className="w-3 h-3 text-emerald-400" />
              : <Copy className="w-3 h-3 text-slate-400" />}
          </button>
          <pre className={`text-[10px] font-mono text-slate-100 whitespace-pre-wrap break-words pr-6 ${lang ? 'mt-3' : ''}`}>
            {code}
          </pre>
        </div>
      );
      continue;
    }

    // Blockquote (group consecutive > lines)
    if (trimmed.startsWith('>')) {
      const quoteLines: string[] = [];
      while (idx < lines.length && lines[idx].trim().startsWith('>')) {
        quoteLines.push(lines[idx].trim().replace(/^>\s?/, ''));
        idx++;
      }
      elements.push(
        <blockquote
          key={`bq-${idx}`}
          className={`border-l-2 pl-3 pr-2 py-1.5 my-1.5 text-[11px] space-y-0.5 rounded-r-lg ${
            isUser
              ? 'border-white/40 text-white/85 bg-white/10'
              : 'border-amber-400 dark:border-amber-500 text-slate-700 dark:text-slate-200 bg-gradient-to-r from-amber-50/80 via-indigo-50/40 to-transparent dark:from-amber-950/30 dark:via-indigo-950/20 dark:to-transparent'
          }`}
        >
          {quoteLines.map((ql, qi) => (
            <div key={qi}>{renderInline(ql)}</div>
          ))}
        </blockquote>
      );
      continue;
    }

    // Horizontal rule
    if (/^---+$/.test(trimmed)) {
      elements.push(<hr key={idx} className="my-2 border-slate-200 dark:border-slate-700" />);
      idx++; continue;
    }

    // Table (detect by leading pipe and at least 2 pipes on line)
    if (trimmed.startsWith('|') && (trimmed.match(/\|/g)?.length || 0) >= 2) {
      const tableLines: string[] = [];
      while (idx < lines.length && lines[idx].trim().startsWith('|')) {
        tableLines.push(lines[idx].trim());
        idx++;
      }
      if (tableLines.length >= 2) {
        elements.push(renderTable(tableLines, `tbl-${idx}`));
        continue;
      }
    }

    // Unordered list (auto-render Tech Stack / Skills values as colorful canvas pills)
    if (/^[-*+] /.test(trimmed)) {
      const listItems: React.ReactNode[] = [];
      const dotColors = ['bg-indigo-500', 'bg-cyan-500', 'bg-emerald-500', 'bg-violet-500'];
      const pillPalettes = [
        'bg-indigo-100/80 text-indigo-700 border-indigo-200/80 dark:bg-indigo-900/50 dark:text-indigo-200 dark:border-indigo-700/60',
        'bg-cyan-100/80 text-cyan-700 border-cyan-200/80 dark:bg-cyan-900/50 dark:text-cyan-200 dark:border-cyan-700/60',
        'bg-emerald-100/80 text-emerald-700 border-emerald-200/80 dark:bg-emerald-900/50 dark:text-emerald-200 dark:border-emerald-700/60',
        'bg-violet-100/80 text-violet-700 border-violet-200/80 dark:bg-violet-900/50 dark:text-violet-200 dark:border-violet-700/60',
      ];
      let liCount = 0;
      while (idx < lines.length && /^[-*+] /.test(lines[idx].trim())) {
        const content = lines[idx].trim().slice(2);
        const techMatch = !isUser ? /^\*{0,2}(Tech Stack|Technologies|Skills|Verified Skills|Tools)\*{0,2}:\s*\*{0,2}(.+)$/i.exec(content) : null;
        if (techMatch && techMatch[2].includes(',')) {
          const label = techMatch[1];
          const tags = techMatch[2].replace(/\*+/g, '').split(',').map((t) => t.trim()).filter(Boolean).slice(0, 12);
          listItems.push(
            <li key={idx} className="flex flex-col gap-1 py-0.5">
              <span className="text-[11px] font-semibold text-violet-700 dark:text-violet-300">{label}:</span>
              <div className="flex flex-wrap gap-1">
                {tags.map((tag, ti) => (
                  <span key={ti} className={`text-[10px] font-medium px-2 py-0.5 rounded-full border ${pillPalettes[ti % pillPalettes.length]}`}>
                    {tag}
                  </span>
                ))}
              </div>
            </li>
          );
        } else {
          listItems.push(
            <li key={idx} className={`flex items-start gap-1.5 ${isUser ? 'text-white/90' : 'text-slate-700 dark:text-slate-300'}`}>
              <span className={`mt-1.5 flex-shrink-0 w-1.5 h-1.5 rounded-full ${isUser ? 'bg-white/60' : dotColors[liCount % dotColors.length]}`} />
              <span>{renderInline(content)}</span>
            </li>
          );
        }
        liCount++;
        idx++;
      }
      elements.push(<ul key={`ul-${idx}`} className="my-1 ml-0.5 space-y-1.5 text-sm leading-relaxed">{listItems}</ul>);
      continue;
    }

    // Ordered list
    if (/^\d+\. /.test(trimmed)) {
      const listItems: React.ReactNode[] = [];
      let num = 1;
      while (idx < lines.length && /^\d+\. /.test(lines[idx].trim())) {
        const content = lines[idx].trim().replace(/^\d+\. /, '');
        listItems.push(
          <li key={idx} className={`flex items-start gap-1.5 ${isUser ? 'text-white/90' : 'text-slate-700 dark:text-slate-300'}`}>
            <span className={`flex-shrink-0 text-[10px] font-bold min-w-[14px] ${isUser ? 'text-white/70' : 'text-indigo-500 dark:text-indigo-400'}`}>{num}.</span>
            <span>{renderInline(content)}</span>
          </li>
        );
        num++;
        idx++;
      }
      elements.push(<ol key={`ol-${idx}`} className="my-1 ml-0.5 space-y-1 text-sm leading-relaxed">{listItems}</ol>);
      continue;
    }

    // Paragraph
    elements.push(
      <p key={idx} className={`mb-1.5 text-sm leading-relaxed ${isUser ? 'text-white/95' : 'text-foreground'}`}>
        {renderInline(trimmed)}
      </p>
    );
    idx++;
  }

  if (isUser) {
    return <div className="space-y-0.5">{elements}</div>;
  }

  // Group headed blocks (H2/H3/H4) into multi-color Canvas Cards for a rich visual workspace feel
  const canvasThemes = [
    {
      box: 'border-indigo-200/80 dark:border-indigo-800/60 bg-gradient-to-br from-indigo-50/60 via-white/70 to-transparent dark:from-indigo-950/35 dark:via-slate-900/40 dark:to-transparent',
      bar: 'bg-gradient-to-b from-indigo-500 to-violet-500',
    },
    {
      box: 'border-cyan-200/80 dark:border-cyan-800/60 bg-gradient-to-br from-cyan-50/60 via-white/70 to-transparent dark:from-cyan-950/35 dark:via-slate-900/40 dark:to-transparent',
      bar: 'bg-gradient-to-b from-cyan-500 to-sky-500',
    },
    {
      box: 'border-emerald-200/80 dark:border-emerald-800/60 bg-gradient-to-br from-emerald-50/60 via-white/70 to-transparent dark:from-emerald-950/35 dark:via-slate-900/40 dark:to-transparent',
      bar: 'bg-gradient-to-b from-emerald-500 to-teal-500',
    },
    {
      box: 'border-violet-200/80 dark:border-violet-800/60 bg-gradient-to-br from-violet-50/60 via-white/70 to-transparent dark:from-violet-950/35 dark:via-slate-900/40 dark:to-transparent',
      bar: 'bg-gradient-to-b from-violet-500 to-fuchsia-500',
    },
  ];

  const groupedBlocks: React.ReactNode[] = [];
  let currentGroup: React.ReactNode[] = [];
  let isHeadedGroup = false;
  let themeIdx = 0;

  const flushGroup = (keySuffix: number) => {
    if (currentGroup.length === 0) return;
    if (!isHeadedGroup) {
      groupedBlocks.push(<div key={`plain-${keySuffix}`} className="space-y-1">{currentGroup}</div>);
    } else {
      const theme = canvasThemes[themeIdx % canvasThemes.length];
      themeIdx += 1;
      groupedBlocks.push(
        <div
          key={`canvas-sec-${keySuffix}`}
          className={`relative overflow-hidden rounded-xl border p-2.5 pl-3.5 shadow-sm space-y-1 ${theme.box}`}
        >
          <div className={`absolute left-0 top-0 bottom-0 w-1 ${theme.bar}`} />
          {currentGroup}
        </div>
      );
    }
    currentGroup = [];
    isHeadedGroup = false;
  };

  elements.forEach((el, eIdx) => {
    const isSectionHeader =
      React.isValidElement(el) &&
      (el.type === 'h2' || el.type === 'h3' || el.type === 'h4');
    if (isSectionHeader) {
      flushGroup(eIdx);
      isHeadedGroup = true;
    }
    currentGroup.push(el);
  });
  flushGroup(elements.length + 1);

  return <div className="space-y-2">{groupedBlocks}</div>;
}

// ═══════════════════════════════════════════════════════════════════
//  SECTION 2 — THINKING DISPLAY
// ═══════════════════════════════════════════════════════════════════

function ThinkingPanel({ steps, streaming, label }: { steps: ThinkingStep[]; streaming: boolean; label: string }) {
  if (!streaming || !steps.some((step) => step.status === 'in_progress')) return null;

  return (
    <div role="status" className="mb-2 inline-flex items-center gap-2 text-xs text-muted-foreground">
      <Loader2 aria-hidden="true" className="size-3.5 animate-spin text-primary" />
      {label}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
//  SECTION 3 — CARDS
// ═══════════════════════════════════════════════════════════════════

function Bubble({
  msg,
  streaming,
  idx,
  language,
  onClickDetails,
  onFollowUp,
  onRetry,
}: {
  msg: ChatMessage;
  streaming: boolean;
  idx: number;
  language: ChatLanguage;
  onClickDetails?: () => void;
  onFollowUp?: (question: string) => void;
  onRetry?: () => void;
}) {
  const [canvasOpen, setCanvasOpen] = useState(false);
  const [canvasTab, setCanvasTab] = useState<'answer' | 'cards' | 'visual' | 'compare'>('answer');
  const [copiedReply, setCopiedReply] = useState(false);
  const replyLanguage = msg.language ?? language;
  const copy = CHAT_COPY[replyLanguage];
  const showcase = PROJECT_SHOWCASE_COPY[replyLanguage];
  const isUser = msg.role === 'user';
  const hasContent = Boolean(msg.content);
  const hasArtifact = !isUser && Boolean(msg.artifact);
  const hasThinking = !isUser && streaming && msg.thinking?.some((step) => step.status === 'in_progress');
  const hasCards = !isUser && msg.cards && msg.cards.length > 0;
  const projects = isUser ? [] : msg.cards?.filter((card) => card.type === 'project') ?? [];
  const canCompare = projects.length >= 2;
  const showComparisonFirst = canCompare && msg.compareProjects;
  const followUps = !isUser && !streaming && onFollowUp ? msg.followUps ?? [] : [];
  const tabs = [
    ...(hasContent ? [{ id: 'answer' as const, label: copy.summary }] : []),
    ...(hasCards ? [{ id: 'cards' as const, label: copy.matches }] : []),
    ...(canCompare ? [{ id: 'compare' as const, label: showcase.compare }] : []),
    ...(hasArtifact ? [{ id: 'visual' as const, label: msg.artifact?.title || copy.workspace }] : []),
  ];

  if (!isUser && !hasContent && !hasArtifact && !hasThinking && !hasCards) return null;

  const handleCopyReply = () => {
    if (!msg.content) return;
    navigator.clipboard.writeText(msg.content).catch(() => {});
    setCopiedReply(true);
    setTimeout(() => setCopiedReply(false), 1800);
  };

  return (
    <motion.div
      data-chat-message={msg.id}
      lang={isUser ? undefined : CHAT_LOCALES[replyLanguage]}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay: Math.min(idx * 0.03, 0.2) }}
      className={`flex w-full shrink-0 ${isUser ? 'justify-end' : 'justify-start'}`}
    >
      <div className={`flex flex-col gap-1 ${isUser ? 'items-end max-w-[88%]' : 'items-start w-full max-w-full min-w-0'}`}>
        <div className={`relative overflow-hidden px-3.5 py-2.5 rounded-2xl border ${
          isUser
            ? 'bg-gradient-to-br from-indigo-600 to-purple-600 border-indigo-600/20 text-white rounded-tr-sm shadow-sm'
            : msg.isError
              ? 'bg-rose-50 dark:bg-rose-950/20 border-rose-200 dark:border-rose-900 rounded-tl-sm w-full shadow-sm'
              : 'bg-card text-card-foreground border-border rounded-tl-sm w-full'
        }`}>
          {/* Thinking panel (assistant only) */}
          {hasThinking && (
            <ThinkingPanel steps={msg.thinking!} streaming={streaming} label={copy.working} />
          )}

          {/* Content */}
          {hasContent && <MarkdownBlock text={msg.content} isUser={isUser} />}

          {!isUser && !msg.isError && (hasContent || hasArtifact || hasCards) && (
            <div className="mt-2 flex flex-wrap items-center justify-end gap-2 border-t border-border pt-2">
              {hasContent && (
                <button
                  type="button"
                  onClick={handleCopyReply}
                  title={copy.copy}
                  className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[9px] font-medium text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-cyan-300 hover:bg-indigo-50/70 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  {copiedReply ? <Check className="w-2.5 h-2.5 text-emerald-500" /> : <Copy className="w-2.5 h-2.5" />}
                  {copiedReply ? copy.copied : copy.copy}
                </button>
              )}
              {(hasArtifact || hasCards || msg.content.length > 1000) && (
                <button
                  type="button"
                  onClick={() => {
                    setCanvasTab(showComparisonFirst ? 'compare' : hasArtifact ? 'visual' : hasCards ? 'cards' : 'answer');
                    setCanvasOpen(true);
                  }}
                  className="inline-flex min-h-8 items-center gap-1.5 rounded-lg bg-primary/10 px-2.5 text-xs font-semibold text-primary hover:bg-primary/15"
                >
                  <Maximize2 className="w-2.5 h-2.5" />
                  {showComparisonFirst ? showcase.compare : copy.openDetails}
                </button>
              )}
              {canCompare && !showComparisonFirst && (
                <button type="button" onClick={() => { setCanvasTab('compare'); setCanvasOpen(true); }}
                  className="min-h-8 rounded-lg border border-border px-2.5 text-xs font-semibold text-primary hover:bg-muted">
                  {showcase.compare}
                </button>
              )}
            </div>
          )}

          {/* Streaming cursor */}
          {!isUser && streaming && !hasContent && !hasArtifact && !hasThinking && (
            <span className="inline-flex items-center gap-1 text-[10px] text-slate-400">
              <Loader2 className="w-3 h-3 animate-spin" /> {copy.working}
            </span>
          )}
        </div>

        {/* Cards (outside bubble) */}
        {hasCards && (
          <section aria-label={copy.matches} className="mt-2 w-full">
            <h3 className="px-1 text-xs font-semibold text-muted-foreground">{copy.matches}</h3>
            <ChatPortfolioCards cards={msg.cards!} language={replyLanguage} compact onContact={onClickDetails} />
          </section>
        )}
        {followUps.length > 0 && (
          <section aria-label={showcase.followUps} className="mt-2 w-full space-y-2">
            <h3 className="px-1 text-xs font-semibold text-muted-foreground">{showcase.followUps}</h3>
            <div className="flex flex-wrap gap-2">
              {followUps.map((question) => (
                <button key={question} type="button" onClick={() => onFollowUp?.(question)}
                  className="min-h-11 rounded-xl border border-border bg-card px-3 py-2 text-left text-xs font-medium text-foreground hover:border-primary hover:text-primary">
                  {question}
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Timestamp */}
        <span className={`text-[9px] select-none ${isUser ? 'text-indigo-300 mr-0.5' : 'text-slate-400 dark:text-slate-600 ml-0.5'}`}>
          {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </span>
      </div>

      {/* Expanded Interactive AI Canvas Modal */}
      {!isUser && typeof document !== 'undefined' && createPortal(
        <AnimatePresence>
          {canvasOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setCanvasOpen(false)}
              className="fixed inset-0 z-[10000] flex items-center justify-center bg-slate-950/65 md:p-6"
            >
              <motion.div
                initial={{ scale: 0.96, opacity: 0, y: 12 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.96, opacity: 0, y: 12 }}
                onClick={(e) => e.stopPropagation()}
                role="dialog"
                aria-modal="true"
                aria-label={copy.workspace}
                lang={CHAT_LOCALES[replyLanguage]}
                onKeyDown={(event) => { if (event.key === 'Escape') setCanvasOpen(false); }}
                className="relative flex h-dvh w-full flex-col overflow-hidden bg-background pt-[env(safe-area-inset-top)] text-foreground shadow-2xl md:h-[min(82dvh,820px)] md:max-w-5xl md:rounded-3xl md:border md:border-border md:pt-0"
              >
                <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3 md:px-6">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-indigo-500 dark:text-cyan-400" />
                    <h2 className="text-base font-semibold md:text-lg">{copy.workspace}</h2>
                  </div>
                  <div className="flex items-center gap-2">
                    {hasContent && <button
                      type="button"
                      onClick={handleCopyReply}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-indigo-50 dark:hover:bg-slate-700 cursor-pointer"
                    >
                      {copiedReply ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                      {copiedReply ? copy.copied : copy.copy}
                    </button>}
                    <button
                      type="button"
                      onClick={() => setCanvasOpen(false)}
                      aria-label={copy.close}
                      autoFocus
                      className="grid size-11 shrink-0 place-items-center rounded-xl hover:bg-muted"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                {tabs.length > 1 && (
                  <div className="flex shrink-0 gap-2 overflow-x-auto border-b border-border px-4 py-2 md:px-6">
                    {tabs.map((tab) => (
                      <button key={tab.id} type="button" aria-pressed={canvasTab === tab.id}
                        onClick={() => setCanvasTab(tab.id)}
                        className={`min-h-11 max-w-60 shrink-0 truncate rounded-xl px-3 text-sm font-medium ${canvasTab === tab.id ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>
                        {tab.label}
                      </button>
                    ))}
                  </div>
                )}
                <div key={canvasTab} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] md:px-6 md:pt-6">
                  {canvasTab === 'answer' && hasContent && (
                    <section className="mx-auto max-w-2xl rounded-2xl border border-border bg-card p-5 md:p-7">
                      <MarkdownBlock text={msg.content} isUser={false} />
                    </section>
                  )}
                  {canvasTab === 'visual' && msg.artifact && (
                    <ArtifactRenderer artifact={msg.artifact} language={replyLanguage} isSidePanel onRetry={onRetry} />
                  )}
                  {canvasTab === 'cards' && hasCards && <ChatPortfolioCards cards={msg.cards!} language={replyLanguage} onContact={() => { setCanvasOpen(false); onClickDetails?.(); }} />}
                  {canvasTab === 'compare' && canCompare && <ChatProjectComparison projects={projects} language={replyLanguage} />}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}

    </motion.div>
  );
}

// ═══════════════════════════════════════════════════════════════════
//  SECTION 5 — MAIN CHATBOT
// ═══════════════════════════════════════════════════════════════════

function parseTriggerBooking(content: string) {
  const regex = /\[TRIGGER_BOOKING:\s*(.*?)\]/i;
  const match = regex.exec(content);
  if (!match) return null;

  const rawAttrs = match[1];
  const attrs: Record<string, string> = {};

  const attrRegex = /(\w+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s]*))/g;
  let attrMatch;
  while ((attrMatch = attrRegex.exec(rawAttrs)) !== null) {
    const key = attrMatch[1];
    const val = attrMatch[2] || attrMatch[3] || attrMatch[4] || '';
    attrs[key] = val;
  }

  return {
    fullMatch: match[0],
    attrs,
  };
}

interface BookingSession {
  step: 'idle' | 'initiate' | 'name' | 'contact' | 'description' | 'datetime' | 'confirm' | 'completed';
  serviceId: string;
  serviceName: string;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  description: string;
  dateTime: string;
}

const EMPTY_BOOKING: BookingSession = {
  step: 'idle',
  serviceId: '',
  serviceName: '',
  clientName: '',
  clientEmail: '',
  clientPhone: '',
  description: '',
  dateTime: '',
};

export interface BookingRequest {
  serviceId: string;
  serviceName: string;
  description?: string;
}

export default function AIChatbot({ bookingRequest }: { bookingRequest: BookingRequest | null }) {
  const [assistantMode, setAssistantMode] = useState<AssistantMode>('assistant');
  const isConsultation = assistantMode === 'secretary';
  const [open, setOpen] = useState(false);
  const portfolioData = usePortfolio();
  const ownerName = portfolioData?.personalInfo?.name || 'Ganesh';
  const [drafts, setDrafts] = useState({ assistant: '', secretary: '' });
  const inputText = drafts[assistantMode];
  const setInputText = useCallback((value: string) => {
    setDrafts((previous) => ({ ...previous, [assistantMode]: value }));
  }, [assistantMode]);
  const assistantChat = useStreamingChat('assistant');
  const consultationChat = useStreamingChat('secretary');
  const { messages, setMessages, isStreaming, sendMessage, ready } = isConsultation ? consultationChat : assistantChat;
  const {
    messages: consultationMessages,
    setMessages: setConsultationMessages,
    isStreaming: consultationStreaming,
  } = consultationChat;
  const [selectedLanguage, setSelectedLanguage] = useState<ChatLanguage>('english');
  const [languageSelected, setLanguageSelected] = useState<boolean>(false);
  const copy = CHAT_COPY[selectedLanguage];
  const bookingCopy = BOOKING_COPY[selectedLanguage];
  const chatWindowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const viewport = window.visualViewport;
    const phone = window.matchMedia('(width < 768px)');
    const previousOverflow = document.body.style.overflow;
    const sync = () => {
      document.body.style.overflow = phone.matches ? 'hidden' : previousOverflow;
      if (!viewport) return;
      chatWindowRef.current?.style.setProperty('--chat-height', `${viewport.height}px`);
      chatWindowRef.current?.style.setProperty('--chat-top', `${viewport.offsetTop}px`);
    };
    sync();
    phone.addEventListener('change', sync);
    viewport?.addEventListener('resize', sync);
    viewport?.addEventListener('scroll', sync);
    return () => {
      phone.removeEventListener('change', sync);
      viewport?.removeEventListener('resize', sync);
      viewport?.removeEventListener('scroll', sync);
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  useEffect(() => {
    const savedLang = localStorage.getItem('ai_secretary_lang');
    const savedSelected = localStorage.getItem('ai_secretary_lang_selected');
    const savedMode = localStorage.getItem('ai_chatbot_mode');
    if (savedLang) {
      setSelectedLanguage(normalizeChatLanguage(savedLang));
    }
    if (savedSelected === 'true') {
      setLanguageSelected(true);
    }
    if (savedMode === 'assistant' || savedMode === 'secretary') {
      setAssistantMode(savedMode);
    }
  }, []);

  const handleModeChange = useCallback((mode: AssistantMode) => {
    setAssistantMode(mode);
    localStorage.setItem('ai_chatbot_mode', mode);
  }, []);

  const handleSelectLanguage = useCallback((lang: ChatLanguage) => {
    setSelectedLanguage(lang);
    setLanguageSelected(true);
    localStorage.setItem('ai_secretary_lang', lang);
    localStorage.setItem('ai_secretary_lang_selected', 'true');

  }, []);
  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const visibleReplyRef = useRef<string | null>(null);

  const [bookingSession, setBookingSession] = useState<BookingSession>(EMPTY_BOOKING);
  const activeBooking = isConsultation && bookingSession.step !== 'idle';

  const bookingSubmissionRef = useRef(false);
  const handleConfirmBooking = useCallback(async () => {
    if (bookingSession.step !== 'confirm' || bookingSubmissionRef.current) return;
    bookingSubmissionRef.current = true;
    const { step, ...appointment } = bookingSession;
    setBookingSession({ ...bookingSession, step: 'completed' });
    setConsultationMessages((previous) => [...previous, {
      id: 'u-' + Date.now(), role: 'user', content: bookingCopy.confirm, timestamp: new Date(),
    }]);
    let content = bookingCopy.submitted;
    try {
      const response = await fetch('/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(appointment),
      });
      if (!response.ok) throw new Error('Appointment request failed');
      setBookingSession(EMPTY_BOOKING);
    } catch {
      content = bookingCopy.failed;
      setBookingSession({ ...bookingSession, step: 'confirm' });
    } finally {
      bookingSubmissionRef.current = false;
      setConsultationMessages((previous) => [...previous, {
        id: 'b-' + Date.now(), role: 'assistant', language: selectedLanguage, content, timestamp: new Date(),
      }]);
    }
  }, [bookingSession, bookingCopy, selectedLanguage, setConsultationMessages]);

  const handleBookingStepInput = useCallback(async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const command = trimmed.toLowerCase();
    if (bookingSubmissionRef.current) return;
    if (bookingSession.step === 'confirm' && (command === 'confirm' || command === bookingCopy.confirm.toLowerCase())) {
      await handleConfirmBooking();
      return;
    }

    if (command === 'cancel' || command === bookingCopy.cancel.toLowerCase() || command === bookingCopy.no.toLowerCase()) {
      setBookingSession(EMPTY_BOOKING);
      setConsultationMessages((prev) => [
        ...prev,
        {
          id: `u-${Date.now()}`,
          role: 'user',
          content: text,
          timestamp: new Date(),
        },
        {
          id: `b-${Date.now() + 1}`,
          role: 'assistant',
          language: selectedLanguage,
          content: bookingCopy.cancelled,
          timestamp: new Date(),
        }
      ]);
      return;
    }

    const userMsgId = `u-${Date.now()}`;
    const userMsg: ChatMessage = {
      id: userMsgId,
      role: 'user',
      content: text,
      timestamp: new Date(),
    };
    setConsultationMessages((prev) => [...prev, userMsg]);

    setBookingSession((curr) => {
      let nextStep = curr.step;
      let clientName = curr.clientName;
      let clientEmail = curr.clientEmail;
      let clientPhone = curr.clientPhone;
      let description = curr.description;
      let dateTime = curr.dateTime;
      let responseText = '';

      if (curr.step === 'initiate') {
        const yesWords = ['yes', 'y', 'ho', 'हो', 'हाँ', 'हां', 'confirm', 'sure', 'ok', 'agree', 'please', 'start', 'book', bookingCopy.yes.toLowerCase()];
        const noWords = ['no', 'n', 'नको', 'नहीं', 'nako', 'cancel', 'stop', 'nay', 'exit', 'sorry'];
        
        if (yesWords.includes(command)) {
          nextStep = 'name';
          responseText = bookingCopy.name;
        } else if (noWords.includes(command)) {
          setTimeout(() => {
            setBookingSession({
              step: 'idle',
              serviceId: '',
              serviceName: '',
              clientName: '',
              clientEmail: '',
              clientPhone: '',
              description: '',
              dateTime: '',
            });
          }, 0);
          responseText = bookingCopy.cancelled;
          nextStep = 'idle';
        } else {
          responseText = bookingCopy.proceed;
        }
      }
      else if (curr.step === 'name') {
        clientName = trimmed;
        nextStep = 'contact';
        responseText = bookingCopy.email;
      } 
      else if (curr.step === 'contact') {
        const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
        const emails = trimmed.match(emailRegex);
        
        const phoneRegex = /(\+?\d{1,4}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4,6}/g;
        const phones = trimmed.match(phoneRegex);

        if (emails && emails.length > 0) {
          clientEmail = emails[0];
          if (phones && phones.length > 0) {
            clientPhone = phones[0];
          } else {
            const numbers = trimmed.replace(/\D/g, '');
            if (numbers.length >= 10) {
              clientPhone = numbers;
            }
          }
          nextStep = description ? 'datetime' : 'description';
          responseText = description ? bookingCopy.time : bookingCopy.topic;
        } else {
          responseText = bookingCopy.invalidEmail;
        }
      } 
      else if (curr.step === 'description') {
        description = trimmed;
        nextStep = 'datetime';
        responseText = bookingCopy.time;
      } 
      else if (curr.step === 'datetime') {
        dateTime = trimmed;
        nextStep = 'confirm';
        const values = [curr.serviceName, clientName, clientEmail, clientPhone, description, dateTime];
        const details = values.flatMap((value, index) =>
          value ? [`- **${bookingCopy.fields[index]}** — ${value}`] : []
        );
        responseText = [bookingCopy.review, '', ...details].join('\n');
      } 
      else if (curr.step === 'confirm') {
        responseText = bookingCopy.review;
      }

      if (responseText) {
        setTimeout(() => {
          setConsultationMessages((prev) => [
            ...prev,
            {
              id: `b-${Date.now()}`,
              role: 'assistant',
              language: selectedLanguage,
              content: responseText,
              timestamp: new Date(),
            },
          ]);
        }, 600);
      }

      return {
        ...curr,
        step: nextStep,
        clientName,
        clientEmail,
        clientPhone,
        description,
        dateTime,
      };
    });
  }, [setConsultationMessages, handleConfirmBooking, selectedLanguage, bookingCopy, bookingSession.step]);

  const startBookingFlow = useCallback((serviceId: string, serviceName: string, description = '') => {
    if (bookingSession.step !== 'idle' || consultationStreaming) return;
    setBookingSession({ ...EMPTY_BOOKING, step: 'name', serviceId, serviceName, description });
    const now = Date.now();
    setConsultationMessages((previous) => [
      ...previous,
      { id: 'u-' + now, role: 'user', content: copy.prompts[3] + (serviceName ? ' ? ' + serviceName : ''), timestamp: new Date(now) },
      { id: 'b-' + now, role: 'assistant', language: selectedLanguage, content: bookingCopy.name, timestamp: new Date(now) },
    ]);
  }, [bookingSession.step, consultationStreaming, setConsultationMessages, copy.prompts, selectedLanguage, bookingCopy.name]);

  const handledBookingRef = useRef<BookingRequest | null>(null);
  useEffect(() => {
    if (!bookingRequest) return;
    setOpen(true);
    handleModeChange('secretary');
  }, [bookingRequest, handleModeChange]);

  useEffect(() => {
    if (!bookingRequest || bookingRequest === handledBookingRef.current || !isConsultation ||
      !ready || !languageSelected || consultationStreaming) return;
    handledBookingRef.current = bookingRequest;
    if (bookingSession.step === 'idle') {
      startBookingFlow(bookingRequest.serviceId, bookingRequest.serviceName, bookingRequest.description);
    }
  }, [bookingRequest, isConsultation, ready, languageSelected, startBookingFlow, bookingSession.step, consultationStreaming]);

  useEffect(() => {
    if (consultationStreaming) return;
    const latest = consultationMessages.at(-1);
    if (!latest || latest.role !== 'assistant') return;
    const parsed = parseTriggerBooking(latest.content);
    if (!parsed) return;

    setConsultationMessages((previous) => previous.map((message) => message.id === latest.id
      ? { ...message, content: message.content.replace(parsed.fullMatch, '').trim() }
      : message));
    const { attrs } = parsed;
    setBookingSession({
      ...EMPTY_BOOKING,
      step: 'confirm',
      serviceId: attrs.serviceId || '',
      serviceName: attrs.serviceName || CHAT_COPY[latest.language ?? selectedLanguage].secretary,
      clientName: attrs.clientName || '',
      clientEmail: attrs.clientEmail || '',
      clientPhone: attrs.clientPhone || '',
      description: attrs.description || '',
      dateTime: attrs.dateTime || '',
    });
  }, [consultationStreaming, consultationMessages, setConsultationMessages, selectedLanguage]);

  // States for AI Secretary welcome introduction overlay
  const [showIntro, setShowIntro] = useState(false);
  const [typedText, setTypedText] = useState('');
  
  const introMessage = `Hello! I am the AI Secretary of ${ownerName}. I can guide you through his projects, services, skills, or certificates, and even assist in scheduling a meeting. Feel free to talk to me!`;

  // Onboarding welcome glass card for first-time visitors
  useEffect(() => {
    if (isConsultation) return;
    const shown = localStorage.getItem('ai_secretary_intro_done');
    if (!shown) {
      const openTimer = setTimeout(() => {
        setShowIntro(true);
      }, 1500); // delay showing by 1.5s on first load
      return () => clearTimeout(openTimer);
    }
  }, [isConsultation]);

  // Text typing animation effect
  useEffect(() => {
    if (!showIntro) return;
    let index = 0;
    setTypedText('');
    const interval = setInterval(() => {
      setTypedText((prev) => {
        const nextChar = introMessage[index];
        index++;
        if (index >= introMessage.length) {
          clearInterval(interval);
        }
        return prev + (nextChar || '');
      });
    }, 30); // 30ms typing speed
    return () => clearInterval(interval);
  }, [showIntro, ownerName]);

  useEffect(() => {
    if (!ready || !languageSelected) return;
    const welcome = isConsultation ? copy.consultationWelcome : copy.welcome;
    if (!messages.length || (messages.length === 1 && messages[0].id === 'welcome-msg' && messages[0].content !== welcome)) {
      setMessages((previous) => previous.length === 0 || (previous.length === 1 && previous[0].id === 'welcome-msg')
        ? [{ id: 'welcome-msg', role: 'assistant', language: selectedLanguage, content: welcome, timestamp: new Date() }]
        : previous);
    }
  }, [messages, ready, languageSelected, selectedLanguage, copy.welcome, copy.consultationWelcome, isConsultation, setMessages]);

  useEffect(() => {
    if (!open) return;
    const latest = messages.at(-1);
    if (!latest || latest.id === 'welcome-msg') return;
    if (isStreaming && !latest.content && !latest.cards?.length && !latest.artifact) {
      bottomRef.current?.scrollIntoView({ block: 'end' });
      return;
    }
    if (!isStreaming && visibleReplyRef.current !== latest.id) {
      visibleReplyRef.current = latest.id;
      chatWindowRef.current?.querySelector(`[data-chat-message="${latest.id}"]`)?.scrollIntoView({ block: 'start' });
    }
  }, [messages, open, isStreaming]);

  const handleSend = useCallback(
    (text: string) => {
      if (!text.trim() || !ready || isStreaming) return;
      setInputText('');

      if (activeBooking) {
        handleBookingStepInput(text);
        return;
      }

      if (isConsultation && text.trim() === copy.prompts[3]) {
        startBookingFlow('', '');
        return;
      }
      sendMessage(text, selectedLanguage);
    },
    [ready, isStreaming, setInputText, activeBooking, handleBookingStepInput, isConsultation, copy.prompts, startBookingFlow, sendMessage, selectedLanguage]
  );

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      handleSend(inputText);
    }
  };

  // Holster variants for secretary welcome glass card to slide & shrink into bottom-right
  const holsterVariants = {
    initial: { opacity: 0, scale: 0.3, y: 150, x: 100, rotate: 5 },
    animate: { opacity: 1, scale: 1, y: 0, x: 0, rotate: 0, transition: { type: 'spring' as const, stiffness: 280, damping: 24 } },
    exit: { 
      opacity: 0, 
      scale: 0.15, 
      y: 220, 
      x: 170, 
      transition: { duration: 0.5, ease: [0.32, 0.94, 0.6, 1] as const } 
    }
  };

  return (
    <>
      {/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
          AI SECRETARY INTRO GLASS OVERLAY
      ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
      <AnimatePresence>
        {showIntro && !open && (
          <motion.div
            variants={holsterVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            className="fixed bottom-[88px] right-3 z-[9999] flex w-[min(380px,calc(100%-1.5rem))] flex-col overflow-hidden rounded-3xl border border-white/20 bg-slate-950/80 p-6 text-white shadow-xl backdrop-blur-2xl md:right-6"
          >
            {/* Soft glowing decorative background blobs */}
            <div className="absolute -top-12 -left-12 w-32 h-32 rounded-full bg-indigo-500/15 blur-3xl pointer-events-none" />
            <div className="absolute -bottom-12 -right-12 w-32 h-32 rounded-full bg-purple-500/15 blur-3xl pointer-events-none" />

            <div className="relative flex flex-col items-center text-center">
              {/* Pulsing bot avatar */}
              <div className="relative w-18 h-18 rounded-full bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border border-white/20 flex items-center justify-center shadow-lg mb-4">
                <div className="absolute inset-0 rounded-full border border-indigo-400/30 animate-ping opacity-60 pointer-events-none" />
                <Bot className="w-9 h-9 text-indigo-400" />
              </div>

              {/* Glowing Badge */}
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-[10px] font-bold uppercase tracking-wider mb-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                AI Secretary
              </div>

              <h3 className="text-base font-extrabold tracking-tight mb-3">
                Welcome to {ownerName}&apos;s Portfolio!
              </h3>

              {/* Frosted Glass Typing Box */}
              <div className="min-h-[84px] text-xs text-slate-200 leading-relaxed font-medium bg-white/5 border border-white/10 rounded-xl p-4 w-full text-left font-mono whitespace-pre-wrap break-words">
                {typedText}
                {typedText.length < introMessage.length && (
                  <span className="inline-block w-1.5 h-3.5 bg-indigo-400 ml-0.5 animate-pulse" />
                )}
              </div>

              {/* Action buttons */}
              <div className="flex gap-3 w-full mt-5">
                <button
                  onClick={() => {
                    setShowIntro(false);
                    localStorage.setItem('ai_secretary_intro_done', 'true');
                  }}
                  className="flex-1 py-2.5 rounded-xl border border-white/10 hover:bg-white/10 active:scale-95 transition-all text-xs font-bold text-slate-300 cursor-pointer shadow-sm bg-white/5"
                >
                  Dismiss
                </button>
                <button
                  onClick={() => {
                    setShowIntro(false);
                    localStorage.setItem('ai_secretary_intro_done', 'true');
                    setOpen(true);
                  }}
                  className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-650 hover:brightness-110 active:scale-95 transition-all text-xs font-bold shadow-lg shadow-indigo-600/35 cursor-pointer text-white border-0"
                >
                  Chat Now ⚡
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className={`fixed bottom-20 right-4 z-[9999] md:bottom-6 md:right-6 ${open ? 'hidden md:block' : ''}`}>
        <AnimatePresence mode="wait">
          {(!showIntro || open) && (
            open ? (
              <motion.button
                key="btn-close"
                initial={{ scale: 0, rotate: -90 }}
                animate={{ scale: 1, rotate: 0 }}
                exit={{ scale: 0, rotate: 90 }}
                transition={{ type: 'spring', stiffness: 320, damping: 22 }}
                onClick={() => setOpen(false)}
                aria-label="Close chat"
                className="w-12 h-12 rounded-full bg-slate-800 dark:bg-slate-700 hover:bg-slate-700 dark:hover:bg-slate-600 border border-white/10 shadow-2xl flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5 text-white" />
              </motion.button>
            ) : (
              <motion.button
                key="btn-open"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0 }}
                transition={{ type: 'spring', stiffness: 320, damping: 22 }}
                onClick={() => setOpen(true)}
                aria-label="Open AI chat"
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.95 }}
                className="relative w-14 h-14 rounded-full shadow-2xl flex items-center justify-center cursor-pointer bg-gradient-to-br from-indigo-600 to-purple-600"
              >
                <MessageCircle className="w-7 h-7 text-white relative z-10" />
                {/* Pulse ring */}
                <motion.div
                  className="absolute inset-0 rounded-full bg-indigo-500/50"
                  initial={{ scale: 1, opacity: 0.7 }}
                  animate={{ scale: 1.7, opacity: 0 }}
                  transition={{ duration: 2, repeat: Infinity, repeatDelay: 0.8 }}
                />
              </motion.button>
            )
          )}
        </AnimatePresence>
      </div>

      {/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
          CHAT WINDOW
      ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
      <AnimatePresence>
        {open && (
          <motion.div
            ref={chatWindowRef}
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            aria-label={copy[assistantMode]}
            lang={CHAT_LOCALES[selectedLanguage]}
            className="fixed inset-x-0 top-[var(--chat-top,0px)] z-[9998] flex h-[var(--chat-height,100dvh)] flex-col overflow-hidden bg-background text-foreground md:inset-x-auto md:top-auto md:right-6 md:bottom-[88px] md:h-[min(640px,calc(100dvh-110px))] md:w-[460px] md:rounded-2xl md:border md:border-border md:shadow-2xl"
          >
            {/* ── Header ── */}
            <div className={`flex shrink-0 flex-col gap-2 border-b border-border px-4 pt-[max(.75rem,env(safe-area-inset-top))] pb-3 md:pt-3 ${
              isConsultation
                ? 'bg-emerald-950 px-4 text-white md:px-6'
                : 'bg-card md:border-0 md:bg-gradient-to-r md:from-indigo-600 md:to-purple-700 md:text-white'
            }`}>
              <div className="flex items-center gap-3">
                <div className="grid size-10 shrink-0 place-items-center rounded-2xl bg-primary/10 text-primary md:size-8 md:bg-white/15 md:text-white">
                  {isConsultation
                    ? <CalendarDays aria-hidden="true" className="size-5 text-emerald-300" />
                    : <Bot aria-hidden="true" className="size-5 md:size-4" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-base font-semibold md:text-sm">
                      {copy[assistantMode]}
                    </span>
                  </div>
                  <span className={`text-xs md:text-white/75 ${isConsultation ? 'text-emerald-100/85' : 'text-muted-foreground'}`}>{ownerName}</span>
                </div>
                {languageSelected && (
                  <button
                    onClick={() => setLanguageSelected(false)}
                    className={`flex min-h-11 items-center gap-1.5 rounded-xl px-3 text-xs font-semibold md:min-h-8 md:bg-white/15 ${isConsultation ? 'bg-white/15' : 'bg-muted'}`}
                    aria-label={copy.language}
                  >
                    <Globe className="w-3 h-3" />
                    <span>{CHAT_LANGUAGES[selectedLanguage]}</span>
                  </button>
                )}
                <button
                  onClick={() => setOpen(false)}
                  className={`grid size-11 shrink-0 place-items-center rounded-xl md:size-8 md:bg-white/15 ${isConsultation ? 'bg-white/15' : 'bg-muted'}`}
                  aria-label={copy.close}
                >
                  <X className="size-5 md:size-4" />
                </button>
              </div>
              <div className={`flex items-center gap-1 rounded-xl p-1 md:bg-black/20 ${isConsultation ? 'bg-black/20' : 'bg-muted'}`}>
                  <button
                    type="button"
                    onClick={() => handleModeChange('assistant')}
                    aria-pressed={assistantMode === 'assistant'}
                    className={`min-h-10 flex-1 rounded-lg px-2 text-xs font-semibold md:min-h-7 ${
                      assistantMode === 'assistant'
                        ? 'bg-white text-indigo-700 shadow-sm'
                        : isConsultation ? 'text-white/75' : 'text-muted-foreground md:text-white/75'
                    }`}
                  >
                    {copy.assistant}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleModeChange('secretary')}
                    aria-pressed={assistantMode === 'secretary'}
                    className={`min-h-10 flex-1 rounded-lg px-2 text-xs font-semibold md:min-h-7 ${
                      assistantMode === 'secretary'
                        ? 'bg-white text-emerald-800 shadow-sm'
                        : 'text-muted-foreground md:text-white/75'
                    }`}
                  >
                    {copy.secretary}
                  </button>
              </div>
            </div>

            {/* ── Messages ── */}
            <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain bg-muted/35 px-4 py-4 md:px-3">
              {!languageSelected ? (
                <div className="flex flex-col items-center justify-center p-6 text-center space-y-5 my-auto">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border border-white/20 flex items-center justify-center shadow-lg">
                    <BrainCircuit className="w-6 h-6 text-indigo-400" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                      {copy.language}
                    </h4>
                    <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1">
                      संभाषणाची भाषा निवडा / बातचीत की भाषा चुनें
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5 w-full">
                    {(Object.keys(CHAT_LANGUAGES) as ChatLanguage[]).map((lang) => (
                      <button
                        key={lang}
                        onClick={() => handleSelectLanguage(lang)}
                        className="min-h-14 rounded-xl border border-border bg-card p-3 text-sm font-semibold text-card-foreground hover:border-primary"
                      >
                        {CHAT_LANGUAGES[lang]}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <>
                  {messages.map((msg, i) => (
                    <Bubble
                      key={`${assistantMode}-${msg.id}`}
                      msg={msg}
                      streaming={isStreaming}
                      idx={i}
                      language={selectedLanguage}
                      onClickDetails={() => setOpen(false)}
                      onFollowUp={i === messages.length - 1 && !activeBooking ? handleSend : undefined}
                      onRetry={() => {
                        const prevUser = [...messages].slice(0, i).reverse().find((m) => m.role === 'user');
                        if (prevUser) sendMessage(prevUser.content, selectedLanguage);
                      }}
                    />
                  ))}

                  {/* Typing indicator while waiting for first chunk */}
                  {isStreaming && (
                    messages[messages.length - 1]?.role !== 'assistant' ||
                    (messages[messages.length - 1]?.role === 'assistant' &&
                      !messages[messages.length - 1]?.content &&
                      (!messages[messages.length - 1]?.thinking || messages[messages.length - 1]?.thinking?.length === 0))
                  ) && (
                    <div className="flex items-center gap-2 pl-9 text-[10px] text-slate-400">
                      <Loader2 className="w-3 h-3 animate-spin text-indigo-500" />
                      <span>{copy.working}</span>
                      {[0, 1, 2].map((i) => (
                        <motion.div
                          key={i}
                          className="w-1 h-1 rounded-full bg-indigo-400"
                          animate={{ opacity: [0.3, 1, 0.3] }}
                          transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.2 }}
                        />
                      ))}
                    </div>
                  )}

                  <div ref={bottomRef} />
                </>
              )}
            </div>

            {/* ── Booking Confirmation Actions ── */}
            <AnimatePresence>
              {activeBooking && bookingSession.step !== 'completed' && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="flex-shrink-0 border-t border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/40 overflow-hidden"
                >
                  <div className="px-3 py-2.5 flex gap-2">
                    {bookingSession.step === 'initiate' ? (
                      <>
                        <button
                          onClick={() => handleBookingStepInput(bookingCopy.yes)}
                          className="flex-1 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 text-white text-xs font-bold hover:brightness-110 active:scale-[0.98] transition-all cursor-pointer border-0"
                        >
                          {bookingCopy.yes}
                        </button>
                        <button
                          onClick={() => handleBookingStepInput(bookingCopy.no)}
                          className="flex-1 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-400 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-900 active:scale-[0.98] transition-all cursor-pointer"
                        >
                          {bookingCopy.no}
                        </button>
                      </>
                    ) : bookingSession.step === 'confirm' ? (
                      <>
                        <button
                          onClick={() => handleConfirmBooking()}
                          className="flex-1 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 text-white text-xs font-bold hover:brightness-110 active:scale-[0.98] transition-all cursor-pointer border-0"
                        >
                          {bookingCopy.confirm}
                        </button>
                        <button
                          onClick={() => handleSend(bookingCopy.cancel)}
                          className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-400 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-900 active:scale-[0.98] transition-all cursor-pointer"
                        >
                          {bookingCopy.cancel}
                        </button>
                      </>
                    ) : (
                      <button
                        onClick={() => handleSend(bookingCopy.cancel)}
                        className="w-full py-2 rounded-xl border border-rose-200 dark:border-rose-900/40 bg-rose-50/50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 text-xs font-bold hover:bg-rose-50 dark:hover:bg-rose-950/30 active:scale-[0.98] transition-all cursor-pointer"
                      >
                        {bookingCopy.cancel}
                      </button>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* ── Quick actions ── */}
            <AnimatePresence>
              {languageSelected && ready && messages.length <= 1 && !isStreaming && !activeBooking && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="flex-shrink-0 border-t border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/40 overflow-hidden"
                >
                  <div className="flex gap-2 overflow-x-auto px-4 py-2 md:flex-wrap md:px-3">
                      {copy.prompts.slice(assistantMode === 'assistant' ? 0 : 3, assistantMode === 'assistant' ? 3 : 6).map((question) => (
                        <button
                          key={question}
                          onClick={() => handleSend(question)}
                          className="min-h-11 shrink-0 rounded-full border border-border bg-card px-3 text-left text-xs font-medium text-card-foreground hover:border-primary md:min-h-8"
                        >
                          {question}
                        </button>
                      ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* ── Input bar ── */}
            {languageSelected && (
              <div className="shrink-0 border-t border-border bg-card px-4 pt-2.5 pb-[max(.75rem,env(safe-area-inset-bottom))] md:px-3">
                <div className="flex items-end gap-2">
                  <textarea
                    ref={textareaRef}
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    onKeyDown={onKey}
                    placeholder={copy.placeholder}
                    aria-label={copy.placeholder}
                    rows={1}
                    disabled={isStreaming || !ready || (isConsultation && bookingSession.step === 'completed')}
                    className="min-h-12 min-w-0 flex-1 resize-none rounded-2xl border border-border bg-muted/60 px-4 py-3 text-base text-foreground placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-primary disabled:opacity-60 md:min-h-10 md:py-2 md:text-sm"
                  />
                  <button
                    onClick={() => handleSend(inputText)}
                    disabled={!inputText.trim() || isStreaming || !ready || (isConsultation && bookingSession.step === 'completed')}
                    className="grid size-12 shrink-0 place-items-center rounded-2xl bg-primary text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-45 md:size-10"
                    aria-label={copy.send}
                  >
                    {isStreaming
                      ? <Loader2 className="w-4 h-4 text-white animate-spin" />
                      : <Send className="w-3.5 h-3.5 text-white" />}
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
