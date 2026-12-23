'use client';

import { useCallback, useEffect, useState } from 'react';
import { ExternalLink, RefreshCw, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardTitle } from '@/components/ui/card';

type Row = { label: string; pageviews: number };
type Report = { configured: false } | {
  configured: true;
  updatedAt: string;
  todayVisitors: number;
  todayPageviews: number;
  weekPageviews: number;
  pages: Row[];
  sources: Row[];
};

const dashboardUrl = 'https://vercel.com/rautganesh9370-gmailcoms-projects/vercel-portfolio/analytics';

function Breakdown({ title, rows }: { title: string; rows: Row[] }) {
  return <div className="space-y-2 border-t border-border pt-3">
    <h4 className="text-xs font-semibold text-muted-foreground">{title} · last 7 days</h4>
    {rows.length === 0 ? <p className="text-xs text-muted-foreground">No recorded traffic yet.</p> : rows.slice(0, 5).map((row, i) => (
      <div key={`${row.label}-${i}`} className="flex justify-between gap-3 text-xs">
        <span className="truncate" title={row.label}>{row.label}</span>
        <span className="shrink-0 tabular-nums">{row.pageviews.toLocaleString()}</span>
      </div>
    ))}
  </div>;
}

export default function AdminAnalytics({ apiFetch }: { apiFetch: (url: string) => Promise<unknown> }) {
  const [report, setReport] = useState<Report | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setReport(await apiFetch('/api/admin/analytics') as Report);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load analytics');
    } finally { setLoading(false); }
  }, [apiFetch]);

  useEffect(() => { void refresh(); }, [refresh]);

  return <Card className="glass-card border-border p-6 space-y-4">
    <div className="flex items-center justify-between gap-2">
      <CardTitle className="text-lg font-bold flex items-center gap-2">
        <Users className="w-5 h-5 text-cyan-400" /> Website Analytics
      </CardTitle>
      <Button variant="ghost" size="icon" onClick={() => void refresh()} disabled={loading} aria-label="Refresh analytics">
        <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
      </Button>
    </div>
    {error && <p className="text-xs text-amber-500" role="status">{error}</p>}
    {loading && !report && <p className="text-xs text-muted-foreground">Loading analytics…</p>}
    {report?.configured === false && <p className="text-sm text-muted-foreground">Traffic tracking uses Vercel Analytics. Configure the server-only analytics token to view reports here.</p>}
    {report?.configured && <>
      <div className="grid grid-cols-3 gap-2">
        {[
          { label: 'Visitors today', value: report.todayVisitors },
          { label: 'Views today', value: report.todayPageviews },
          { label: 'Views · 7 days', value: report.weekPageviews },
        ].map(item => <div key={item.label} className="bg-muted/20 border border-border rounded-lg p-2 text-center">
          <p className="text-[10px] text-muted-foreground">{item.label}</p>
          <p className="text-lg font-bold tabular-nums">{item.value.toLocaleString()}</p>
        </div>)}
      </div>
      <Breakdown title="Top pages" rows={report.pages} />
      <Breakdown title="Referrers" rows={report.sources} />
      <p className="text-[10px] text-muted-foreground">Updated {new Date(report.updatedAt).toLocaleString()} · Today uses UTC</p>
    </>}
    <Button variant="outline" size="sm" asChild className="w-full">
      <a href={dashboardUrl} target="_blank" rel="noopener noreferrer">Open Vercel Analytics <ExternalLink className="ml-2 w-4 h-4" /></a>
    </Button>
  </Card>;
}
