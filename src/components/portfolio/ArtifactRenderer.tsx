'use client';

import React, { useEffect, useId, useMemo, useState } from 'react';
import {
  Code2,
  Copy,
  Check,
  Download,
  Eye,
  Maximize2,
  PanelRightOpen,
  RefreshCw,
  AlertTriangle,
  Sparkles,
} from 'lucide-react';
import type { ArtifactData } from '@/lib/artifact-schema';
import { CHAT_COPY, CHAT_LOCALES, VISUAL_COPY, type ChatLanguage } from '@/lib/chat-language';

interface ArtifactRendererProps {
  artifact: ArtifactData;
  language?: ChatLanguage;
  isSidePanel?: boolean;
  onOpenSidePanel?: (artifact: ArtifactData) => void;
  onRetry?: () => void;
}

function resolveArtifactImageOrigins(html: string, origin: string): string {
  if (!origin) return html;
  return html.replace(/(<img\b[^>]*\bsrc\s*=\s*["'])(\/[^"']+)(["'])/gi, `$1${origin}$2$3`);
}

export default function ArtifactRenderer({
  artifact,
  language = 'english',
  isSidePanel = false,
  onOpenSidePanel,
  onRetry,
}: ArtifactRendererProps) {
  const frameId = useId();
  const labels = VISUAL_COPY[language];
  const copy = CHAT_COPY[language];
  const [viewMode, setViewMode] = useState<'preview' | 'code'>('preview');
  const [codeTab, setCodeTab] = useState<'html' | 'css' | 'js'>('html');
  const [height, setHeight] = useState(isSidePanel ? 520 : 300);
  const [copied, setCopied] = useState(false);
  const [runtimeError, setRuntimeError] = useState<string | null>(null);
  const [isDark, setIsDark] = useState(true);
  const [origin, setOrigin] = useState('');

  useEffect(() => {
    setIsDark(document.documentElement.classList.contains('dark'));
    setOrigin(window.location.origin);
  }, []);

  useEffect(() => {
    setRuntimeError(null);
  }, [artifact.id, artifact.version]);

  useEffect(() => {
    const onMessage = (ev: MessageEvent) => {
      if (!ev.data || typeof ev.data !== 'object') return;
      const data = ev.data as Record<string, unknown>;
      if (data.id !== frameId) return;

      if (data.type === 'artifact-resize') {
        const nextH = Number(data.height);
        if (Number.isFinite(nextH) && nextH >= 60) {
          const maxH = isSidePanel ? 1200 : 720;
          setHeight(Math.min(Math.max(nextH + 14, 140), maxH));
        }
      } else if (data.type === 'artifact-nav' && typeof data.href === 'string') {
        const href = data.href.trim();
        if (href.startsWith('/') && !href.startsWith('//')) {
          window.location.assign(href);
        } else if (/^https?:\/\//i.test(href)) {
          window.open(href, '_blank', 'noopener,noreferrer');
        }
      } else if (data.type === 'artifact-error' && typeof data.message === 'string') {
        setRuntimeError(data.message.slice(0, 160));
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [frameId, isSidePanel]);

  const resolvedHtml = useMemo(
    () => resolveArtifactImageOrigins(artifact.html, origin),
    [artifact.html, origin]
  );

  const resolvedData = useMemo(() => {
    if (!Array.isArray(artifact.data)) return [];
    return artifact.data.map((item) => {
      const rawImg = item.imageUrl || item.image || null;
      const resolvedImg = rawImg && rawImg.startsWith('/') && origin ? `${origin}${rawImg}` : rawImg;
      return {
        ...item,
        description: item.description || '',
        techStack: Array.isArray(item.techStack) ? item.techStack : [],
        features: Array.isArray(item.features) ? item.features : [],
        imageUrl: resolvedImg,
        image: resolvedImg || undefined,
        detailsUrl: item.detailsUrl || item.url || null,
        url: item.detailsUrl || item.url || undefined,
      };
    });
  }, [artifact.data, origin]);

  const srcDoc = useMemo(() => {
    const safeJs = (artifact.javascript || '').replace(/<\/script>/gi, '<\\/script>');
    const safeCss = (artifact.css || '').replace(/<\/style>/gi, '');
    const safeDataJson = JSON.stringify(resolvedData).replace(/</g, '\\u003c');

    return `<!doctype html>
<html lang="${CHAT_LOCALES[language]}" class="${isDark ? 'dark' : ''}">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src https: http: data:; font-src 'none'; connect-src 'none'; frame-src 'none'; form-action 'none'; base-uri 'none';" />
<style>
  :root {
    --bg: ${isDark ? '#0b1120' : '#f8fafc'};
    --surface: ${isDark ? '#111827' : '#ffffff'};
    --surface-2: ${isDark ? '#1e293b' : '#f1f5f9'};
    --text: ${isDark ? '#f1f5f9' : '#0f172a'};
    --muted: ${isDark ? '#94a3b8' : '#475569'};
    --border: ${isDark ? 'rgba(148,163,184,0.22)' : 'rgba(15,23,42,0.12)'};
    --accent: ${isDark ? '#818cf8' : '#4f46e5'};
    --accent-2: ${isDark ? '#22d3ee' : '#0891b2'};
  }
  *, *::before, *::after { box-sizing: border-box; }
  html, body {
    margin: 0;
    padding: 0;
    width: 100%;
    max-width: 100%;
    overflow-x: hidden;
    font-family: Inter, ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, sans-serif;
    background: var(--bg);
    color: var(--text);
    font-size: 13px;
    line-height: 1.5;
  }
  img { max-width: 100%; height: auto; }
  a { color: var(--accent-2); text-decoration: none; }
  a:hover { text-decoration: underline; }
</style>
<style>${safeCss}</style>
</head>
<body>
<div id="artifact-root" style="width:100%;max-width:100%;padding:10px;overflow-x:hidden;">${resolvedHtml}</div>
<script>
window.__PORTFOLIO_DATA__ = ${safeDataJson};
(function(){
  var id = ${JSON.stringify(frameId)};
  function reportHeight(){
    try {
      var root = document.getElementById('artifact-root');
      var h = Math.max(root ? root.scrollHeight : 0, document.body.scrollHeight);
      window.parent.postMessage({ type: 'artifact-resize', id: id, height: h }, '*');
    } catch (_) {}
  }
  window.onerror = function(msg){
    window.parent.postMessage({ type: 'artifact-error', id: id, message: String(msg || 'Script error') }, '*');
  };
  document.addEventListener('click', function(ev){
    var a = ev.target && ev.target.closest ? ev.target.closest('a') : null;
    if (!a) return;
    var href = a.getAttribute('href') || '';
    if (!href || href === '#') { ev.preventDefault(); return; }
    if (href.startsWith('/') || /^https?:\\/\\//i.test(href)) {
      ev.preventDefault();
      window.parent.postMessage({ type: 'artifact-nav', id: id, href: href }, '*');
    }
  });
  if (typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(reportHeight).observe(document.body);
  }
  window.addEventListener('load', reportHeight);
  setTimeout(reportHeight, 50);
  setTimeout(reportHeight, 250);
  try {
    // Ensure DOMContentLoaded / load listeners added by artifact JS run reliably inside srcDoc
    var origDocAdd = document.addEventListener.bind(document);
    document.addEventListener = function(type, listener, opts) {
      if (type === 'DOMContentLoaded' && document.readyState !== 'loading' && typeof listener === 'function') {
        setTimeout(function(){ try { listener(new Event('DOMContentLoaded')); } catch (e) { window.onerror(e && e.message); } }, 0);
        return;
      }
      return origDocAdd(type, listener, opts);
    };
    ${safeJs}
  } catch (err) {
    window.parent.postMessage({ type: 'artifact-error', id: id, message: err && err.message ? err.message : 'Runtime error' }, '*');
  }
  setTimeout(function(){
    reportHeight();
    var appEl = document.getElementById('app');
    if (appEl && appEl.children.length === 0 && appEl.textContent.trim() === '') {
      appEl.textContent = ${JSON.stringify(labels.empty)};
      reportHeight();
    }
  }, 350);
})();
</script>
</body>
</html>`;
  }, [artifact.css, artifact.javascript, frameId, isDark, resolvedData, resolvedHtml, labels.empty, language]);

  const fullStandaloneHtml = useMemo(() => {
    return `<!doctype html>
<html lang="${CHAT_LOCALES[language]}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>${artifact.title}</title>
  <style>${artifact.css}</style>
</head>
<body>
${resolvedHtml}
<script>
window.__PORTFOLIO_DATA__ = ${JSON.stringify(resolvedData).replace(/</g, '\\u003c')};
${artifact.javascript.replace(/<\/script>/gi, '<\\/script>')}
</script>
</body>
</html>`;
  }, [artifact.title, artifact.css, artifact.javascript, resolvedData, resolvedHtml, language]);

  const handleCopy = () => {
    const content =
      viewMode === 'code'
        ? codeTab === 'html'
          ? artifact.html
          : codeTab === 'css'
            ? artifact.css
            : artifact.javascript
        : fullStandaloneHtml;
    navigator.clipboard.writeText(content).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleDownload = () => {
    const blob = new Blob([fullStandaloneHtml], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${artifact.id || 'artifact'}-v${artifact.version}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const activeCodeText =
    codeTab === 'html'
      ? artifact.html
      : codeTab === 'css'
        ? artifact.css || '/* No custom CSS */'
        : artifact.javascript || '// No custom JavaScript';

  return (
    <div className="w-full rounded-2xl border border-indigo-200/80 dark:border-indigo-800/70 bg-white dark:bg-slate-950 shadow-md overflow-hidden">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-gradient-to-r from-indigo-50/90 via-violet-50/70 to-cyan-50/80 dark:from-slate-900 dark:via-indigo-950/60 dark:to-slate-900 border-b border-indigo-100 dark:border-slate-800">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-6 h-6 rounded-lg bg-gradient-to-br from-indigo-500 to-cyan-500 flex items-center justify-center flex-shrink-0 text-white shadow-sm">
            <Sparkles className="w-3.5 h-3.5" />
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <p className="text-[11px] font-bold text-slate-900 dark:text-slate-100 truncate">
                {artifact.title}
              </p>
              <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-indigo-500/15 text-indigo-700 dark:text-cyan-300 border border-indigo-300/40 dark:border-indigo-700/50 flex-shrink-0">
                v{artifact.version}
              </span>
            </div>
            {artifact.description && (
              <p className="text-[9.5px] text-slate-500 dark:text-slate-400 truncate">
                {artifact.description}
              </p>
            )}
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-1 flex-shrink-0">
          <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-900/90 p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('preview')}
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[9.5px] font-semibold transition-colors cursor-pointer ${
                viewMode === 'preview'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:text-indigo-600'
              }`}
            >
              <Eye className="w-2.5 h-2.5" />
              {labels.preview}
            </button>
            <button
              type="button"
              onClick={() => setViewMode('code')}
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[9.5px] font-semibold transition-colors cursor-pointer ${
                viewMode === 'code'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:text-indigo-600'
              }`}
            >
              <Code2 className="w-2.5 h-2.5" />
              {labels.code}
            </button>
          </div>

          <button
            type="button"
            onClick={handleCopy}
            title={copy.copy}
            className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-900/90 text-slate-600 dark:text-slate-300 hover:text-indigo-600 cursor-pointer"
          >
            {copied ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
          </button>

          <button
            type="button"
            onClick={handleDownload}
            title={labels.download}
            className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-900/90 text-slate-600 dark:text-slate-300 hover:text-indigo-600 cursor-pointer"
          >
            <Download className="w-3 h-3" />
          </button>

          {!isSidePanel && onOpenSidePanel && (
            <button
              type="button"
              onClick={() => onOpenSidePanel(artifact)}
              title="Open in Artifact Panel"
              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-gradient-to-r from-indigo-600 to-cyan-600 text-white text-[9.5px] font-semibold hover:brightness-110 transition cursor-pointer"
            >
              <PanelRightOpen className="w-3 h-3 hidden sm:inline" />
              <Maximize2 className="w-3 h-3 sm:hidden" />
              <span className="hidden sm:inline">Panel</span>
            </button>
          )}
        </div>
      </div>

      {/* Error banner */}
      {runtimeError && (
        <div className="flex items-center justify-between gap-2 px-3 py-1.5 bg-amber-50 dark:bg-amber-950/40 border-b border-amber-200 dark:border-amber-800 text-[10px] text-amber-800 dark:text-amber-200">
          <span className="flex items-center gap-1.5">
            <AlertTriangle className="w-3 h-3 flex-shrink-0" />
            {labels.failed}
          </span>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex items-center gap-1 font-semibold underline cursor-pointer"
            >
              <RefreshCw className="w-2.5 h-2.5" /> {labels.retry}
            </button>
          )}
        </div>
      )}

      {/* Body */}
      {viewMode === 'preview' ? (
        <iframe
          key={`${artifact.id}-v${artifact.version}`}
          title={artifact.title}
          sandbox="allow-scripts"
          srcDoc={srcDoc}
          style={{
            width: '100%',
            height: `${height}px`,
            border: 'none',
            display: 'block',
            background: isDark ? '#0b1120' : '#f8fafc',
          }}
        />
      ) : (
        <div className="bg-slate-950 text-slate-100">
          <div className="flex items-center gap-1 px-3 py-1.5 border-b border-slate-800">
            {(['html', 'css', 'js'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setCodeTab(t)}
                className={`px-2 py-0.5 rounded text-[10px] font-mono uppercase cursor-pointer ${
                  codeTab === t
                    ? 'bg-indigo-600 text-white font-bold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
          <pre className="p-3 text-[10.5px] font-mono overflow-x-auto max-h-[360px] whitespace-pre-wrap break-words leading-relaxed text-cyan-100">
            {activeCodeText}
          </pre>
        </div>
      )}
    </div>
  );
}
