'use client';

import { useState, useEffect } from 'react';

interface PingResult {
  success: boolean;
  total_urls: number;
  urls: string[];
  elapsed_ms: number;
  results: {
    google_sitemap_ping: { ok: boolean; status: number; engine: string; note: string };
    indexnow: { ok: boolean; status: number; urls_submitted: number; engines: string; note: string };
  };
}

interface UrlInfo {
  total_urls: number;
  urls: string[];
  indexnow_configured: boolean;
}

interface GoogleIndexConfig {
  google_indexing_api_enabled: boolean;
  client_email: string | null;
  has_private_key: boolean;
}

interface GoogleIndexResponse {
  success: boolean;
  results: Array<{
    url: string;
    ok: boolean;
    status: number;
    response: any;
  }>;
}

export default function SeoPanel({ adminToken }: { adminToken: string }) {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<PingResult | null>(null);
  const [error, setError] = useState('');
  const [urlInfo, setUrlInfo] = useState<UrlInfo | null>(null);
  const [loadingUrls, setLoadingUrls] = useState(false);
  
  // Google Indexing API State
  const [googleConfig, setGoogleConfig] = useState<GoogleIndexConfig | null>(null);
  const [selectedUrls, setSelectedUrls] = useState<string[]>([]);
  const [indexingGoogle, setIndexingGoogle] = useState(false);
  const [googleIndexResult, setGoogleIndexResult] = useState<GoogleIndexResponse | null>(null);

  // GSC Property ID input with localStorage persistence
  const [gscProperty, setGscProperty] = useState('sc-domain:ganesharaut.in');

  const checkGoogleConfig = async () => {
    try {
      const res = await fetch('/api/seo/google-index');
      const data = await res.json();
      setGoogleConfig(data);
    } catch {
      console.error('Failed to load Google Index config');
    }
  };

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('gsc_property_id');
      if (saved) {
        setGscProperty(saved);
      }
    }
    checkGoogleConfig();
  }, []);

  const handlePropertyChange = (value: string) => {
    setGscProperty(value);
    if (typeof window !== 'undefined') {
      localStorage.setItem('gsc_property_id', value);
    }
  };

  // Fetch URL list from sitemap
  const loadUrls = async () => {
    setLoadingUrls(true);
    try {
      const res = await fetch('/api/seo/ping-all');
      const data = await res.json();
      setUrlInfo(data);
      // Pre-select all URLs
      if (data.urls) {
        setSelectedUrls(data.urls);
      }
    } catch (e) {
      setError('Failed to load URLs');
    } finally {
      setLoadingUrls(false);
    }
  };

  // Ping all — Google Sitemap + IndexNow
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

  // Submit selected URLs to Google Indexing API
  const submitToGoogleIndexingAPI = async () => {
    if (selectedUrls.length === 0) return;
    setIndexingGoogle(true);
    setError('');
    setGoogleIndexResult(null);
    try {
      const res = await fetch('/api/seo/google-index', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ urls: selectedUrls }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to submit to Google');
      setGoogleIndexResult(data);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setIndexingGoogle(false);
    }
  };

  // Helper to dynamically build GSC URL based on the user's custom property name
  const getGscLink = (url: string) => {
    const trimmedProperty = gscProperty.trim();
    return `https://search.google.com/search-console/inspect?resource_id=${encodeURIComponent(trimmedProperty)}&id=${encodeURIComponent(url)}`;
  };

  // Open all GSC URL inspection links in new tabs
  const openAllGscLinks = (urls: string[]) => {
    const top10 = urls.slice(0, 10);
    top10.forEach((url, i) => {
      setTimeout(() => {
        window.open(getGscLink(url), '_blank');
      }, i * 300);
    });
  };

  const handleCheckboxChange = (url: string) => {
    setSelectedUrls((prev) =>
      prev.includes(url) ? prev.filter((item) => item !== url) : [...prev, url]
    );
  };

  const handleSelectAll = () => {
    if (!urlInfo) return;
    if (selectedUrls.length === urlInfo.urls.length) {
      setSelectedUrls([]);
    } else {
      setSelectedUrls(urlInfo.urls);
    }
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

      {/* GSC API Status Indicator */}
      {googleConfig && (
        <div className={`p-4 rounded-xl border flex items-center justify-between text-xs ${
          googleConfig.google_indexing_api_enabled
            ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-400'
            : 'bg-amber-500/10 border-amber-500/25 text-amber-400'
        }`}>
          <div className="space-y-1">
            <p className="font-bold flex items-center gap-1.5">
              <span>🤖</span> Google Indexing API Status:{' '}
              {googleConfig.google_indexing_api_enabled ? 'Active & Configured' : 'Not Configured'}
            </p>
            {googleConfig.client_email && (
              <p className="text-slate-400 font-mono text-[10px]">
                Owner Email: {googleConfig.client_email}
              </p>
            )}
          </div>
          {!googleConfig.google_indexing_api_enabled && (
            <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-semibold uppercase text-[9px]">
              Setup Required
            </span>
          )}
        </div>
      )}

      {/* Step 1: Ping All Button (Google Sitemap + IndexNow) */}
      <div className="bg-slate-900/50 border border-violet-500/20 rounded-2xl p-6">
        <h3 className="text-base font-bold text-white mb-3">Step 1 — Bulk Crawl Ping (Sitemap + IndexNow)</h3>
        <p className="text-xs text-slate-400 mb-4">
          Sitemap आणि IndexNow (Bing/Yandex/DDG) ला fast request पाठवा
        </p>
        <button
          onClick={pingAll}
          disabled={loading}
          className="w-full bg-violet-600 hover:bg-violet-500 disabled:bg-violet-900 text-white font-bold py-3 px-6 rounded-xl transition-all flex items-center justify-center gap-2 text-sm"
        >
          {loading ? (
            <>
              <span className="animate-spin">⚙️</span> Pinging all engines...
            </>
          ) : (
            '🚀 Ping Google + Bing + Yandex + DuckDuckGo'
          )}
        </button>

        {error && !indexingGoogle && (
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

      {/* Step 2: GSC Property Configuration */}
      <div className="bg-slate-900/50 border border-cyan-500/20 rounded-2xl p-6">
        <h3 className="text-base font-bold text-white mb-1">Step 2 — Google Search Console URLs &amp; Manual Indexing</h3>
        <p className="text-xs text-slate-400 mb-4">
          Google Search Console च्या URL Inspection लिंक्स जनरेट करा.
        </p>

        {/* GSC Property ID Custom Input */}
        <div className="bg-slate-950/60 rounded-xl p-4 border border-white/5 mb-4 space-y-3">
          <div>
            <label htmlFor="gsc-property-input" className="block text-xs font-semibold text-slate-300 mb-1.5">
              🔑 Google Search Console Property ID (Resource ID):
            </label>
            <input
              id="gsc-property-input"
              type="text"
              value={gscProperty}
              onChange={(e) => handlePropertyChange(e.target.value)}
              placeholder="e.g. sc-domain:ganesharaut.in or https://ganesharaut.in/"
              className="w-full bg-slate-900 border border-white/10 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition-all font-mono"
            />
          </div>
          <div className="text-[10px] text-slate-400 space-y-1">
            <p className="text-amber-400 font-semibold">⚠️ 404 Error कसा घालवायचा:</p>
            <p>१. तुमच्या Google Search Console च्या dashboard वर जा.</p>
            <p>२. Top-Left कोपऱ्यात असलेली active property निवडा.</p>
            <p>३. जसे तिथे नाव दिसत आहे (उदा. <code className="text-white bg-white/5 px-1 py-0.5 rounded">sc-domain:ganesharaut.in</code> किंवा <code className="text-white bg-white/5 px-1 py-0.5 rounded">https://ganesharaut.in/</code>), तसेच हुबेहूब वर टाईप करा.</p>
          </div>
        </div>

        {!urlInfo ? (
          <button
            onClick={loadUrls}
            disabled={loadingUrls}
            className="w-full bg-cyan-600/20 hover:bg-cyan-600/30 border border-cyan-500/30 text-cyan-400 font-semibold py-2.5 px-4 rounded-xl transition-all text-sm"
          >
            {loadingUrls ? '⚙️ Loading URLs...' : '📋 Load All Page URLs'}
          </button>
        ) : (
          <div className="space-y-4">
            {/* Google Indexing API Actions */}
            {googleConfig?.google_indexing_api_enabled ? (
              <div className="p-4 bg-emerald-500/5 border border-emerald-500/20 rounded-xl space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-xs font-bold text-white">⚡ Auto Indexing: Google Indexing API</h4>
                    <p className="text-[10px] text-slate-400">Google ला थेट API द्वारे indexing request पाठवा (instant indexing)</p>
                  </div>
                  <button
                    onClick={submitToGoogleIndexingAPI}
                    disabled={indexingGoogle || selectedUrls.length === 0}
                    className="bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-900 text-white font-bold py-1.5 px-3 rounded-lg text-xs transition-all flex items-center gap-1.5 shrink-0"
                  >
                    {indexingGoogle ? 'Sending API request...' : `🚀 Request Google Index (${selectedUrls.length})`}
                  </button>
                </div>
                {googleIndexResult && (
                  <div className="max-h-40 overflow-y-auto text-[10px] font-mono bg-slate-950 p-2.5 rounded-lg border border-white/5 text-slate-400 space-y-1">
                    {googleIndexResult.results.map((r, i) => (
                      <p key={i} className={r.ok ? 'text-emerald-400' : 'text-rose-400'}>
                        {r.ok ? '✅' : '❌'} {r.url.replace('https://ganesharaut.in', '')} — status: {r.status}
                      </p>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="p-4 bg-slate-950/60 rounded-xl border border-white/5 space-y-2 text-[11px] text-slate-400">
                <p className="font-bold text-slate-300">💡 Google Indexing API चालू करायचा आहे? (Fully Automated)</p>
                <ol className="list-decimal pl-4 space-y-1">
                  <li>Google Cloud Console मध्ये जा आणि **Google Indexing API** Enable करा.</li>
                  <li>**Service Account** बनवा, credentials JSON key फाईल डाउनलोड करा.</li>
                  <li>त्यामधील client_email कॉपी करा आणि Google Search Console (Settings &gt; Users) मध्ये **Owner** म्हणून ॲड करा.</li>
                  <li>Vercel dashboard वर `GOOGLE_CLIENT_EMAIL` आणि `GOOGLE_PRIVATE_KEY` हे Environment Variables ॲड करा.</li>
                </ol>
              </div>
            )}

            <div className="flex items-center justify-between text-xs text-slate-400">
              <div className="flex items-center gap-2">
                <button
                  onClick={handleSelectAll}
                  className="bg-white/5 hover:bg-white/10 text-white px-2.5 py-1 rounded border border-white/10 transition-all font-semibold"
                >
                  {selectedUrls.length === urlInfo.urls.length ? 'Deselect All' : 'Select All'}
                </button>
                <span>{selectedUrls.length} selected</span>
              </div>
              <button
                onClick={() => openAllGscLinks(selectedUrls)}
                disabled={selectedUrls.length === 0}
                className="bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/30 text-cyan-400 px-3 py-1.5 rounded-lg transition-all font-semibold disabled:opacity-50"
              >
                🔗 Open in GSC (max 10)
              </button>
            </div>

            <div className="space-y-1.5 max-h-64 overflow-y-auto pr-1">
              {urlInfo.urls.map((url) => {
                const isChecked = selectedUrls.includes(url);
                return (
                  <div
                    key={url}
                    className={`flex items-center justify-between p-2.5 rounded-lg border transition-all ${
                      isChecked ? 'bg-cyan-500/5 border-cyan-500/20' : 'bg-white/3 border-white/5 hover:bg-white/8'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-[75%]">
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => handleCheckboxChange(url)}
                        className="rounded border-slate-600 bg-slate-900 text-cyan-600 focus:ring-cyan-500 focus:ring-offset-slate-900 h-3.5 w-3.5"
                      />
                      <span className="text-xs text-slate-300 font-mono truncate">
                        {url.replace('https://ganesharaut.in', '') || '/'}
                      </span>
                    </div>
                    <a
                      href={getGscLink(url)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[10px] text-cyan-400 font-semibold shrink-0 hover:underline"
                    >
                      Inspect →
                    </a>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Step 3: Share on Social */}
      <div className="bg-slate-900/50 border border-white/10 rounded-2xl p-5">
        <h3 className="text-sm font-bold text-white mb-2">Step 3 — Social Signals (Fastest Google Crawl Trigger)</h3>
        <p className="text-xs text-slate-400 mb-3">
          Social media links share केल्याने Google ला crawl signal जातो — often same day indexing होतो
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
