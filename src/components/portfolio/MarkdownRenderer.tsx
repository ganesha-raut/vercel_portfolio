'use client';

import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Copy, Check } from 'lucide-react';
import { useState } from 'react';

interface MarkdownRendererProps {
  content: string;
  className?: string;
}

export default function MarkdownRenderer({
  content,
  className = '',
}: MarkdownRendererProps) {
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const handleCopyCode = (code: string, id: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(id);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  return (
    <div
      className={`prose prose-sm max-w-none dark:prose-invert prose-p:m-0 prose-p:mb-2 text-slate-850 dark:text-slate-200 ${className}`}
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          // Headings
          h1: ({ node, ...props }) => (
            <h1 className="text-xl font-extrabold mt-3.5 mb-1.5 text-slate-900 dark:text-slate-50" {...props} />
          ),
          h2: ({ node, ...props }) => (
            <h2 className="text-lg font-bold mt-3 mb-1.5 text-slate-850 dark:text-slate-100" {...props} />
          ),
          h3: ({ node, ...props }) => (
            <h3 className="text-sm font-bold mt-2 mb-1 text-slate-800 dark:text-slate-200" {...props} />
          ),

          // Paragraph
          p: ({ node, ...props }) => (
            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed mb-2" {...props} />
          ),

          // Lists
          ul: ({ node, ...props }) => (
            <ul
              className="list-disc list-inside text-slate-700 dark:text-slate-300 text-xs sm:text-sm mb-2 space-y-0.5 ml-1"
              {...props}
            />
          ),
          ol: ({ node, ...props }) => (
            <ol
              className="list-decimal list-inside text-slate-700 dark:text-slate-300 text-xs sm:text-sm mb-2 space-y-0.5 ml-1"
              {...props}
            />
          ),
          li: ({ node, ...props }) => (
            <li className="text-slate-700 dark:text-slate-300 ml-1.5" {...props} />
          ),

          // Bold & Italics
          strong: ({ node, ...props }) => (
            <strong className="font-extrabold text-slate-900 dark:text-slate-50" {...props} />
          ),
          em: ({ node, ...props }) => (
            <em className="italic text-slate-800 dark:text-slate-200" {...props} />
          ),

          // Anchor links
          a: ({ node, ...props }) => (
            <a
              className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 hover:underline font-semibold transition-colors break-all"
              target="_blank"
              rel="noopener noreferrer"
              {...props}
            />
          ),

          // Code blocks
          code: ({ node, inline, ...props }: any) => {
            if (!inline) {
              const codeString = props.children?.[0] || '';
              const codeId = `code-${Math.random().toString(36).substr(2, 9)}`;
              return (
                <div className="relative bg-slate-950 text-slate-100 rounded-xl p-3 mb-2.5 overflow-x-auto border border-slate-800 shadow-inner group">
                  <button
                    onClick={() => handleCopyCode(codeString, codeId)}
                    className="absolute top-1.5 right-1.5 p-1.5 bg-slate-900 hover:bg-slate-800 rounded-lg border border-slate-800/80 transition-all opacity-0 group-hover:opacity-100 cursor-pointer"
                    title="Copy code"
                  >
                    {copiedCode === codeId ? (
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5 text-slate-400" />
                    )}
                  </button>
                  <pre className="text-xs font-mono whitespace-pre-wrap break-words pr-6">
                    <code {...props} className="bg-transparent p-0 block text-[11px]" />
                  </pre>
                </div>
              );
            }

            return (
              <code
                className="bg-slate-100 dark:bg-slate-900 text-indigo-650 dark:text-indigo-400 px-1.5 py-0.5 rounded-md text-xs font-semibold font-mono"
                {...props}
              />
            );
          },

          // Blockquotes
          blockquote: ({ node, ...props }) => (
            <blockquote
              className="border-l-3 border-indigo-500 pl-3.5 italic text-slate-500 dark:text-slate-450 mb-2.5 bg-indigo-50/30 dark:bg-indigo-950/10 py-1 rounded-r-md"
              {...props}
            />
          ),

          // Tables
          table: ({ node, ...props }) => (
            <div className="overflow-x-auto mb-3.5 rounded-xl border border-slate-200 dark:border-slate-800/80">
              <table
                className="border-collapse w-full text-xs"
                {...props}
              />
            </div>
          ),
          thead: ({ node, ...props }) => (
            <thead className="bg-slate-50 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-850" {...props} />
          ),
          tbody: ({ node, ...props }) => <tbody {...props} />,
          tr: ({ node, ...props }) => (
            <tr className="border-b border-slate-150 dark:border-slate-850/60 last:border-0 hover:bg-slate-50/30 dark:hover:bg-slate-900/20" {...props} />
          ),
          td: ({ node, ...props }) => (
            <td className="px-3 py-2 text-slate-650 dark:text-slate-350" {...props} />
          ),
          th: ({ node, ...props }) => (
            <th
              className="px-3 py-2 text-left font-bold text-slate-850 dark:text-slate-100"
              {...props}
            />
          ),

          // Horizontal rule
          hr: ({ node, ...props }) => (
            <hr className="my-3.5 border-slate-200 dark:border-slate-800" {...props} />
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
