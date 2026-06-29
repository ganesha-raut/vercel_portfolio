'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import {
  Search, Plus, Trash2, Eye, Copy, Edit, Globe, Archive,
  FileText, MoreHorizontal, ChevronUp, ChevronDown, RefreshCw,
  AlertTriangle, GripVertical, Filter, CheckSquare, Square,
  Bot, Sparkles, Check, Loader2, Download
} from 'lucide-react';

interface ServiceRow {
  id: string;
  title: string;
  slug: string;
  shortDescription: string;
  category: string;
  icon: string;
  featuredImage: string;
  isPopular: boolean;
  status: 'draft' | 'published' | 'archived';
  startingPrice: string;
  order: number;
  updatedAt: string;
  // legacy
  description: string;
  posterImage: string;
  price: string;
  popular: boolean;
}

const STATUS_COLORS: Record<string, string> = {
  published: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
  draft: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
  archived: 'bg-slate-500/20 text-slate-400 border-slate-500/30',
};

interface ServicesListProps {
  onEdit: (service: ServiceRow) => void;
  onNew: () => void;
  apiFetch: (url: string, options?: RequestInit) => Promise<any>;
}

export default function ServicesList({ onEdit, onNew, apiFetch }: ServicesListProps) {
  const { toast } = useToast();
  const [services, setServices] = useState<ServiceRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [sortField, setSortField] = useState<'title' | 'order' | 'updatedAt'>('order');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [bulkLoading, setBulkLoading] = useState(false);

  // AI Loader Agent states
  const [isAiLoaderOpen, setIsAiLoaderOpen] = useState(false);
  const [rawText, setRawText] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiSuccess, setAiSuccess] = useState<string | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);

  const fetchServices = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter) params.set('status', statusFilter);
      if (categoryFilter) params.set('category', categoryFilter);
      if (search) params.set('search', search);
      const res = await fetch(`/api/services?${params}`);
      const data = await res.json();
      setServices(Array.isArray(data) ? data : []);
    } catch {
      setServices([]);
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, categoryFilter]);

  const handleAiLoad = async () => {
    if (!rawText.trim()) return;
    setAiLoading(true);
    setAiSuccess(null);
    setAiError(null);
    try {
      const data = await apiFetch('/api/admin/services/ai-load', {
        method: 'POST',
        body: JSON.stringify({ rawText }),
      });
      setAiSuccess(data.message || 'Service successfully parsed and loaded!');
      setRawText('');
      fetchServices();
    } catch (err: any) {
      setAiError(err.message || 'An error occurred during AI processing.');
    } finally {
      setAiLoading(false);
    }
  };

  const handleCopyTemplate = () => {
    navigator.clipboard.writeText(SERVICE_TEMPLATE_TEXT);
    toast({ title: 'Template Copied', description: 'Template text has been copied to your clipboard!' });
  };

  const handleDownloadTemplate = () => {
    const blob = new Blob([SERVICE_TEMPLATE_TEXT], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'service_template.md';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast({ title: 'Template Downloaded', description: 'service_template.md file is downloading!' });
  };

  useEffect(() => {
    const t = setTimeout(fetchServices, 300);
    return () => clearTimeout(t);
  }, [fetchServices]);

  const sorted = [...services].sort((a, b) => {
    let v = 0;
    if (sortField === 'title') v = a.title.localeCompare(b.title);
    else if (sortField === 'order') v = a.order - b.order;
    else if (sortField === 'updatedAt') v = new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime();
    return sortDir === 'asc' ? v : -v;
  });

  const toggleSort = (field: typeof sortField) => {
    if (sortField === field) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortField(field); setSortDir('asc'); }
  };

  const toggleSelect = (id: string) => {
    setSelected(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const toggleAll = () => {
    if (selected.size === sorted.length) setSelected(new Set());
    else setSelected(new Set(sorted.map(s => s.id)));
  };

  const bulkAction = async (action: string) => {
    if (selected.size === 0) return;
    setBulkLoading(true);
    try {
      await apiFetch('/api/services/bulk', {
        method: 'POST',
        body: JSON.stringify({ action, ids: [...selected] }),
      });
      setSelected(new Set());
      fetchServices();
    } catch (err: any) {
      toast({ title: 'Error', description: err.message || 'Bulk action failed', variant: 'destructive' });
    } finally {
      setBulkLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this service? This cannot be undone.')) return;
    try {
      await apiFetch(`/api/services/${id}`, { method: 'DELETE' });
      fetchServices();
    } catch (err: any) {
      toast({ title: 'Error', description: err.message || 'Delete failed', variant: 'destructive' });
    }
  };

  const handleDuplicate = async (id: string) => {
    try {
      await apiFetch(`/api/services/duplicate/${id}`, { method: 'POST' });
      fetchServices();
    } catch (err: any) {
      toast({ title: 'Error', description: err.message || 'Duplicate failed', variant: 'destructive' });
    } finally {
      setActiveMenu(null);
    }
  };

  const handlePublish = async (id: string, currentStatus: string) => {
    const newStatus = currentStatus === 'published' ? 'draft' : 'published';
    try {
      await apiFetch(`/api/services/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ status: newStatus }),
      });
      fetchServices();
    } catch (err: any) {
      toast({ title: 'Error', description: err.message || 'Update failed', variant: 'destructive' });
    } finally {
      setActiveMenu(null);
    }
  };

  const SortIcon = ({ field }: { field: typeof sortField }) => (
    <span className="ml-1">
      {sortField === field
        ? sortDir === 'asc' ? <ChevronUp className="inline size-3" /> : <ChevronDown className="inline size-3" />
        : <ChevronUp className="inline size-3 opacity-20" />}
    </span>
  );

  const categories = [...new Set(services.map(s => s.category).filter(Boolean))];

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white">Services</h2>
          <p className="text-sm text-slate-400">{services.length} total</p>
        </div>
        <div className="flex gap-2">
          <Button
            onClick={() => { setIsAiLoaderOpen(!isAiLoaderOpen); setAiSuccess(null); setAiError(null); }}
            variant="outline"
            className={`border-violet-500/30 text-violet-300 hover:bg-violet-500/10 transition-all ${isAiLoaderOpen ? 'bg-violet-500/10 border-violet-500' : ''}`}
          >
            <Bot className="size-4 mr-2" /> AI Agent Loader
          </Button>
          <Button
            onClick={onNew}
            className="bg-gradient-to-r from-violet-600 to-cyan-500 text-white hover:shadow-lg hover:shadow-violet-500/25 transition-all"
          >
            <Plus className="size-4 mr-2" /> New Service
          </Button>
        </div>
      </div>

      {/* AI Loader Card */}
      <AnimatePresence>
        {isAiLoaderOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="p-5 rounded-2xl border border-violet-500/20 bg-violet-950/10 backdrop-blur-sm space-y-4 mb-2">
              <div className="flex items-center gap-2 text-violet-300 font-semibold">
                <Sparkles className="size-4 text-violet-400" />
                <span>AI Service Loader Agent</span>
              </div>
              <p className="text-xs text-slate-400">
                Paste any raw service text or details (including starting price, plans, tech stack, FAQ, etc.). The AI Agent will parse it automatically and load or update it in the database.
              </p>
              <Textarea
                value={rawText}
                onChange={e => setRawText(e.target.value)}
                placeholder="Paste raw service details here... (e.g. Title: AI Consulting, Starting Price: ₹19,999, plans, descriptions, etc.)"
                rows={8}
                className="bg-white/5 border-white/10 text-white placeholder:text-slate-600 focus:border-violet-500/50"
                disabled={aiLoading}
              />
              {aiError && (
                <div className="flex items-center gap-2 text-xs text-red-400 bg-red-500/10 border border-red-500/20 p-3 rounded-lg animate-in fade-in-50">
                  <AlertTriangle className="size-4 shrink-0" />
                  <span>{aiError}</span>
                </div>
              )}
              {aiSuccess && (
                <div className="flex items-center gap-2 text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 p-3 rounded-lg animate-in fade-in-50">
                  <Check className="size-4 shrink-0" />
                  <span>{aiSuccess}</span>
                </div>
              )}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <div className="flex gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={handleCopyTemplate}
                    disabled={aiLoading}
                    className="border-violet-500/20 text-violet-300 hover:bg-violet-500/10 text-xs gap-1.5 h-8"
                  >
                    <Copy className="size-3.5" />
                    Copy Template
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={handleDownloadTemplate}
                    disabled={aiLoading}
                    className="border-violet-500/20 text-violet-300 hover:bg-violet-500/10 text-xs gap-1.5 h-8"
                  >
                    <Download className="size-3.5" />
                    Download Template
                  </Button>
                </div>
                <div className="flex gap-2 ml-auto">
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => { setRawText(''); setAiSuccess(null); setAiError(null); }}
                    disabled={aiLoading}
                    className="text-slate-400 hover:text-white h-8"
                  >
                    Clear
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    onClick={handleAiLoad}
                    disabled={aiLoading || !rawText.trim()}
                    className="bg-gradient-to-r from-violet-600 to-cyan-500 text-white hover:shadow-lg transition-all h-8"
                  >
                    {aiLoading ? (
                      <>
                        <Loader2 className="size-3.5 mr-2 animate-spin" />
                        Parsing & Seeding...
                      </>
                    ) : (
                      <>
                        <Bot className="size-3.5 mr-2" />
                        Load with AI Agent
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-500" />
          <Input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search services..."
            className="pl-9 bg-white/5 border-white/10 text-white placeholder:text-slate-600 focus:border-violet-500/50"
          />
        </div>

        <select
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}
          className="bg-white/5 border border-white/10 rounded-md px-3 text-sm text-slate-300 focus:outline-none focus:border-violet-500/50"
        >
          <option value="">All Status</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
          <option value="archived">Archived</option>
        </select>

        {categories.length > 0 && (
          <select
            value={categoryFilter}
            onChange={e => setCategoryFilter(e.target.value)}
            className="bg-white/5 border border-white/10 rounded-md px-3 text-sm text-slate-300 focus:outline-none focus:border-violet-500/50"
          >
            <option value="">All Categories</option>
            {categories.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        )}

        <Button variant="ghost" size="icon" onClick={fetchServices} className="text-slate-400 hover:text-white">
          <RefreshCw className="size-4" />
        </Button>
      </div>

      {/* Bulk Actions */}
      <AnimatePresence>
        {selected.size > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="flex items-center gap-3 p-3 rounded-xl bg-violet-600/10 border border-violet-500/20"
          >
            <span className="text-sm text-violet-300">{selected.size} selected</span>
            <Button size="sm" variant="ghost" onClick={() => bulkAction('publish')} disabled={bulkLoading}
              className="text-emerald-400 hover:bg-emerald-500/10 hover:text-emerald-300 h-7">
              <Globe className="size-3.5 mr-1.5" /> Publish
            </Button>
            <Button size="sm" variant="ghost" onClick={() => bulkAction('archive')} disabled={bulkLoading}
              className="text-amber-400 hover:bg-amber-500/10 hover:text-amber-300 h-7">
              <Archive className="size-3.5 mr-1.5" /> Archive
            </Button>
            <Button size="sm" variant="ghost" onClick={() => bulkAction('draft')} disabled={bulkLoading}
              className="text-slate-400 hover:bg-white/10 h-7">
              <FileText className="size-3.5 mr-1.5" /> Draft
            </Button>
            <Button size="sm" variant="ghost" onClick={() => bulkAction('delete')} disabled={bulkLoading}
              className="text-red-400 hover:bg-red-500/10 hover:text-red-300 h-7">
              <Trash2 className="size-3.5 mr-1.5" /> Delete
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setSelected(new Set())}
              className="text-slate-500 hover:text-slate-300 h-7 ml-auto">
              Clear
            </Button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Table */}
      <div className="rounded-xl border border-white/10 overflow-x-auto scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
        <table className="w-full text-sm min-w-[1000px]">
          <thead className="bg-white/5 border-b border-white/10">
            <tr>
              <th className="w-10 px-4 py-3">
                <button type="button" onClick={toggleAll} className="text-slate-400 hover:text-white">
                  {selected.size === sorted.length && sorted.length > 0
                    ? <CheckSquare className="size-4 text-violet-400" />
                    : <Square className="size-4" />}
                </button>
              </th>
              <th className="w-8 px-2 py-3 text-left text-slate-500">
                <GripVertical className="size-4" />
              </th>
              <th className="px-4 py-3 text-left text-slate-400 font-medium cursor-pointer" onClick={() => toggleSort('title')}>
                Service <SortIcon field="title" />
              </th>
              <th className="px-4 py-3 text-left text-slate-400 font-medium">Category</th>
              <th className="px-4 py-3 text-left text-slate-400 font-medium">Status</th>
              <th className="px-4 py-3 text-left text-slate-400 font-medium cursor-pointer" onClick={() => toggleSort('order')}>
                Order <SortIcon field="order" />
              </th>
              <th className="px-4 py-3 text-left text-slate-400 font-medium">Price</th>
              <th className="px-4 py-3 text-left text-slate-400 font-medium cursor-pointer" onClick={() => toggleSort('updatedAt')}>
                Updated <SortIcon field="updatedAt" />
              </th>
              <th className="px-4 py-3 text-right text-slate-400 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {loading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <tr key={i} className="animate-pulse">
                  <td className="px-4 py-4" colSpan={9}>
                    <div className="h-8 bg-white/5 rounded-lg" />
                  </td>
                </tr>
              ))
            ) : sorted.length === 0 ? (
              <tr>
                <td colSpan={9} className="px-4 py-16 text-center">
                  <div className="text-4xl mb-3">🔍</div>
                  <p className="text-slate-400">No services found</p>
                  <Button size="sm" onClick={onNew} className="mt-4 bg-violet-600 hover:bg-violet-700 text-white">
                    <Plus className="size-4 mr-1.5" /> Create First Service
                  </Button>
                </td>
              </tr>
            ) : (
              sorted.map((service) => (
                <motion.tr
                  key={service.id}
                  layout
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className={`group hover:bg-white/3 transition-colors ${selected.has(service.id) ? 'bg-violet-600/5' : ''}`}
                >
                  <td className="px-4 py-3.5">
                    <button type="button" onClick={() => toggleSelect(service.id)} className="text-slate-400 hover:text-violet-400">
                      {selected.has(service.id)
                        ? <CheckSquare className="size-4 text-violet-400" />
                        : <Square className="size-4" />}
                    </button>
                  </td>
                  <td className="px-2 py-3.5 text-slate-600 cursor-grab">
                    <GripVertical className="size-4" />
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-3">
                      {(service.featuredImage || service.posterImage) ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={service.featuredImage || service.posterImage}
                          alt={service.title}
                          className="size-10 rounded-lg object-cover bg-white/5"
                          onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }}
                        />
                      ) : (
                        <div className="size-10 rounded-lg bg-white/5 flex items-center justify-center text-xl">
                          {service.icon || '🔧'}
                        </div>
                      )}
                      <div>
                        <p className="font-medium text-white group-hover:text-violet-300 transition-colors truncate max-w-xs">
                          {service.title}
                          {service.isPopular || service.popular ? (
                            <span className="ml-2 text-xs bg-violet-600/20 text-violet-400 px-1.5 py-0.5 rounded-full">Popular</span>
                          ) : null}
                        </p>
                        <p className="text-slate-500 text-xs">/services/{service.slug}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="text-slate-400 text-xs">{service.category || '—'}</span>
                  </td>
                  <td className="px-4 py-3.5">
                    <Badge className={`text-xs border ${STATUS_COLORS[service.status] || STATUS_COLORS.draft}`}>
                      {service.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-3.5 text-slate-400 text-xs">{service.order}</td>
                  <td className="px-4 py-3.5 text-slate-400 text-xs">
                    {service.startingPrice || service.price || '—'}
                  </td>
                  <td className="px-4 py-3.5 text-slate-500 text-xs">
                    {new Date(service.updatedAt).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-7 text-slate-500 hover:text-emerald-400 hover:bg-emerald-500/10"
                        onClick={() => window.open(`/services/${service.slug}`, '_blank')}
                        title="View Live"
                      >
                        <Eye className="size-3.5" />
                      </Button>

                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-7 text-slate-500 hover:text-violet-400 hover:bg-violet-500/10"
                        onClick={() => onEdit(service)}
                        title="Edit Service"
                      >
                        <Edit className="size-3.5" />
                      </Button>

                      {/* More menu */}
                      <div className="relative">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="size-7 text-slate-500 hover:text-white hover:bg-white/10"
                          onClick={() => setActiveMenu(activeMenu === service.id ? null : service.id)}
                        >
                          <MoreHorizontal className="size-3.5" />
                        </Button>
                        {activeMenu === service.id && (
                          <div className="absolute right-0 top-8 z-50 bg-slate-900 border border-white/10 rounded-xl shadow-2xl w-44 py-1 text-sm">
                            <button
                              type="button"
                              onClick={() => {
                                onEdit(service);
                                setActiveMenu(null);
                              }}
                              className="w-full flex items-center gap-2.5 px-3 py-2 hover:bg-white/5 text-slate-300 hover:text-white"
                            >
                              <Edit className="size-3.5" />
                              Edit Details
                            </button>
                            <button
                              type="button"
                              onClick={() => handlePublish(service.id, service.status)}
                              className="w-full flex items-center gap-2.5 px-3 py-2 hover:bg-white/5 text-slate-300 hover:text-white"
                            >
                              <Globe className="size-3.5" />
                              {service.status === 'published' ? 'Unpublish' : 'Publish'}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDuplicate(service.id)}
                              className="w-full flex items-center gap-2.5 px-3 py-2 hover:bg-white/5 text-slate-300 hover:text-white"
                            >
                              <Copy className="size-3.5" />
                              Duplicate
                            </button>
                            <div className="my-1 border-t border-white/10" />
                            <button
                              type="button"
                              onClick={() => handleDelete(service.id)}
                              className="w-full flex items-center gap-2.5 px-3 py-2 hover:bg-red-500/10 text-red-400 hover:text-red-300"
                            >
                              <Trash2 className="size-3.5" />
                              Delete
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </td>
                </motion.tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const SERVICE_TEMPLATE_TEXT = `# SERVICE MASTER DATA TEMPLATE

Use this template to define a new service or update an existing one. You can write your details in raw text under each section. Copy this text, fill it out, and feed it to the AI Agent. The AI Agent will parse it and insert it into the database directly.

---

### [BASIC INFORMATION]
- **Title**: (e.g., AI Chatbot & Agent Systems)
- **Slug**: (Optional - e.g., ai-chatbot-systems. If left empty, will be auto-generated from title)
- **Category**: (e.g., AI Automation)
- **Badge**: (Optional - e.g., Best Value, New, Most Popular)
- **Is Popular**: (Yes / No)
- **Starting Price**: (e.g., ₹19,999)
- **Delivery Time**: (e.g., 5-7 Days)
- **Status**: (published / draft)
- **Icon**: (Emoji or Lucide icon name, e.g., 🤖 or Bot)
- **Featured Image Link**: (Optional - Image URL)
- **Video Link**: (Optional - Youtube or Vimeo URL)
- **Gallery Image Links**: (Optional - Comma-separated list of image URLs)

---

### [DESCRIPTIONS]
- **Short Description**: 
  (Write a 1-2 sentence short summary of what this service does. STRICT LIMIT: Maximum 20-30 words. Keep it very concise!)

- **Long Description**: 
  (Write a detailed paragraph explaining the service, technologies, and value proposition. RECOMMENDED LIMIT: 80-120 words)

---

### [PRICING PLANS]
*(Specify up to 3 plans: Starter, Business, and Custom. Keep fields optional or omit if not needed)*

#### Plan 1: Starter
- **Plan Name**: (e.g., Starter Plan)
- **Plan Price**: (e.g., ₹19,999)
- **Plan Delivery Time**: (e.g., 5 Days)
- **Features List**:
  - [ ] (Feature 1, e.g., Custom Chatbot UI)
  - [ ] (Feature 2, e.g., Standard Knowledge Base)
  - [ ] (Feature 3, e.g., Email Integration)
  - [ ] (Feature 4, e.g., 15 Days Support)
- **Button Text**: (e.g., Choose Starter)
- **Is Popular Plan**: (Yes / No)

#### Plan 2: Business
- **Plan Name**: (e.g., Business Plan)
- **Plan Price**: (e.g., ₹39,999)
- **Plan Delivery Time**: (e.g., 10 Days)
- **Features List**:
  - [ ] (Feature 1, e.g., Everything in Starter)
  - [ ] (Feature 2, e.g., WhatsApp Integration)
  - [ ] (Feature 3, e.g., Database Sync & RAG)
  - [ ] (Feature 4, e.g., Admin Panel Analytics)
- **Button Text**: (e.g., Choose Business)
- **Is Popular Plan**: (Yes / No)

#### Plan 3: Custom
- **Plan Name**: (e.g., Custom Solution)
- **Plan Price**: (e.g., Custom Quote)
- **Plan Delivery Time**: (e.g., 15-20 Days)
- **Features List**:
  - [ ] (Feature 1, e.g., Voice AI support)
  - [ ] (Feature 2, e.g., Multi-channel deployment)
  - [ ] (Feature 3, e.g., Custom APIs & Integrations)
  - [ ] (Feature 4, e.g., Priority 24/7 Support)
- **Button Text**: (e.g., Request Quote)
- **Is Popular Plan**: (Yes / No)

---

### [DETAILED FEATURES]
*(List the key highlights of this service. Each feature needs an Icon, Title, and Description)*

- **Feature 1**:
  - **Icon**: (Emoji or icon name, e.g., ⚡)
  - **Title**: (e.g., Ultra Fast Response)
  - **Description**: (e.g., Sub-second query times with cached memory)
  
- **Feature 2**:
  - **Icon**: (Emoji or icon name, e.g., 🔒)
  - **Title**: (e.g., Secure Architecture)
  - **Description**: (e.g., Full encryption for user conversations and databases)

- **Feature 3**:
  - **Icon**: (Emoji or icon name, e.g., 📈)
  - **Title**: (e.g., Business Analytics)
  - **Description**: (e.g., Clear insights of chatbot interactions and leads)

---

### [BENEFITS]
*(List what business goals are achieved by choosing this service. Each benefit needs an Icon, Title, and Description)*

- **Benefit 1**:
  - **Icon**: (e.g., ⏳)
  - **Title**: (e.g., Save Time)
  - **Description**: (e.g., Automate 80% of customer support queries)
  
- **Benefit 2**:
  - **Icon**: (e.g., 💰)
  - **Title**: (e.g., Higher Conversion)
  - **Description**: (e.g., Convert website visitors with dynamic lead capturing)

---

### [DEVELOPMENT PROCESS]
*(Describe the steps from start to launch. Each step needs an Icon, Title, and Description)*

- **Step 1**:
  - **Icon**: (e.g., 1)
  - **Title**: (e.g., Discovery Call)
  - **Description**: (e.g., Discussing business needs and chatbot integration scope)

- **Step 2**:
  - **Icon**: (e.g., 2)
  - **Title**: (e.g., Model Fine-Tuning)
  - **Description**: (e.g., Training the AI model on your company documentations and database)

- **Step 3**:
  - **Icon**: (e.g., 3)
  - **Title**: (e.g., Seamless Deployment)
  - **Description**: (e.g., Embedding the chatbot widget on your site and testing)

---

### [TECHNOLOGY STACK]
*(List the technologies used in this service)*

- **Frontend Tech**: (e.g., React, Next.js, Tailwind CSS)
- **Backend/AI Tech**: (e.g., Python, LangChain, FastAPI, Groq)
- **Database Tech**: (e.g., Supabase, PostgreSQL, Redis)

---

### [FAQS]
*(List frequently asked questions and their answers)*

- **FAQ 1**:
  - **Question**: (e.g., Will it work on my existing WordPress website?)
  - **Answer**: (e.g., Yes, the chatbot is responsive and can be embedded as a simple script widget on any platform including WordPress, Shopify, and custom React sites.)

- **FAQ 2**:
  - **Question**: (e.g., How do we update its database?)
  - **Answer**: (e.g., You can manage all knowledge sources from the custom admin dashboard anytime without touching code.)

---

### [SEO & METADATA]
- **SEO Title**: (e.g., Custom AI Chatbot Development Services | Ganesh Raut)
- **SEO Description**: (e.g., Integrate smart, conversational AI chatbots on your website to automate support and capture leads.)
- **SEO Keywords**: (e.g., ai chatbot, chatbot developer, nextjs chatbot, automated customer support)
`;
