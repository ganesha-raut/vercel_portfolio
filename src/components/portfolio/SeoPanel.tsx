'use client';

import { useState } from 'react';

interface PingResult {
  success: boolean;
  total_urls: number;
  urls: string[];
  elapsed_ms: number;
  results: {
    google_sitemap_ping: { ok: boolean; status: number; engine: string; note: string };
    indexnow: { ok: boolean; status: number; urls_submitted: number; engines: string; note: string };
  };
  google_search_console_links: Array<{ url: string; inspect_link: string }>;
}

interface UrlInfo {
  total_urls: number;
  urls: string[];
  gsc_inspection_links: Array<{ url: string; gsc_link: string }>;
  indexnow_configured: boolean;
}

export default function SeoPanel({ adminToken }: { adminToken: string }) {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<PingResult | null>(null);
  const [error, setError] = useState('');
  const [urlInfo, setUrlInfo] = useState<UrlInfo | null>(null);
  const [loadingUrls, setLoadingUrls] = useState(false);

  // Fetch URL list from sitemap
  const loadUrls = async () => {
    setLoadingUrls(true);
    try {
      const res = await fetch('/api/seo/ping-all');
      const data = await res.json();
      setUrlInfo(data);
    } catch (e) {
      setError('Failed to load URLs');
    } finally {
      setLoadingUrls(false);
    }
  };

  // Ping all — Google + IndexNow
  const pingAll = async () => {
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const res = await fetch('/api/seo/ping-all', {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed');
      setResult(data);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  // Open all GSC URL inspection links in new tabs
  const openAllGscLinks = (links: Array<{ url: string; gsc_link: string }>) => {
    // Open max 10 at a time to avoid popup blocker
    const top10 = links.slice(0, 10);
    top10.forEach((item, i) => {
      setTimeout(() => window.open(item.gsc_link, '_blank'), i * 300);
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-slate-900/50 border border-white/10 rounded-2xl p-6">
        <h2 className="text-xl font-bold text-white mb-1 flex items-center gap-2">
          🔍 SEO Indexing Control Panel
        </h2>
        <p className="text-sm text-slate-400">
          Google + Bing + Yandex + DuckDuckGo ला एका click मध्ये notify करा
        </p>
      </div>

      {/* Reality Check */}
      <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-4 text-sm">
        <p className="font-bold text-amber-400 mb-2">⚠️ Google बद्दल महत्त्वाचं जाण</p>
        <div className="space-y-1 text-slate-300 text-xs">
          <p>❌ <strong>Google Force Index API नाही</strong> — general portfolio pages साठी कोणताही API नाही</p>
          <p>✅ <strong>Google Sitemap Ping</strong> — Google ला signal जातो, crawl minutes-hours मध्ये होतो</p>
          <p>✅ <strong>IndexNow</strong> — Bing/DDG/Yandex ला <em>instantly</em> index होतो</p>
          <p>✅ <strong>GSC URL Inspection</strong> — key pages साठी manually "Request Indexing" करा (खाली links)</p>
        </div>
      </div>

      {/* Step 1: Ping All Button */}
      <div className="bg-slate-900/50 border border-violet-500/20 rounded-2xl p-6">
        <h3 className="text-base font-bold text-white mb-3">Step 1 — Auto Ping (Google + IndexNow)</h3>
        <p className="text-xs text-slate-400 mb-4">
          Sitemap मधून सगळे URLs (blog posts, projects, services) automatically fetch होतात आणि एकत्र submit होतात
        </p>
        <button
          onClick={pingAll}
          disabled={loading}
          className="w-full bg-violet-600 hover:bg-violet-500 disabled:bg-violet-900 text-white font-bold py-3 px-6 rounded-xl transition-all flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <span className="animate-spin">⚙️</span> Pinging all engines...
            </>
          ) : (
            '🚀 Ping Google + Bing + Yandex + DuckDuckGo'
          )}
        </button>

        {error && (
          <div className="mt-3 p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-xs">
            {error}
          </div>
        )}

        {result && (
          <div className="mt-4 space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className={`p-3 rounded-xl border text-xs ${result.results.google_sitemap_ping.ok ? 'bg-emerald-500/10 border-emerald-500/20' : 'bg-red-500/10 border-red-500/20'}`}>
                <p className="font-bold text-white mb-1">
                  {result.results.google_sitemap_ping.ok ? '✅' : '❌'} Google Sitemap Ping
                </p>
                <p className="text-slate-400">Status: {result.results.google_sitemap_ping.status}</p>
                <p className="text-slate-500 mt-1">{result.results.google_sitemap_ping.note}</p>
              </div>
              <div className={`p-3 rounded-xl border text-xs ${result.results.indexnow.ok ? 'bg-emerald-500/10 border-emerald-500/20' : 'bg-red-500/10 border-red-500/20'}`}>
                <p className="font-bold text-white mb-1">
                  {result.results.indexnow.ok ? '✅' : '❌'} IndexNow
                </p>
                <p className="text-slate-400">{result.results.indexnow.urls_submitted} URLs submitted</p>
                <p className="text-slate-500 mt-1">{result.results.indexnow.engines}</p>
              </div>
            </div>
            <p className="text-xs text-slate-500 text-right">⏱ {result.elapsed_ms}ms</p>
          </div>
        )}
      </div>

      {/* Step 2: GSC URL Inspection Links */}
      <div className="bg-slate-900/50 border border-cyan-500/20 rounded-2xl p-6">
        <h3 className="text-base font-bold text-white mb-1">Step 2 — Google Search Console URL Inspection</h3>
        <p className="text-xs text-slate-400 mb-4">
          Google साठी "Request Indexing" manually करावं लागतं. खाली सगळ्या pages चे GSC links आहेत.
        </p>

        {!urlInfo ? (
          <button
            onClick={loadUrls}
            disabled={loadingUrls}
            className="w-full bg-cyan-600/20 hover:bg-cyan-600/30 border border-cyan-500/30 text-cyan-400 font-semibold py-2.5 px-4 rounded-xl transition-all text-sm"
          >
            {loadingUrls ? '⚙️ Loading URLs...' : '📋 Load All Page URLs'}
          </button>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-400">{urlInfo.total_urls} URLs found in sitemap</span>
              <button
                onClick={() => openAllGscLinks(urlInfo.gsc_inspection_links)}
                className="text-xs bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/30 text-cyan-400 px-3 py-1.5 rounded-lg transition-all font-semibold"
              >
                🔗 Open Top 10 in GSC
              </button>
            </div>

            <div className="space-y-1.5 max-h-64 overflow-y-auto pr-1">
              {urlInfo.gsc_inspection_links.map((item) => (
                <a
                  key={item.url}
                  href={item.gsc_link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between p-2.5 rounded-lg bg-white/3 hover:bg-white/8 border border-white/5 hover:border-cyan-500/20 transition-all group"
                >
                  <span className="text-xs text-slate-300 group-hover:text-white font-mono truncate max-w-[75%]">
                    {item.url.replace('https://ganesharaut.in', '')}
                  </span>
                  <span className="text-[10px] text-cyan-400 font-semibold shrink-0">
                    Inspect →
                  </span>
                </a>
              ))}
            </div>

            <div className="bg-slate-800/50 rounded-lg p-3 text-xs text-slate-400">
              <p className="font-semibold text-slate-300 mb-1">📋 GSC मध्ये काय करायचे:</p>
              <ol className="space-y-1 list-decimal pl-4">
                <li>वरचे link open करा</li>
                <li>Page load झाल्यावर <strong className="text-white">"Test Live URL"</strong> click करा</li>
                <li>Test झाल्यावर <strong className="text-white">"Request Indexing"</strong> click करा</li>
                <li>Confirmation येईल — 24-48 hrs मध्ये indexed होईल</li>
              </ol>
            </div>
          </div>
        )}
      </div>

      {/* Step 3: Share on Social */}
      <div className="bg-slate-900/50 border border-white/10 rounded-2xl p-5">
        <h3 className="text-sm font-bold text-white mb-2">Step 3 — Social Signals (Fastest Google Crawl Trigger)</h3>
        <p className="text-xs text-slate-400 mb-3">
          Social media links share केल्याने Google ला crawl signal येतो — often same day indexing होतो
        </p>
        <div className="grid grid-cols-3 gap-2">
          {[
            { name: 'Twitter/X', url: `https://twitter.com/intent/tweet?url=https://ganesharaut.in&text=Check+out+my+portfolio!`, color: 'text-sky-400' },
            { name: 'LinkedIn', url: `https://www.linkedin.com/sharing/share-offsite/?url=https://ganesharaut.in`, color: 'text-blue-400' },
            { name: 'Pinterest', url: `https://pinterest.com/pin/create/button/?url=https://ganesharaut.in`, color: 'text-red-400' },
          ].map((s) => (
            <a
              key={s.name}
              href={s.url}
              target="_blank"
              rel="noopener noreferrer"
              className={`text-center py-2 px-3 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 transition-all text-xs font-semibold ${s.color}`}
            >
              {s.name}
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
