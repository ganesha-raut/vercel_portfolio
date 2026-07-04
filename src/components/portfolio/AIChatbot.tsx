'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MessageCircle, X, Bot, Send, Loader2,
  ChevronDown, ChevronUp, BrainCircuit,
  ExternalLink, Github, Globe, Copy, Check,
} from 'lucide-react';
import Image from 'next/image';
import { useStreamingChat, ChatMessage, ThinkingStep, CardData } from '@/hooks/useStreamingChat';
import { usePortfolio } from '@/components/portfolio/PortfolioDataProvider';

// ═══════════════════════════════════════════════════════════════════
//  SECTION 1 — CUSTOM MARKDOWN RENDERER
//  No react-markdown dependency — 100% reliable custom parser
// ═══════════════════════════════════════════════════════════════════

interface MarkdownProps { text: string; isUser?: boolean }

function MarkdownBlock({ text, isUser = false }: MarkdownProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const copyCode = (code: string, id: string) => {
    navigator.clipboard.writeText(code).catch(() => {});
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const tc = (light: string, dark: string) =>
    isUser ? light : dark;

  // Inline markdown: bold, italic, inline-code, links
  const renderInline = (raw: string, key?: string): React.ReactNode => {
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
        render: (m) => <strong key={`b-${i++}`} className={`font-bold ${isUser ? 'text-white' : 'text-violet-600 dark:text-violet-400'}`}>{m[1]}</strong>,
      },
      {
        re: /\*(.+?)\*/,
        render: (m) => <em key={`i-${i++}`} className="italic opacity-90">{m[1]}</em>,
      },
      {
        re: /`([^`]+)`/,
        render: (m) => (
          <code key={`ic-${i++}`} className={`font-mono text-[10px] px-1.5 py-0.5 rounded ${isUser ? 'bg-white/20 text-white' : 'bg-slate-100 dark:bg-slate-800 text-indigo-600 dark:text-indigo-400'}`}>
            {m[1]}
          </code>
        ),
      },
      {
        re: /\[([^\]]+)\]\(([^)]+)\)/,
        render: (m) => (
          <a key={`a-${i++}`} href={m[2]} target="_blank" rel="noopener noreferrer"
            className={`underline underline-offset-2 font-medium ${isUser ? 'text-indigo-200 hover:text-white' : 'text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300'}`}>
            {m[1]}
          </a>
        ),
      },
      {
        re: /(https?:\/\/[^\s\)]+)/,
        render: (m) => {
          const url = m[1];
          let label = "Click Here 🔗";
          try {
            const parsed = new URL(url);
            if (parsed.hostname.includes('github.com')) label = "GitHub Profile 🔗";
            else if (parsed.hostname.includes('linkedin.com')) label = "LinkedIn Profile 🔗";
            else if (parsed.hostname.includes('twitter.com') || parsed.hostname.includes('x.com')) label = "Twitter / X Profile 🔗";
            else if (parsed.hostname.includes('vercel.app') || parsed.hostname.includes('ganeshraut') || parsed.hostname.includes('ganesharaut')) label = "Portfolio Link 🔗";
            else label = `Visit Website (${parsed.hostname}) 🔗`;
          } catch {
            label = "Click Here 🔗";
          }
          return (
            <a key={`raw-a-${i++}`} href={url} target="_blank" rel="noopener noreferrer"
              className={`underline underline-offset-2 font-bold ${isUser ? 'text-indigo-200 hover:text-white' : 'text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300'}`}>
              {label}
            </a>
          );
        }
      },
      {
        re: /#\b(home|about|projects|skills|services|certificates|contact|lordthongs)\b/,
        render: (m) => {
          const sectionId = m[1];
          const sectionName = sectionId === 'lordthongs' ? 'Admin' : sectionId.charAt(0).toUpperCase() + sectionId.slice(1);
          const label = `Go to ${sectionName} Section 🚀`;
          return (
            <a key={`sec-a-${i++}`} href={`#${sectionId}`}
              className={`underline underline-offset-2 font-bold ${isUser ? 'text-indigo-200 hover:text-white' : 'text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300'}`}>
              {label}
            </a>
          );
        }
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

  // Table renderer
  const renderTable = (lines: string[], startKey: string): React.ReactNode => {
    const rows = lines.map((l) =>
      l.replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim())
    );
    const [head, , ...body] = rows;
    return (
      <div key={startKey} className="overflow-x-auto my-2 rounded-lg border border-slate-200 dark:border-slate-700">
        <table className="w-full text-[10px] border-collapse">
          <thead className="bg-slate-100 dark:bg-slate-800">
            <tr>
              {head.map((h, hi) => (
                <th key={hi} className="px-2.5 py-1.5 text-left font-bold text-slate-800 dark:text-slate-100 border-b border-slate-200 dark:border-slate-700">
                  {renderInline(h)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {body.map((row, ri) => (
              <tr key={ri} className="border-b border-slate-100 dark:border-slate-800 last:border-0 hover:bg-slate-50/50 dark:hover:bg-slate-900/30">
                {row.map((cell, ci) => (
                  <td key={ci} className="px-2.5 py-1.5 text-slate-600 dark:text-slate-300">
                    {renderInline(cell)}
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
  const lines = text.split('\n');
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
        <h1 key={idx} className={`text-sm font-extrabold mt-2.5 mb-1 ${isUser ? 'text-white' : 'text-indigo-600 dark:text-indigo-400'}`}>
          {renderInline(trimmed.slice(2))}
        </h1>
      );
      idx++; continue;
    }

    // H2
    if (trimmed.startsWith('## ')) {
      elements.push(
        <h2 key={idx} className={`text-xs font-extrabold mt-2 mb-1 ${isUser ? 'text-white' : 'text-indigo-600 dark:text-indigo-400'}`}>
          {renderInline(trimmed.slice(3))}
        </h2>
      );
      idx++; continue;
    }

    // H3
    if (trimmed.startsWith('### ')) {
      elements.push(
        <h3 key={idx} className={`text-xs font-bold mt-1.5 mb-0.5 ${isUser ? 'text-white/90' : 'text-cyan-600 dark:text-cyan-400'}`}>
          {renderInline(trimmed.slice(4))}
        </h3>
      );
      idx++; continue;
    }

    // H4
    if (trimmed.startsWith('#### ')) {
      elements.push(
        <h4 key={idx} className={`text-xs font-semibold mt-1 mb-0.5 ${isUser ? 'text-white/80' : 'text-emerald-600 dark:text-emerald-400'}`}>
          {renderInline(trimmed.slice(5))}
        </h4>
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

    // Blockquote
    if (trimmed.startsWith('> ')) {
      elements.push(
        <blockquote key={idx} className={`border-l-2 pl-3 py-0.5 my-1 text-xs italic rounded-r ${isUser ? 'border-white/40 text-white/80 bg-white/5' : 'border-indigo-400 text-slate-600 dark:text-slate-400 bg-indigo-50/30 dark:bg-indigo-950/20'}`}>
          {renderInline(trimmed.slice(2))}
        </blockquote>
      );
      idx++; continue;
    }

    // Horizontal rule
    if (/^---+$/.test(trimmed)) {
      elements.push(<hr key={idx} className="my-2 border-slate-200 dark:border-slate-700" />);
      idx++; continue;
    }

    // Table (detect by pipe chars)
    if (trimmed.startsWith('|') && trimmed.endsWith('|')) {
      const tableLines: string[] = [];
      while (idx < lines.length && lines[idx].trim().startsWith('|')) {
        tableLines.push(lines[idx].trim());
        idx++;
      }
      if (tableLines.length >= 2) {
        elements.push(renderTable(tableLines, `tbl-${idx}`));
      }
      continue;
    }

    // Unordered list
    if (/^[-*+] /.test(trimmed)) {
      const listItems: React.ReactNode[] = [];
      while (idx < lines.length && /^[-*+] /.test(lines[idx].trim())) {
        const content = lines[idx].trim().slice(2);
        listItems.push(
          <li key={idx} className={`flex items-start gap-1.5 ${isUser ? 'text-white/90' : 'text-slate-700 dark:text-slate-300'}`}>
            <span className={`mt-1 flex-shrink-0 w-1 h-1 rounded-full ${isUser ? 'bg-white/60' : 'bg-indigo-400 dark:bg-indigo-500'}`} />
            <span>{renderInline(content)}</span>
          </li>
        );
        idx++;
      }
      elements.push(<ul key={`ul-${idx}`} className="text-xs space-y-0.5 my-1 ml-0.5">{listItems}</ul>);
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
      elements.push(<ol key={`ol-${idx}`} className="text-xs space-y-0.5 my-1 ml-0.5">{listItems}</ol>);
      continue;
    }

    // Paragraph
    elements.push(
      <p key={idx} className={`text-xs leading-relaxed mb-1.5 ${isUser ? 'text-white/95' : 'text-slate-700 dark:text-slate-300'}`}>
        {renderInline(trimmed)}
      </p>
    );
    idx++;
  }

  return <div className="space-y-0.5">{elements}</div>;
}

// ═══════════════════════════════════════════════════════════════════
//  SECTION 2 — THINKING DISPLAY
// ═══════════════════════════════════════════════════════════════════

function ThinkingPanel({ steps, streaming }: { steps: ThinkingStep[]; streaming: boolean }) {
  const [open, setOpen] = useState(false);

  if (!steps || steps.length === 0) return null;

  const doneCount = steps.filter((s) => s.status === 'complete').length;
  const isThinking = streaming && doneCount < steps.length;

  return (
    <div className="mb-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 overflow-hidden text-[10px]">
      {/* Toggle header */}
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center gap-2 px-3 py-2 hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-colors cursor-pointer select-none"
      >
        <BrainCircuit className="w-3.5 h-3.5 text-indigo-500 dark:text-indigo-400 flex-shrink-0" />
        <span className="font-semibold text-slate-700 dark:text-slate-300 flex-1 text-left">
          AI Thinking Process
        </span>
        <span className={`mr-1 font-medium ${isThinking ? 'text-amber-500 animate-pulse' : 'text-emerald-500'}`}>
          {isThinking ? 'thinking…' : `${doneCount}/${steps.length} done`}
        </span>
        {open ? <ChevronUp className="w-3 h-3 text-slate-400" /> : <ChevronDown className="w-3 h-3 text-slate-400" />}
      </button>

      {/* Collapsible content — closed by default */}
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="thinking-body"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22 }}
            style={{ overflow: 'hidden' }}
          >
            <div className="px-3 pb-3 pt-2 space-y-2 border-t border-slate-200 dark:border-slate-800">
              {steps.map((step, i) => (
                <div key={i} className="flex items-start gap-2">
                  <span className="flex-shrink-0 mt-0.5">
                    {step.status === 'complete' && <span className="text-emerald-500 font-bold">✓</span>}
                    {step.status === 'in_progress' && (
                      <motion.span
                        className="inline-block text-indigo-500"
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                      >⚙</motion.span>
                    )}
                    {step.status === 'pending' && <span className="text-slate-400">○</span>}
                  </span>
                  <div className="flex-1 min-w-0">
                    <span className={`font-semibold block ${
                      step.status === 'complete' ? 'text-emerald-600 dark:text-emerald-400'
                      : step.status === 'in_progress' ? 'text-indigo-600 dark:text-indigo-400'
                      : 'text-slate-500 dark:text-slate-600'
                    }`}>
                      {step.title}
                    </span>
                    {step.description && (
                      <span className="text-slate-500 dark:text-slate-400 mt-0.5 block">{step.description}</span>
                    )}
                    {step.thoughts && step.thoughts.length > 0 && (
                      <div className="ml-3 mt-1 pl-2 border-l border-indigo-300/40 dark:border-indigo-700/40 space-y-0.5">
                        {step.thoughts.map((t, ti) => (
                          <p key={ti} className="text-slate-400 dark:text-slate-500 italic">↳ {t}</p>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
//  SECTION 3 — CARDS
// ═══════════════════════════════════════════════════════════════════

function ProjectCard({ c, onClickDetails }: { c: CardData; onClickDetails?: () => void }) {
  return (
    <div className="flex-shrink-0 w-56 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-sm overflow-hidden flex flex-col justify-between h-[230px]">
      <div>
        {c.image ? (
          <div className="relative h-28 w-full bg-slate-100 dark:bg-slate-800">
            <Image src={c.image} alt={c.title} fill className="object-cover" unoptimized />
          </div>
        ) : (
          <div className="h-8 w-full bg-gradient-to-r from-indigo-500/20 to-purple-500/20" />
        )}
        <div className="p-2.5 flex flex-col">
          <p className="text-[11px] font-bold text-slate-900 dark:text-slate-100 line-clamp-1 mb-0.5">{c.title}</p>
          {c.description && (
            <p className="text-[9px] text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed mb-1.5">{c.description}</p>
          )}
          {c.tags && c.tags.length > 0 && (
            <div className="flex flex-wrap gap-1 mb-1">
              {c.tags.slice(0, 3).map((tag, i) => (
                <span key={i} className="text-[8px] font-semibold bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 px-1.5 py-0.5 rounded-md">
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
      <div className="p-2.5 border-t border-slate-150 dark:border-slate-800 flex gap-2.5 items-center mt-auto">
        {c.externalLink && (
          <a href={c.externalLink} target="_blank" rel="noopener noreferrer"
            className="flex items-center gap-0.5 text-[9px] font-bold text-indigo-650 dark:text-indigo-400 hover:underline">
            <Globe className="w-2.5 h-2.5" /> Live
          </a>
        )}
        {c.githubLink && (
          <a href={c.githubLink} target="_blank" rel="noopener noreferrer"
            className="flex items-center gap-0.5 text-[9px] font-bold text-slate-655 dark:text-slate-400 hover:underline">
            <Github className="w-2.5 h-2.5" /> Code
          </a>
        )}
        {c.link && (
          <a
            href={c.link}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-0.5 text-[9px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline ml-auto"
          >
            <ExternalLink className="w-2.5 h-2.5" /> Details
          </a>
        )}
      </div>
    </div>
  );
}

function CertCard({ c }: { c: CardData }) {
  return (
    <div className="flex-shrink-0 w-56 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-sm p-2.5 flex flex-col gap-1">
      <div className="flex items-center justify-between">
        <span className="text-[8px] font-bold uppercase tracking-wider text-purple-600 dark:text-purple-400">Certificate</span>
        {c.date && <span className="text-[8px] text-slate-400">{c.date}</span>}
      </div>
      <p className="text-[11px] font-bold text-slate-900 dark:text-slate-100 line-clamp-2">{c.title}</p>
      {c.issuer && (
        <p className="text-[9px] text-slate-500 dark:text-slate-400">
          By <span className="font-semibold text-slate-700 dark:text-slate-300">{c.issuer}</span>
        </p>
      )}
      <div className="flex items-center gap-2.5 mt-auto pt-1.5 border-t border-slate-100 dark:border-slate-800">
        {c.link && (
          <a href={c.link} target="_blank" rel="noopener noreferrer"
            className="flex items-center gap-0.5 text-[9px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline">
            <ExternalLink className="w-2.5 h-2.5" /> Details
          </a>
        )}
        {c.externalLink && (
          <a href={c.externalLink} target="_blank" rel="noopener noreferrer"
            className="flex items-center gap-0.5 text-[9px] font-bold text-slate-655 dark:text-slate-400 hover:underline ml-auto">
            Verify
          </a>
        )}
      </div>
    </div>
  );
}

function ServiceCard({ c }: { c: CardData }) {
  return (
    <div className="flex-shrink-0 w-56 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-sm p-2.5 flex flex-col gap-1">
      <div className="flex items-center justify-between">
        <span className="text-[8px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">Service</span>
        {c.price && <span className="text-[11px] font-extrabold text-emerald-600 dark:text-emerald-400">{c.price}</span>}
      </div>
      <p className="text-[11px] font-bold text-slate-900 dark:text-slate-100 line-clamp-1">{c.title}</p>
      {c.description && (
        <p className="text-[9px] text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">{c.description}</p>
      )}
      {c.features && c.features.length > 0 && (
        <ul className="text-[9px] space-y-0.5 mt-0.5">
          {c.features.slice(0, 3).map((f, i) => (
            <li key={i} className="flex items-center gap-1 text-slate-500 dark:text-slate-400">
              <span className="text-emerald-500 font-bold flex-shrink-0">✓</span>
              <span className="truncate">{f}</span>
            </li>
          ))}
        </ul>
      )}
      <div className="pt-1.5 border-t border-slate-100 dark:border-slate-800 mt-auto flex items-center justify-between">
        {c.link && c.link.startsWith('/services/') ? (
          <>
            <a href={c.link} target="_blank" rel="noopener noreferrer"
              className="flex items-center gap-0.5 text-[9px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline">
              <ExternalLink className="w-2.5 h-2.5" /> Details
            </a>
            <a href="#contact"
              className="inline-flex items-center text-[9px] font-bold text-white bg-gradient-to-r from-indigo-600 to-purple-600 px-2.5 py-1 rounded-lg hover:brightness-110 transition-all">
              Get In Touch
            </a>
          </>
        ) : (
          <a href={c.link || '#contact'}
            className="inline-flex items-center text-[9px] font-bold text-white bg-gradient-to-r from-indigo-600 to-purple-600 px-2.5 py-1 rounded-lg hover:brightness-110 transition-all">
            Get In Touch
          </a>
        )}
      </div>
    </div>
  );
}

function CardCarousel({ cards, onClickDetails }: { cards: CardData[]; onClickDetails?: () => void }) {
  if (!cards || cards.length === 0) return null;
  return (
    <div className="mt-2 -ml-0.5 w-full max-w-full overflow-hidden min-w-0">
      <p className="text-[9px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-600 mb-1.5 ml-0.5">
        {cards[0]?.type === 'project' ? '📁 Projects' : cards[0]?.type === 'service' ? '💼 Services' : '🏅 Certificates'}
      </p>
      <div className="w-full overflow-x-auto flex gap-2.5 pb-2 snap-x scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-slate-800">
        {cards.map((card) => {
          const k = `${card.type}-${card.id}`;
          if (card.type === 'certificate') return <div key={k} className="snap-start"><CertCard c={card} /></div>;
          if (card.type === 'service') return <div key={k} className="snap-start"><ServiceCard c={card} /></div>;
          return <div key={k} className="snap-start"><ProjectCard c={card} onClickDetails={onClickDetails} /></div>;
        })}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
//  SECTION 4 — MESSAGE BUBBLE
// ═══════════════════════════════════════════════════════════════════

function Bubble({ msg, streaming, idx, onClickDetails }: { msg: ChatMessage; streaming: boolean; idx: number; onClickDetails?: () => void }) {
  const isUser = msg.role === 'user';
  const hasContent = Boolean(msg.content);
  const hasThinking = !isUser && msg.thinking && msg.thinking.length > 0;
  const hasCards = !isUser && msg.cards && msg.cards.length > 0;

  if (!isUser && !hasContent && !hasThinking) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay: Math.min(idx * 0.03, 0.2) }}
      className={`flex gap-2 w-full ${isUser ? 'justify-end' : 'justify-start'}`}
    >
      {/* Bot avatar */}
      {!isUser && (
        <div className="w-7 h-7 rounded-full bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border border-indigo-200 dark:border-indigo-800 flex items-center justify-center flex-shrink-0 mt-0.5">
          <Bot className="w-3.5 h-3.5 text-indigo-500 dark:text-indigo-400" />
        </div>
      )}

      <div className={`flex flex-col gap-1 ${isUser ? 'items-end max-w-[82%]' : 'items-start w-full max-w-[90%] min-w-0'}`}>
        {/* Bubble */}
        <div className={`px-3.5 py-2.5 rounded-2xl border shadow-sm ${
          isUser
            ? 'bg-gradient-to-br from-indigo-600 to-purple-600 border-indigo-600/20 text-white rounded-tr-sm'
            : msg.isError
              ? 'bg-rose-50 dark:bg-rose-950/20 border-rose-200 dark:border-rose-900 rounded-tl-sm w-full'
              : 'bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 rounded-tl-sm w-full'
        }`}>
          {/* Thinking panel (assistant only) */}
          {hasThinking && (
            <ThinkingPanel steps={msg.thinking!} streaming={streaming} />
          )}

          {/* Content */}
          {hasContent && <MarkdownBlock text={msg.content} isUser={isUser} />}

          {/* Streaming cursor */}
          {!isUser && streaming && !hasContent && (
            <span className="inline-flex items-center gap-1 text-[10px] text-slate-400">
              <Loader2 className="w-3 h-3 animate-spin" /> Generating…
            </span>
          )}
        </div>

        {/* Cards (outside bubble) */}
        {hasCards && <CardCarousel cards={msg.cards!} onClickDetails={onClickDetails} />}

        {/* Timestamp */}
        <span className={`text-[9px] select-none ${isUser ? 'text-indigo-300 mr-0.5' : 'text-slate-400 dark:text-slate-600 ml-0.5'}`}>
          {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </span>
      </div>

      {/* User avatar */}
      {isUser && (
        <div className="w-7 h-7 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center flex-shrink-0 mt-0.5">
          <span className="text-[10px] font-bold text-slate-500">U</span>
        </div>
      )}
    </motion.div>
  );
}

// ═══════════════════════════════════════════════════════════════════
//  SECTION 5 — MAIN CHATBOT
// ═══════════════════════════════════════════════════════════════════

const WELCOME: ChatMessage = {
  id: 'welcome-msg',
  role: 'assistant',
  content: '## Hi there! 👋\n\nI\'m the **AI Secretary** for this portfolio. I can help you with:\n\n- 📁 **Projects** — Explore what\'s been built\n- 💼 **Services** — Freelance offerings & pricing\n- 📬 **Contact** — How to get in touch\n\n*Just ask me anything!*',
  timestamp: new Date(),
};

const QUICK = [
  { e: '📁', t: 'Show me your projects', c: 'border-indigo-200 dark:border-indigo-900/60 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300' },
  { e: '💼', t: 'What services do you offer?', c: 'border-emerald-200 dark:border-emerald-900/60 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300' },
  { e: '📬', t: 'How can I contact you?', c: 'border-purple-200 dark:border-purple-900/60 hover:bg-purple-50 dark:hover:bg-purple-950/40 text-purple-700 dark:text-purple-300' },
];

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

export default function AIChatbot() {
  const [open, setOpen] = useState(false);
  const [showQuick, setShowQuick] = useState(true);
  const portfolioData = usePortfolio();
  const ownerName = portfolioData?.personalInfo?.name || 'Ganesh';
  const [inputText, setInputText] = useState('');
  const { messages, setMessages, isStreaming, sendMessage } = useStreamingChat();
  const [selectedLanguage, setSelectedLanguage] = useState<string>('english');
  const [languageSelected, setLanguageSelected] = useState<boolean>(false);

  useEffect(() => {
    const savedLang = localStorage.getItem('ai_secretary_lang');
    const savedSelected = localStorage.getItem('ai_secretary_lang_selected');
    if (savedLang) {
      setSelectedLanguage(savedLang);
    }
    if (savedSelected === 'true') {
      setLanguageSelected(true);
    }
  }, []);

  const handleSelectLanguage = useCallback((lang: string) => {
    setSelectedLanguage(lang);
    setLanguageSelected(true);
    localStorage.setItem('ai_secretary_lang', lang);
    localStorage.setItem('ai_secretary_lang_selected', 'true');

    const greetings: Record<string, string> = {
      english: "Hello! I am Ganesha Raut's personal AI Secretary. How can I help you today?",
      hindi: "नमस्ते! मैं गणेश राउत की व्यक्तिगत एआई सचिव हूँ। आज मैं आपकी क्या मदद कर सकती हूँ?",
      marathi: "नमस्कार! मी गणेश राऊत यांची वैयक्तिक एआय सचिव आहे. आज मी तुम्हाला कशी मदत करू?",
      marathish: "Namaskar! Mi Ganesha cha personal AI Secretary boltoy. Aaj tumhala projects, services ki timeline baddal kay mahiti pahije?"
    };

    setMessages([
      {
        id: `welcome-msg`,
        role: 'assistant',
        content: greetings[lang] || greetings.english,
        timestamp: new Date(),
      }
    ]);
  }, [setMessages]);
  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const [bookingSession, setBookingSession] = useState<BookingSession>({
    step: 'idle',
    serviceId: '',
    serviceName: '',
    clientName: '',
    clientEmail: '',
    clientPhone: '',
    description: '',
    dateTime: '',
  });

  const handleConfirmBooking = useCallback(async () => {
    setBookingSession((curr) => {
      if (curr.step !== 'confirm') return curr;

      (async () => {
        try {
          const res = await fetch('/api/appointments', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              serviceId: curr.serviceId,
              serviceName: curr.serviceName,
              clientName: curr.clientName,
              clientEmail: curr.clientEmail,
              clientPhone: curr.clientPhone,
              description: curr.description,
              dateTime: curr.dateTime,
            }),
          });

          if (!res.ok) {
            const err = await res.json().catch(() => ({}));
            throw new Error(err.error || 'Server error');
          }

          setMessages((prev) => [
            ...prev,
            {
              id: `b-${Date.now()}`,
              role: 'assistant',
              content: `🎉 **Success!** Your appointment request has been submitted successfully.\n\n- Ganesh has been notified and will review your request.\n- A structured booking email was sent to you at **${curr.clientEmail}**.\n- You will receive a response as soon as Ganesh confirms the request!`,
              timestamp: new Date(),
            },
          ]);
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
        } catch (err) {
          console.error(err);
          setMessages((prev) => [
            ...prev,
            {
              id: `b-${Date.now()}`,
              role: 'assistant',
              content: `⚠️ **Failed to submit booking:** ${err instanceof Error ? err.message : 'Unknown error'}. Please click **Confirm Booking** again to retry, or click **Cancel** to exit.`,
              timestamp: new Date(),
            },
          ]);
          setBookingSession((s) => ({ ...s, step: 'confirm' }));
        }
      })();

      return {
        ...curr,
        step: 'completed',
      };
    });

    setMessages((prev) => [
      ...prev,
      {
        id: `u-${Date.now()}`,
        role: 'user',
        content: 'Confirm Booking',
        timestamp: new Date(),
      },
    ]);
  }, [setMessages]);

  const handleBookingStepInput = useCallback(async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    if (trimmed.toLowerCase() === 'cancel') {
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
      setMessages((prev) => [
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
          content: 'Booking request cancelled. What else can I help you with?',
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
    setMessages((prev) => [...prev, userMsg]);

    setBookingSession((curr) => {
      let nextStep = curr.step;
      let clientName = curr.clientName;
      let clientEmail = curr.clientEmail;
      let clientPhone = curr.clientPhone;
      let description = curr.description;
      let dateTime = curr.dateTime;
      let responseText = '';

      if (curr.step === 'initiate') {
        const yesWords = ['yes', 'y', 'ho', 'confirm', 'sure', 'ok', 'agree', 'please', 'start', 'book'];
        const noWords = ['no', 'n', 'cancel', 'stop', 'nay', 'exit','sorry'];
        const lowerInput = trimmed.toLowerCase();
        
        if (yesWords.some(w => lowerInput.includes(w))) {
          nextStep = 'name';
          responseText = `Awesome! Let's get started. First, **what is your name?**`;
        } else if (noWords.some(w => lowerInput.includes(w))) {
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
          responseText = 'Booking request cancelled. What else can I help you with?';
          nextStep = 'idle';
        } else {
          responseText = `Please let me know if you would like to proceed with booking an appointment for **${curr.serviceName}**.\n\nType **"yes"** to schedule or **"no"** to cancel.`;
        }
      }
      else if (curr.step === 'name') {
        clientName = trimmed;
        nextStep = 'contact';
        responseText = `Thanks **${clientName}**! Can I get your **email address** (and optionally phone number) to contact you?`;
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
          nextStep = 'description';
          responseText = `Got it. Please describe your project requirements or the **problem / details** you want to discuss.`;
        } else {
          responseText = `⚠️ Please include a valid email address (e.g. name@example.com) so Ganesh can get in touch with you.`;
        }
      } 
      else if (curr.step === 'description') {
        description = trimmed;
        nextStep = 'datetime';
        responseText = `Perfect. When is your **preferred date and time** for our consultation? (e.g., Tomorrow at 3 PM, or next Monday at 10 AM)`;
      } 
      else if (curr.step === 'datetime') {
        dateTime = trimmed;
        nextStep = 'confirm';
        responseText = `Please review your booking details:

- 💼 **Service:** ${curr.serviceName}
- 👤 **Name:** ${clientName}
- ✉️ **Email:** ${clientEmail}
${clientPhone ? `- 📞 **Phone:** ${clientPhone}\n` : ''}- 📝 **Details:** ${description}
- 📅 **Preferred Date/Time:** ${dateTime}

Type **"confirm"** or click **Confirm Booking** below to submit!`;
      } 
      else if (curr.step === 'confirm') {
        if (trimmed.toLowerCase() === 'confirm') {
          handleConfirmBooking();
          return curr;
        } else {
          responseText = `I didn't quite catch that. Please type **"confirm"** to submit the appointment, or click the **Confirm Booking** button below. Type **"cancel"** to exit.`;
        }
      }

      if (responseText) {
        setTimeout(() => {
          setMessages((prev) => [
            ...prev,
            {
              id: `b-${Date.now()}`,
              role: 'assistant',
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
  }, [setMessages, handleConfirmBooking]);

  const startBookingFlow = useCallback((serviceId: string, serviceName: string) => {
    const initialSession: BookingSession = {
      step: 'idle',
      serviceId,
      serviceName,
      clientName: '',
      clientEmail: '',
      clientPhone: '',
      description: '',
      dateTime: '',
    };
    setBookingSession(initialSession);
    setShowQuick(false);
    
    if (serviceId) {
      sendMessage(`I would like to book a consultation for "${serviceName}" (Service ID: ${serviceId})`, selectedLanguage);
    } else {
      sendMessage(`I would like to book a general consultation`, selectedLanguage);
    }
  }, [sendMessage, selectedLanguage]);

  useEffect(() => {
    const handleTriggerBooking = (e: Event) => {
      const customEvent = e as CustomEvent<{ serviceId: string; serviceName: string }>;
      const { serviceId, serviceName } = customEvent.detail;
      setOpen(true);
      startBookingFlow(serviceId, serviceName);
    };

    window.addEventListener('trigger-booking', handleTriggerBooking);
    return () => {
      window.removeEventListener('trigger-booking', handleTriggerBooking);
    };
  }, [startBookingFlow]);

  useEffect(() => {
    if (isStreaming) return;

    const lastMsg = messages[messages.length - 1];
    if (lastMsg && lastMsg.role === 'assistant' && lastMsg.content.includes('[TRIGGER_BOOKING:')) {
      const parsed = parseTriggerBooking(lastMsg.content);
      if (parsed) {
        const cleanContent = lastMsg.content.replace(parsed.fullMatch, '').trim();
        setMessages((prev) =>
          prev.map((m) => (m.id === lastMsg.id ? { ...m, content: cleanContent } : m))
        );

        const { attrs } = parsed;
        const serviceId = attrs.serviceId || '';
        const serviceName = attrs.serviceName || 'General Consultation';
        const clientName = attrs.clientName || '';
        const clientEmail = attrs.clientEmail || '';
        const clientPhone = attrs.clientPhone || '';
        const description = attrs.description || '';
        const dateTime = attrs.dateTime || '';

        setBookingSession({
          step: 'confirm',
          serviceId,
          serviceName,
          clientName,
          clientEmail,
          clientPhone,
          description,
          dateTime,
        });
        setShowQuick(false);
        setOpen(true);
      }
    }
  }, [isStreaming, messages, setMessages]);

  // States for AI Secretary welcome introduction overlay
  const [showIntro, setShowIntro] = useState(false);
  const [typedText, setTypedText] = useState('');
  
  const introMessage = `Hello! I am the AI Secretary of ${ownerName}. I can guide you through his projects, services, skills, or certificates, and even assist in scheduling a meeting. Feel free to talk to me!`;

  // Onboarding welcome glass card for first-time visitors
  useEffect(() => {
    const shown = localStorage.getItem('ai_secretary_intro_done');
    if (!shown) {
      const openTimer = setTimeout(() => {
        setShowIntro(true);
      }, 1500); // delay showing by 1.5s on first load
      return () => clearTimeout(openTimer);
    }
  }, []);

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

  // init welcome
  useEffect(() => {
    if (messages.length === 0 && languageSelected) {
      const greetings: Record<string, string> = {
        english: "Hello! I am Ganesha Raut's personal AI Secretary. How can I help you today?",
        hindi: "नमस्ते! मैं गणेश राउत की व्यक्तिगत एआई सचिव हूँ। आज मैं आपकी क्या मदद कर सकती हूँ?",
        marathi: "नमस्कार! मी गणेश राऊत यांची वैयक्तिक एआय सचिव आहे. आज मी तुम्हाला कशी मदत करू?",
        marathish: "Namaskar! Mi Ganesha cha personal AI Secretary boltoy. Aaj tumhala projects, services ki timeline baddal kay mahiti pahije?"
      };
      setMessages([
        {
          id: 'welcome-msg',
          role: 'assistant',
          content: greetings[selectedLanguage] || greetings.english,
          timestamp: new Date(),
        }
      ]);
    }
  }, [messages.length, languageSelected, selectedLanguage, setMessages]);

  // auto scroll
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = useCallback(
    (text: string) => {
      if (!text.trim()) return;
      setInputText('');
      
      if (bookingSession.step !== 'idle') {
        handleBookingStepInput(text);
        return;
      }
      
      if (isStreaming) return;
      setShowQuick(false);
      sendMessage(text, selectedLanguage);
    },
    [isStreaming, sendMessage, bookingSession.step, handleBookingStepInput, selectedLanguage]
  );

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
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
        {showIntro && (
          <motion.div
            variants={holsterVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            className="fixed bottom-[88px] right-6 z-[9999] flex flex-col rounded-3xl overflow-hidden border border-white/20 bg-slate-950/40 backdrop-blur-2xl w-[350px] sm:w-[380px] p-6 shadow-[0_0_50px_rgba(99,102,241,0.25)] text-white select-none pointer-events-auto"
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

      {/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
          FLOATING BUTTON — fixed bottom-right, always visible
      ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
      <div className="fixed bottom-6 right-6 z-[9999]">
        <AnimatePresence mode="wait">
          {!showIntro && (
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
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            className="fixed bottom-[88px] right-6 z-[9998] flex flex-col rounded-2xl overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 w-[360px] sm:w-[400px]"
            style={{ height: 'min(580px, calc(100dvh - 110px))' }}
          >
            {/* ── Header ── */}
            <div className="flex-shrink-0 px-4 py-3 bg-gradient-to-r from-indigo-600 to-purple-700 flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-white/15 flex items-center justify-center flex-shrink-0">
                <Bot className="w-4 h-4 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-sm font-bold text-white tracking-wide">AI Secretary</span>
                </div>
                <span className="text-[10px] text-white/65 font-medium">Representative for {ownerName}</span>
              </div>
              {languageSelected && (
                <button
                  onClick={() => setLanguageSelected(false)}
                  className="px-2 py-0.5 rounded-lg bg-white/10 hover:bg-white/20 text-[10px] font-semibold text-white/85 transition-colors flex items-center gap-1 cursor-pointer border-0"
                  title="Change language"
                >
                  <Globe className="w-3 h-3" />
                  <span className="capitalize">{selectedLanguage}</span>
                </button>
              )}
              <button
                onClick={() => setOpen(false)}
                className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white/80 hover:text-white transition-colors cursor-pointer"
                aria-label="Minimize"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* ── Messages ── */}
            <div className="flex-1 overflow-y-auto px-3 py-4 space-y-4 bg-slate-50/40 dark:bg-slate-950/40 min-h-0 flex flex-col justify-start">
              {!languageSelected ? (
                <div className="flex flex-col items-center justify-center p-6 text-center space-y-5 my-auto">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border border-white/20 flex items-center justify-center shadow-lg">
                    <BrainCircuit className="w-6 h-6 text-indigo-400" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                      Choose Chat Language
                    </h4>
                    <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1">
                      संभाषणाची भाषा निवडा / बातचीत की भाषा चुनें
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5 w-full">
                    {[
                      { id: 'english', label: 'English', sub: 'Default' },
                      { id: 'hindi', label: 'हिंदी', sub: 'Hindi' },
                      { id: 'marathi', label: 'मराठी', sub: 'Marathi' },
                      { id: 'marathish', label: 'मराठी + English', sub: 'Marathi mix in Latin' }
                    ].map((lang) => (
                      <button
                        key={lang.id}
                        onClick={() => handleSelectLanguage(lang.id)}
                        className="flex flex-col items-center justify-center p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-indigo-500 dark:hover:border-indigo-500 hover:bg-slate-50 dark:hover:bg-slate-800 active:scale-[0.98] transition-all cursor-pointer text-slate-800 dark:text-slate-100"
                      >
                        <span className="text-xs font-bold">{lang.label}</span>
                        <span className="text-[9px] text-slate-400 dark:text-slate-500">{lang.sub}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <>
                  {messages.map((msg, i) => (
                    <Bubble key={msg.id} msg={msg} streaming={isStreaming} idx={i} onClickDetails={() => setOpen(false)} />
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
                      <span>AI is thinking</span>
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
              {bookingSession.step !== 'idle' && (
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
                          onClick={() => handleBookingStepInput('yes')}
                          className="flex-1 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 text-white text-xs font-bold hover:brightness-110 active:scale-[0.98] transition-all cursor-pointer border-0"
                        >
                          Yes, Let's Book! ✅
                        </button>
                        <button
                          onClick={() => handleBookingStepInput('no')}
                          className="flex-1 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-400 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-900 active:scale-[0.98] transition-all cursor-pointer"
                        >
                          No, Cancel ❌
                        </button>
                      </>
                    ) : bookingSession.step === 'confirm' ? (
                      <>
                        <button
                          onClick={() => handleConfirmBooking()}
                          className="flex-1 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 text-white text-xs font-bold hover:brightness-110 active:scale-[0.98] transition-all cursor-pointer border-0"
                        >
                          Confirm Booking ✅
                        </button>
                        <button
                          onClick={() => handleSend('cancel')}
                          className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-400 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-900 active:scale-[0.98] transition-all cursor-pointer"
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <button
                        onClick={() => handleSend('cancel')}
                        className="w-full py-2 rounded-xl border border-rose-200 dark:border-rose-900/40 bg-rose-50/50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 text-xs font-bold hover:bg-rose-50 dark:hover:bg-rose-950/30 active:scale-[0.98] transition-all cursor-pointer"
                      >
                        Cancel Booking Request
                      </button>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* ── Quick actions ── */}
            <AnimatePresence>
              {showQuick && messages.length <= 1 && !isStreaming && bookingSession.step === 'idle' && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="flex-shrink-0 border-t border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/40 overflow-hidden"
                >
                  <div className="px-3 py-2">
                    <p className="text-[9px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-600 mb-1.5">
                      Suggested
                    </p>
                    <div className="flex flex-col gap-1.5">
                      {QUICK.map((q) => (
                        <button
                          key={q.t}
                          onClick={() => handleSend(q.t)}
                          className={`flex items-center gap-2 text-xs font-medium text-left px-3 py-2 rounded-xl bg-white dark:bg-slate-950 border transition-all active:scale-[0.98] cursor-pointer ${q.c}`}
                        >
                          <span>{q.e}</span>
                          <span>{q.t}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* ── Input bar ── */}
            {languageSelected && (
              <div className="flex-shrink-0 border-t border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-950/90 px-3 py-2.5 backdrop-blur-sm">
                <div className="flex items-end gap-2">
                  <textarea
                    ref={textareaRef}
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    onKeyDown={onKey}
                    placeholder="Ask anything…"
                    rows={1}
                    disabled={isStreaming}
                    className="flex-1 resize-none rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-xs text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 disabled:opacity-50 transition-all"
                    style={{ maxHeight: 80 }}
                  />
                  <button
                    onClick={() => handleSend(inputText)}
                    disabled={!inputText.trim() || isStreaming}
                    className="flex-shrink-0 w-9 h-9 rounded-xl flex items-center justify-center bg-gradient-to-br from-indigo-600 to-purple-600 hover:brightness-110 active:scale-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-sm cursor-pointer"
                    aria-label="Send"
                  >
                    {isStreaming
                      ? <Loader2 className="w-4 h-4 text-white animate-spin" />
                      : <Send className="w-3.5 h-3.5 text-white" />}
                  </button>
                </div>
                <p className="text-center text-[9px] text-slate-400 dark:text-slate-600 mt-1 select-none">
                  🔒 Powered by {ownerName}
                </p>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
