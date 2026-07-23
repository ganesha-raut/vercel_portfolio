'use client';

import { useState, useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import {
  Save, X, Check, Copy, FileDown, Loader2, Bot, Sparkles, History,
  Settings as SettingsIcon, FileText, SearchCode, Eye, Columns2, AlertCircle
} from 'lucide-react';

interface DocumentEditorProps {
  documentId?: string; // if undefined, we are creating
  type: 'page' | 'blog';
  apiFetch: (url: string, options?: RequestInit) => Promise<any>;
  onClose: () => void;
  onSaved: () => void;
}

interface DocumentFormData {
  title: string;
  slug: string;
  content: string;
  status: string;
  version: string;
  excerpt: string;
  coverImage: string;
  category: string;
  tags: string;
  author: string;
  featured: boolean;
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string;
  seoCanonical: string;
  seoOgImage: string;
}

const defaultData = (type: 'page' | 'blog'): DocumentFormData => ({
  title: '',
  slug: '',
  content: '',
  status: 'draft',
  version: '1.0',
  excerpt: '',
  coverImage: '',
  category: type === 'blog' ? 'Tech' : '',
  tags: '[]',
  author: 'Ganesh Raut',
  featured: false,
  seoTitle: '',
  seoDescription: '',
  seoKeywords: '',
  seoCanonical: '',
  seoOgImage: '',
});

export default function DocumentEditor({ documentId, type, apiFetch, onClose, onSaved }: DocumentEditorProps) {
  const { toast } = useToast();
  const [data, setData] = useState<DocumentFormData>(defaultData(type));
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [activeSubTab, setActiveSubTab] = useState<'edit' | 'settings' | 'seo' | 'ai' | 'history'>('edit');
  const [showPreviewOnly, setShowPreviewOnly] = useState(false);
  const [versions, setVersions] = useState<any[]>([]);

  // AI states
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  
  // Autosave setup
  const autosaveTimer = useRef<NodeJS.Timeout | null>(null);
  const isInitialMount = useRef(true);

  // Load document details if editing
  useEffect(() => {
    if (!documentId) return;
    setLoading(true);
    apiFetch(`/api/admin/cms/documents/${documentId}`)
      .then(doc => {
        setData({
          title: doc.title || '',
          slug: doc.slug || '',
          content: doc.content || '',
          status: doc.status || 'draft',
          version: doc.version || '1.0',
          excerpt: doc.excerpt || '',
          coverImage: doc.coverImage || '',
          category: doc.category || '',
          tags: doc.tags || '[]',
          author: doc.author || 'Ganesh Raut',
          featured: !!doc.featured,
          seoTitle: doc.seoTitle || '',
          seoDescription: doc.seoDescription || '',
          seoKeywords: doc.seoKeywords || '',
          seoCanonical: doc.seoCanonical || '',
          seoOgImage: doc.seoOgImage || '',
        });
        setVersions(doc.versions || []);
      })
      .catch(err => {
        toast({ title: 'Error', description: err.message || 'Failed to load document details', variant: 'destructive' });
      })
      .finally(() => {
        setLoading(false);
        isInitialMount.current = false;
      });
  }, [documentId, apiFetch, toast]);

  // Handle autosave
  useEffect(() => {
    if (!documentId || isInitialMount.current) return;
    
    setSaveStatus('saving');
    if (autosaveTimer.current) clearTimeout(autosaveTimer.current);

    autosaveTimer.current = setTimeout(() => {
      apiFetch(`/api/admin/cms/documents/${documentId}`, {
        method: 'PUT',
        body: JSON.stringify({ ...data, isAutosave: true }),
      })
        .then(() => setSaveStatus('saved'))
        .catch(() => setSaveStatus('error'));
    }, 2000);

    return () => {
      if (autosaveTimer.current) clearTimeout(autosaveTimer.current);
    };
  }, [data, documentId, apiFetch]);

  // Manual save (creates revision history entry)
  const handleSave = async (statusOverride?: 'draft' | 'published') => {
    setSaving(true);
    try {
      const targetStatus = statusOverride || data.status;
      const savePayload = { ...data, status: targetStatus };

      if (documentId) {
        // Save updates + trigger revision creation in backend
        const updated = await apiFetch(`/api/admin/cms/documents/${documentId}`, {
          method: 'PUT',
          body: JSON.stringify({ ...savePayload, isAutosave: false }),
        });
        setData(prev => ({ ...prev, status: targetStatus }));
        setVersions(updated.versions || []);
        toast({ title: 'Success', description: `Changes saved as ${targetStatus}!` });
      } else {
        // Create new document
        const created = await apiFetch('/api/admin/cms/documents', {
          method: 'POST',
          body: JSON.stringify(savePayload),
        });
        toast({ title: 'Success', description: `Document created and saved as ${targetStatus}!` });
        onSaved();
      }
      setSaveStatus('saved');
    } catch (err: any) {
      toast({ title: 'Error', description: err.message || 'Failed to save changes', variant: 'destructive' });
      setSaveStatus('error');
    } finally {
      setSaving(false);
    }
  };

  // Restore revision
  const handleRestoreVersion = async (versionId: string) => {
    if (!confirm('Are you sure you want to restore this older version? Your current draft will be saved to history first.')) return;
    setSaving(true);
    try {
      const restored = await apiFetch(`/api/admin/cms/documents/${documentId}/restore`, {
        method: 'POST',
        body: JSON.stringify({ versionId }),
      });
      setData({
        title: restored.title || '',
        slug: restored.slug || '',
        content: restored.content || '',
        status: restored.status || 'draft',
        version: restored.version || '1.0',
        excerpt: restored.excerpt || '',
        coverImage: restored.coverImage || '',
        category: restored.category || '',
        tags: restored.tags || '[]',
        author: restored.author || 'Ganesh Raut',
        featured: !!restored.featured,
        seoTitle: restored.seoTitle || '',
        seoDescription: restored.seoDescription || '',
        seoKeywords: restored.seoKeywords || '',
        seoCanonical: restored.seoCanonical || '',
        seoOgImage: restored.seoOgImage || '',
      });
      // Fetch details again to refresh history list
      const updated = await apiFetch(`/api/admin/cms/documents/${documentId}`);
      setVersions(updated.versions || []);
      toast({ title: 'Success', description: 'Restored successfully!' });
    } catch (err: any) {
      toast({ title: 'Error', description: err.message || 'Restore failed', variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  // AI Helpers
  const triggerAiAction = async (action: string) => {
    setAiLoading(true);
    try {
      const res = await apiFetch('/api/admin/cms/ai-helper', {
        method: 'POST',
        body: JSON.stringify({
          action,
          content: data.content,
          contextPrompt: aiPrompt,
        }),
      });

      if (action === 'seo-optimize') {
        try {
          const parsed = JSON.parse(res.output);
          setData(prev => ({
            ...prev,
            seoTitle: parsed.seoTitle || prev.seoTitle,
            seoDescription: parsed.seoDescription || prev.seoDescription,
          }));
          toast({ title: 'SEO Optimized', description: 'Updated SEO title and meta description!' });
        } catch {
          toast({ title: 'Failed to Parse', description: 'AI generated output but could not apply formatting. Output: ' + res.output.substring(0, 100) });
        }
      } else {
        // Replace or append content depending on action
        if (action === 'faq') {
          setData(prev => ({ ...prev, content: `${prev.content}\n\n## Frequently Asked Questions\n\n${res.output}` }));
          toast({ title: 'FAQs Appended', description: 'Added H3 FAQ section at the end of page!' });
        } else if (action === 'schema') {
          setData(prev => ({ ...prev, seoKeywords: `${prev.seoKeywords ? prev.seoKeywords + ', ' : ''}Structured Schema Available` }));
          alert(`Copy and paste this Schema into your SEO config:\n\n${res.output}`);
        } else {
          // Improve / Grammar / Blog writer replaces current selection or appends
          setData(prev => ({ ...prev, content: res.output }));
          toast({ title: 'Content Rewritten', description: 'Content successfully updated by AI!' });
        }
      }
      setAiPrompt('');
    } catch (err: any) {
      toast({ title: 'AI Error', description: err.message || 'AI action failed', variant: 'destructive' });
    } finally {
      setAiLoading(false);
    }
  };

  // Utility Actions
  const handleCopyMarkdown = () => {
    navigator.clipboard.writeText(data.content);
    toast({ title: 'Copied', description: 'Markdown copied to clipboard!' });
  };

  const handleExportMarkdown = () => {
    const element = document.createElement("a");
    const file = new Blob([data.content], { type: 'text/markdown;charset=utf-8' });
    element.href = URL.createObjectURL(file);
    element.download = `${data.slug || 'document'}.md`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
    toast({ title: 'Exported', description: 'Downloaded Markdown document file!' });
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
        <p className="text-sm text-slate-400">Loading document workspace...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Editor Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-white">
              {documentId ? `Edit ${type === 'blog' ? 'Blog Post' : 'Legal Page'}` : `Create ${type === 'blog' ? 'Blog Post' : 'Legal Page'}`}
            </h2>
            <Badge variant="outline" className="text-xs uppercase bg-white/5 border-white/10">
              {type}
            </Badge>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            {documentId ? `CMS ID: ${documentId}` : 'Build dynamic, search-optimized pages'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Save Status Indicators */}
          {documentId && (
            <div className="hidden sm:flex items-center mr-2 text-xs text-slate-400">
              {saveStatus === 'saving' && (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-cyan-400 mr-1.5" />
                  Saving draft...
                </>
              )}
              {saveStatus === 'saved' && (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400 mr-1.5" />
                  Draft auto-saved
                </>
              )}
              {saveStatus === 'error' && (
                <>
                  <AlertCircle className="w-3.5 h-3.5 text-rose-400 mr-1.5" />
                  Auto-save failed
                </>
              )}
            </div>
          )}

          <Button variant="ghost" onClick={onClose} disabled={saving} className="text-slate-400 hover:text-white">
            <X className="w-4 h-4 mr-2" />
            Cancel
          </Button>

          <Button
            onClick={() => handleSave('draft')}
            disabled={saving || !data.title}
            variant="outline"
            className="border-white/10 bg-slate-950/40 text-slate-300 hover:bg-white/5 hover:text-white font-semibold"
          >
            <FileText className="w-4 h-4 mr-2" />
            Save as Draft
          </Button>

          <Button
            onClick={() => handleSave('published')}
            disabled={saving || !data.title}
            className="bg-gradient-to-r from-emerald-500 to-teal-500 text-white hover:from-emerald-600 hover:to-teal-600 font-semibold"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
            Save &amp; Publish
          </Button>
        </div>
      </div>

      {/* Editor Split View Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-[600px]">
        {/* Editor Config & Settings Panel */}
        <div className={`space-y-4 ${showPreviewOnly ? 'hidden' : 'lg:col-span-6'}`}>
          {/* Sub Navigation */}
          <div className="flex border-b border-white/5 pb-2 gap-1 overflow-x-auto">
            {[
              { id: 'edit', label: 'Write', icon: FileText },
              { id: 'settings', label: 'Settings', icon: SettingsIcon },
              { id: 'seo', label: 'SEO Config', icon: SearchCode },
              { id: 'ai', label: 'AI Assistant', icon: Bot },
              documentId && { id: 'history', label: 'History', icon: History }
            ].filter(Boolean).map((tab: any) => (
              <Button
                key={tab.id}
                variant="ghost"
                size="sm"
                onClick={() => setActiveSubTab(tab.id)}
                className={`text-xs px-3 py-1.5 gap-1.5 rounded-lg transition-all ${
                  activeSubTab === tab.id ? 'bg-white/10 text-white font-semibold' : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <tab.icon className="w-3.5 h-3.5" />
                {tab.label}
              </Button>
            ))}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowPreviewOnly(!showPreviewOnly)}
              className="lg:hidden ml-auto text-xs text-cyan-400 hover:text-cyan-300 gap-1.5"
            >
              <Eye className="w-3.5 h-3.5" />
              Preview Only
            </Button>
          </div>

          {/* EDIT PANEL */}
          {activeSubTab === 'edit' && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title" className="text-slate-300 text-xs">Document Title</Label>
                <Input
                  id="title"
                  value={data.title}
                  onChange={e => {
                    const title = e.target.value;
                    setData(prev => ({
                      ...prev,
                      title,
                      slug: prev.slug ? prev.slug : title.toLowerCase().replace(/\s+/g, '-').replace(/[^\w\-]+/g, '')
                    }));
                  }}
                  placeholder="e.g. Privacy Policy or Building Agentic Workflows"
                  className="bg-slate-900/50 border-white/10 text-white focus-visible:ring-emerald-500"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="content" className="text-slate-300 text-xs">Markdown Content</Label>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="sm" onClick={handleCopyMarkdown} className="text-slate-400 hover:text-white text-[10px] h-7 px-2">
                      <Copy className="w-3 h-3 mr-1" /> Copy MD
                    </Button>
                    <Button variant="ghost" size="sm" onClick={handleExportMarkdown} className="text-slate-400 hover:text-white text-[10px] h-7 px-2">
                      <FileDown className="w-3 h-3 mr-1" /> Export .md
                    </Button>
                  </div>
                </div>
                <Textarea
                  id="content"
                  rows={20}
                  value={data.content}
                  onChange={e => setData(prev => ({ ...prev, content: e.target.value }))}
                  placeholder="# Write your Markdown content here..."
                  className="bg-slate-900/40 border-white/10 text-white font-mono text-xs focus-visible:ring-emerald-500 leading-relaxed resize-y min-h-[400px]"
                />
              </div>
            </div>
          )}

          {/* SETTINGS PANEL */}
          {activeSubTab === 'settings' && (
            <Card className="bg-slate-900/20 border-white/5 p-4 space-y-4 text-white">
              <h3 className="text-sm font-bold text-white border-b border-white/5 pb-2">Document settings</h3>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="version" className="text-slate-300 text-xs">Document Version</Label>
                  <Input
                    id="version"
                    value={data.version}
                    onChange={e => setData(prev => ({ ...prev, version: e.target.value }))}
                    placeholder="v1.0"
                    className="bg-slate-900/50 border-white/10"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="author" className="text-slate-300 text-xs">Author / Organization</Label>
                  <Input
                    id="author"
                    value={data.author}
                    onChange={e => setData(prev => ({ ...prev, author: e.target.value }))}
                    placeholder="Ganesh Raut"
                    className="bg-slate-900/50 border-white/10"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="slug" className="text-slate-300 text-xs">Slug</Label>
                  <Input
                    id="slug"
                    value={data.slug}
                    onChange={e => setData(prev => ({ ...prev, slug: e.target.value.toLowerCase().replace(/\s+/g, '-') }))}
                    placeholder="privacy-policy"
                    className="bg-slate-900/50 border-white/10 font-mono text-xs text-cyan-400"
                  />
                </div>
                {type === 'blog' && (
                  <div className="space-y-2">
                    <Label htmlFor="category" className="text-slate-300 text-xs">Category</Label>
                    <Input
                      id="category"
                      value={data.category}
                      onChange={e => setData(prev => ({ ...prev, category: e.target.value }))}
                      placeholder="e.g. AI, Full Stack, Legal"
                      className="bg-slate-900/50 border-white/10"
                    />
                  </div>
                )}
              </div>

              {type === 'blog' && (
                <div className="space-y-2">
                  <Label htmlFor="coverImage" className="text-slate-300 text-xs">Cover Image URL</Label>
                  <Input
                    id="coverImage"
                    value={data.coverImage}
                    onChange={e => setData(prev => ({ ...prev, coverImage: e.target.value, seoOgImage: e.target.value }))}
                    placeholder="https://images.unsplash.com/..."
                    className="bg-slate-900/50 border-white/10"
                  />
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="excerpt" className="text-slate-300 text-xs">Short Excerpt / Summary</Label>
                <Textarea
                  id="excerpt"
                  rows={3}
                  value={data.excerpt}
                  onChange={e => setData(prev => ({ ...prev, excerpt: e.target.value, seoDescription: prev.seoDescription ? prev.seoDescription : e.target.value }))}
                  placeholder="Write a brief, 2-3 sentence overview of this document..."
                  className="bg-slate-900/50 border-white/10 text-xs text-slate-300"
                />
              </div>

              <div className="flex flex-col sm:flex-row gap-4 justify-between border-t border-white/5 pt-4">
                <div className="flex items-center space-x-2">
                  <Switch
                    id="status-publish"
                    checked={data.status === 'published'}
                    onCheckedChange={checked => setData(prev => ({ ...prev, status: checked ? 'published' : 'draft' }))}
                  />
                  <Label htmlFor="status-publish" className="text-slate-300 text-xs">
                    Publish immediately (users will see this page live)
                  </Label>
                </div>
                {type === 'blog' && (
                  <div className="flex items-center space-x-2">
                    <Switch
                      id="featured"
                      checked={data.featured}
                      onCheckedChange={checked => setData(prev => ({ ...prev, featured: checked }))}
                    />
                    <Label htmlFor="featured" className="text-slate-300 text-xs">
                      Featured Post
                    </Label>
                  </div>
                )}
              </div>
            </Card>
          )}

          {/* SEO PANEL */}
          {activeSubTab === 'seo' && (
            <Card className="bg-slate-900/20 border-white/5 p-4 space-y-4 text-white">
              <h3 className="text-sm font-bold text-white border-b border-white/5 pb-2">Search Engine Optimization</h3>

              <div className="space-y-2">
                <Label htmlFor="seoTitle" className="text-slate-300 text-xs">SEO Title (Max 60 chars)</Label>
                <Input
                  id="seoTitle"
                  value={data.seoTitle}
                  onChange={e => setData(prev => ({ ...prev, seoTitle: e.target.value.substring(0, 60) }))}
                  placeholder="e.g. Privacy Policy | Ganesh Raut Portfolio"
                  className="bg-slate-900/50 border-white/10 text-xs"
                />
                <span className="text-[10px] text-slate-400 flex justify-end">{data.seoTitle.length}/60 chars</span>
              </div>

              <div className="space-y-2">
                <Label htmlFor="seoDescription" className="text-slate-300 text-xs">SEO Meta Description (Max 160 chars)</Label>
                <Textarea
                  id="seoDescription"
                  rows={3}
                  value={data.seoDescription}
                  onChange={e => setData(prev => ({ ...prev, seoDescription: e.target.value.substring(0, 160) }))}
                  placeholder="Write a clear meta description summarizing the page contents..."
                  className="bg-slate-900/50 border-white/10 text-xs"
                />
                <span className="text-[10px] text-slate-400 flex justify-end">{data.seoDescription.length}/160 chars</span>
              </div>

              <div className="space-y-2">
                <Label htmlFor="seoKeywords" className="text-slate-300 text-xs">SEO Keywords (comma separated)</Label>
                <Input
                  id="seoKeywords"
                  value={data.seoKeywords}
                  onChange={e => setData(prev => ({ ...prev, seoKeywords: e.target.value }))}
                  placeholder="e.g. privacy, policy, portfolio, ganesh raut"
                  className="bg-slate-900/50 border-white/10 text-xs"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="seoCanonical" className="text-slate-300 text-xs">Canonical URL (Optional override)</Label>
                <Input
                  id="seoCanonical"
                  value={data.seoCanonical}
                  onChange={e => setData(prev => ({ ...prev, seoCanonical: e.target.value }))}
                  placeholder="https://ganesharaut.in/privacy"
                  className="bg-slate-900/50 border-white/10 text-xs"
                />
              </div>
            </Card>
          )}

          {/* AI ASSISTANT PANEL */}
          {activeSubTab === 'ai' && (
            <Card className="bg-slate-900/20 border-white/5 p-4 space-y-4 text-white">
              <div className="flex items-center gap-2 border-b border-white/5 pb-2 mb-2">
                <Bot className="w-5 h-5 text-cyan-400" />
                <h3 className="text-sm font-bold text-white">Gemini/Llama AI Writer Helper</h3>
              </div>

              <div className="space-y-2">
                <Label htmlFor="aiPrompt" className="text-slate-300 text-xs">Context Prompt or Topic (Optional)</Label>
                <Input
                  id="aiPrompt"
                  value={aiPrompt}
                  onChange={e => setAiPrompt(e.target.value)}
                  placeholder="e.g. Make it sound formal, expand on cookie retention, write H3 sections..."
                  className="bg-slate-900/50 border-white/10 text-xs"
                />
              </div>

              <div className="space-y-2 pt-2">
                <Label className="text-slate-300 text-xs mb-2 block">AI Quick Actions</Label>
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    onClick={() => triggerAiAction('improve')}
                    disabled={aiLoading || !data.content}
                    variant="outline"
                    className="border-white/10 hover:bg-white/10 text-xs gap-1.5 h-9"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                    AI Improve / Rewrite
                  </Button>
                  <Button
                    onClick={() => triggerAiAction('grammar')}
                    disabled={aiLoading || !data.content}
                    variant="outline"
                    className="border-white/10 hover:bg-white/10 text-xs gap-1.5 h-9"
                  >
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    AI Grammar Fix
                  </Button>
                  <Button
                    onClick={() => triggerAiAction('seo-optimize')}
                    disabled={aiLoading || !data.content}
                    variant="outline"
                    className="border-white/10 hover:bg-white/10 text-xs gap-1.5 h-9"
                  >
                    <SearchCode className="w-3.5 h-3.5 text-yellow-400" />
                    AI SEO Optimize
                  </Button>
                  <Button
                    onClick={() => triggerAiAction('faq')}
                    disabled={aiLoading || !data.content}
                    variant="outline"
                    className="border-white/10 hover:bg-white/10 text-xs gap-1.5 h-9"
                  >
                    <FileText className="w-3.5 h-3.5 text-violet-400" />
                    AI Generate FAQ
                  </Button>
                  {type === 'blog' && (
                    <Button
                      onClick={() => triggerAiAction('blog-writer')}
                      disabled={aiLoading}
                      variant="outline"
                      className="border-white/10 hover:bg-white/10 text-xs gap-1.5 h-9 col-span-2"
                    >
                      <Bot className="w-3.5 h-3.5 text-pink-400" />
                      AI Blog Content Writer (Uses prompt)
                    </Button>
                  )}
                </div>
              </div>

              {aiLoading && (
                <div className="flex items-center justify-center p-4 bg-white/5 border border-white/5 rounded-lg gap-2 text-xs text-slate-300">
                  <Loader2 className="w-4 h-4 animate-spin text-cyan-400" />
                  Generating AI suggestions... Please wait...
                </div>
              )}
            </Card>
          )}

          {/* REVISION HISTORY PANEL */}
          {activeSubTab === 'history' && (
            <Card className="bg-slate-900/20 border-white/5 p-4 space-y-4 text-white">
              <h3 className="text-sm font-bold text-white border-b border-white/5 pb-2">Version history logs</h3>

              {versions.length === 0 ? (
                <div className="text-center py-6 text-xs text-slate-400">
                  No revisions saved yet. Manual saves create historical check-points here.
                </div>
              ) : (
                <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                  {versions.map(v => (
                    <div key={v.id} className="flex items-center justify-between p-2.5 rounded-lg bg-white/5 border border-white/5 hover:bg-white/10 transition-all text-xs">
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-cyan-400">v{v.version}</span>
                          <span className="text-slate-400">by {v.author}</span>
                        </div>
                        <p className="text-[10px] text-slate-500 mt-0.5">
                          {new Date(v.createdAt).toLocaleString()}
                        </p>
                      </div>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleRestoreVersion(v.id)}
                        disabled={saving}
                        className="text-[10px] h-7 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 px-2 py-1 rounded"
                      >
                        Restore
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          )}
        </div>

        {/* Live Preview Panel */}
        <div className={`space-y-4 lg:col-span-6 ${showPreviewOnly ? 'col-span-12' : ''}`}>
          <div className="flex items-center justify-between border-b border-white/5 pb-2">
            <span className="text-xs font-bold text-slate-400 flex items-center gap-1">
              <Eye className="w-3.5 h-3.5 text-emerald-400" />
              Live rendering preview
            </span>
            {showPreviewOnly && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowPreviewOnly(false)}
                className="lg:hidden text-xs text-cyan-400 hover:text-cyan-300 gap-1.5"
              >
                <Columns2 className="w-3.5 h-3.5" />
                Show Editor
              </Button>
            )}
          </div>

          <div className="glass-card border border-white/10 rounded-2xl p-6 bg-slate-950/40 text-slate-200 overflow-y-auto max-h-[750px] min-h-[500px] prose prose-invert prose-headings:text-white prose-a:text-violet-400 prose-code:text-emerald-400 select-text">
            {data.content ? (
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                rehypePlugins={[rehypeRaw]}
                components={{
                  h1: ({ children }) => <h1 className="text-2xl font-extrabold text-white mt-0 mb-4 border-b border-white/5 pb-2">{children}</h1>,
                  h2: ({ children }) => <h2 className="text-xl font-bold text-white mt-6 mb-3">{children}</h2>,
                  h3: ({ children }) => <h3 className="text-lg font-bold text-slate-200 mt-4 mb-2">{children}</h3>,
                  p: ({ children }) => <p className="text-sm text-slate-300 leading-relaxed mb-4">{children}</p>,
                  ul: ({ children }) => <ul className="list-disc pl-5 mb-4 space-y-1.5 text-sm text-slate-300">{children}</ul>,
                  ol: ({ children }) => <ol className="list-decimal pl-5 mb-4 space-y-1.5 text-sm text-slate-300">{children}</ol>,
                  li: ({ children }) => <li className="pl-0.5">{children}</li>,
                  blockquote: ({ children }) => <blockquote className="border-l-4 border-violet-500 pl-4 py-1 italic bg-white/2 my-4 rounded">{children}</blockquote>,
                  img: ({ node, src, alt, ...rest }) => {
                    if (!src || src === "") return null;
                    return <img src={src} alt={alt || "Markdown image"} {...rest} />;
                  },
                }}
              >
                {data.content}
              </ReactMarkdown>
            ) : (
              <div className="flex flex-col items-center justify-center min-h-[400px] text-center text-slate-500 text-xs space-y-2">
                <FileText className="w-8 h-8 opacity-40 text-slate-400 animate-pulse" />
                <p>Start writing markdown on the left to see dynamic HTML rendering here.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
