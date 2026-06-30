'use client';

import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  FileCode, Plus, Pencil, Trash2, Search, Loader2, BookOpen,
  FileCheck, ScrollText, AlertTriangle, ExternalLink
} from 'lucide-react';
import DocumentEditor from './DocumentEditor';

interface CmsPanelProps {
  apiFetch: (url: string, options?: RequestInit) => Promise<any>;
}

export default function CmsPanel({ apiFetch }: CmsPanelProps) {
  const { toast } = useToast();
  const [documents, setDocuments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTypeTab, setActiveTypeTab] = useState<'page' | 'blog'>('page');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Editor view states
  const [isEditing, setIsEditing] = useState(false);
  const [editingDocId, setEditingDocId] = useState<string | undefined>(undefined);
  const [editingDocType, setEditingDocType] = useState<'page' | 'blog'>('page');

  // Creation dialog
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newType, setNewType] = useState<'page' | 'blog'>('page');
  const [creating, setCreating] = useState(false);

  // Delete dialog
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchDocuments = async () => {
    setLoading(true);
    try {
      const data = await apiFetch(`/api/admin/cms/documents?type=${activeTypeTab}`);
      setDocuments(data || []);
    } catch (err: any) {
      toast({ title: 'Error', description: err.message || 'Failed to load documents list', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, [activeTypeTab]);

  const handleOpenCreateDialog = () => {
    setNewTitle('');
    setNewType(activeTypeTab);
    setCreateDialogOpen(true);
  };

  const handleCreateDocument = async () => {
    if (!newTitle.trim()) return;
    setCreating(true);
    try {
      const created = await apiFetch('/api/admin/cms/documents', {
        method: 'POST',
        body: JSON.stringify({
          title: newTitle,
          type: newType,
          content: `# ${newTitle}\n\nStart drafting your content...`,
          status: 'draft',
        })
      });
      setCreateDialogOpen(false);
      toast({ title: 'Created', description: 'Document created successfully!' });
      // Instantly open in editor
      setEditingDocId(created.id);
      setEditingDocType(created.type);
      setIsEditing(true);
    } catch (err: any) {
      toast({ title: 'Error', description: err.message || 'Failed to create document', variant: 'destructive' });
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      await apiFetch(`/api/admin/cms/documents/${deleteId}`, { method: 'DELETE' });
      toast({ title: 'Deleted', description: 'Document deleted successfully!' });
      setDeleteId(null);
      fetchDocuments();
    } catch (err: any) {
      toast({ title: 'Error', description: err.message || 'Failed to delete document', variant: 'destructive' });
    } finally {
      setDeleting(false);
    }
  };

  const filteredDocs = documents.filter(doc =>
    doc.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    doc.slug?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // If in editor view, mount editor
  if (isEditing) {
    return (
      <div className="bg-slate-900/50 rounded-2xl border border-white/10 p-6 min-h-[600px]">
        <DocumentEditor
          documentId={editingDocId}
          type={editingDocType}
          apiFetch={apiFetch}
          onClose={() => {
            setIsEditing(false);
            setEditingDocId(undefined);
            fetchDocuments();
          }}
          onSaved={() => {
            setIsEditing(false);
            setEditingDocId(undefined);
            fetchDocuments();
          }}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Area */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            <FileCode className="w-6 h-6 text-violet-400" />
            Unified Page & Blog CMS
          </h2>
          <p className="text-sm text-slate-400">
            Draft, edit version-history, optimize SEO, and publish legal pages or blog posts
          </p>
        </div>

        <Button
          onClick={handleOpenCreateDialog}
          className="bg-gradient-to-r from-violet-500 to-cyan-500 text-white hover:from-violet-600 hover:to-cyan-600 font-semibold"
        >
          <Plus className="w-4 h-4 mr-2" />
          Create Content Page
        </Button>
      </div>

      {/* Navigation and Search Controls */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-slate-900/20 p-3 rounded-xl border border-white/5">
        {/* Toggle between static/legal pages vs blogs */}
        <div className="flex bg-slate-950/40 p-1 rounded-lg border border-white/5">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setActiveTypeTab('page')}
            className={`text-xs px-4 py-1.5 gap-1.5 rounded-md transition-all ${
              activeTypeTab === 'page' ? 'bg-white/10 text-white font-semibold' : 'text-slate-400 hover:text-white'
            }`}
          >
            <ScrollText className="w-3.5 h-3.5" />
            Legal & Static Pages
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setActiveTypeTab('blog')}
            className={`text-xs px-4 py-1.5 gap-1.5 rounded-md transition-all ${
              activeTypeTab === 'blog' ? 'bg-white/10 text-white font-semibold' : 'text-slate-400 hover:text-white'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            Blog Posts
          </Button>
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <Input
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search pages or slugs..."
            className="pl-9 bg-slate-950/40 border-white/10 text-white text-xs placeholder:text-slate-500 focus-visible:ring-violet-500 h-9"
          />
        </div>
      </div>

      {/* Listing Content */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-violet-500" />
          <span className="text-slate-400 text-xs">Loading CMS database documents...</span>
        </div>
      ) : filteredDocs.length === 0 ? (
        <Card className="glass-card border-white/5 bg-slate-900/10 p-12 text-center flex flex-col items-center justify-center">
          <FileCheck className="w-12 h-12 text-slate-400 opacity-40 mb-3 animate-pulse" />
          <h4 className="text-sm font-bold text-white">No pages found</h4>
          <p className="text-xs text-slate-400 mt-1 max-w-sm leading-relaxed">
            {searchQuery ? 'No documents matched your search query.' : `You haven't created any ${activeTypeTab === 'page' ? 'legal pages' : 'blog posts'} yet.`}
          </p>
          {!searchQuery && (
            <Button size="sm" onClick={handleOpenCreateDialog} className="mt-4 bg-white/5 border border-white/10 text-white hover:bg-white/10">
              Create one now
            </Button>
          )}
        </Card>
      ) : (
        <div className="glass-card border border-white/10 rounded-2xl overflow-hidden bg-slate-900/10">
          <Table>
            <TableHeader className="bg-slate-950/30">
              <TableRow className="border-white/5 hover:bg-transparent">
                <TableHead className="text-slate-300 font-semibold text-xs">Title & Slug</TableHead>
                <TableHead className="text-slate-300 font-semibold text-xs text-center">Version</TableHead>
                <TableHead className="text-slate-300 font-semibold text-xs text-center">Status</TableHead>
                <TableHead className="text-slate-300 font-semibold text-xs">Category</TableHead>
                <TableHead className="text-slate-300 font-semibold text-xs">Last Updated</TableHead>
                <TableHead className="text-slate-300 font-semibold text-xs text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredDocs.map(doc => (
                <TableRow key={doc.id} className="border-white/5 hover:bg-white/[0.02] text-xs text-slate-300">
                  <TableCell className="font-semibold text-white">
                    <div className="flex flex-col">
                      <span>{doc.title}</span>
                      <span className="text-[10px] font-mono text-cyan-400 mt-0.5">/{doc.slug}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-center">
                    <Badge variant="outline" className="bg-white/5 border-white/10 font-mono text-[10px]">
                      v{doc.version}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-center">
                    <Badge className={
                      doc.status === 'published'
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-semibold text-[10px]'
                        : 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20 font-semibold text-[10px]'
                    }>
                      {doc.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-slate-400">{doc.category || 'N/A'}</TableCell>
                  <TableCell className="text-slate-400">
                    {new Date(doc.updatedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1.5">
                      {doc.status === 'published' && (
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => {
                            const url = doc.type === 'blog' ? `/blog/${doc.slug}` : `/${doc.slug === 'privacy-policy' ? 'privacy' : doc.slug === 'terms-conditions' ? 'terms' : doc.slug}`;
                            window.open(url, '_blank');
                          }}
                          className="h-8 w-8 text-slate-400 hover:text-white"
                          title="View Live Page"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </Button>
                      )}
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => {
                          setEditingDocId(doc.id);
                          setEditingDocType(doc.type);
                          setIsEditing(true);
                        }}
                        className="h-8 w-8 text-cyan-400 hover:text-cyan-300 hover:bg-cyan-500/10"
                        title="Edit Page"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => setDeleteId(doc.id)}
                        className="h-8 w-8 text-rose-400 hover:text-rose-300 hover:bg-rose-500/10"
                        title="Delete Page"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {/* Creation Modal */}
      <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
        <DialogContent className="bg-slate-900 border-white/10 text-white">
          <DialogHeader>
            <DialogTitle>Create Dynamic Content Page</DialogTitle>
            <DialogDescription className="text-slate-400">
              Initialize a new dynamic legal page or blog post.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 my-2">
            <div className="space-y-2">
              <label className="text-slate-300 text-xs">Page Type</label>
              <Select value={newType} onValueChange={(v: any) => setNewType(v)}>
                <SelectTrigger className="bg-slate-950 border-white/10 text-white">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent className="bg-slate-950 border-white/10 text-white">
                  <SelectItem value="page">Legal & Static Page (Privacy/Terms)</SelectItem>
                  <SelectItem value="blog">Dynamic Blog Post</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-slate-300 text-xs">Document Title</label>
              <Input
                value={newTitle}
                onChange={e => setNewTitle(e.target.value)}
                placeholder="e.g. Terms of Service"
                className="bg-slate-950 border-white/10 text-white"
                autoFocus
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="ghost" onClick={() => setCreateDialogOpen(false)} disabled={creating}>
              Cancel
            </Button>
            <Button
              onClick={handleCreateDocument}
              disabled={creating || !newTitle.trim()}
              className="bg-gradient-to-r from-violet-500 to-cyan-500 text-white hover:from-violet-600 hover:to-cyan-600"
            >
              {creating ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Plus className="w-4 h-4 mr-2" />}
              Create Document
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Alert Dialog */}
      <Dialog open={deleteId !== null} onOpenChange={open => !open && setDeleteId(null)}>
        <DialogContent className="bg-slate-900 border-white/10 text-white">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-rose-400">
              <AlertTriangle className="w-5 h-5" />
              Confirm Deletion
            </DialogTitle>
            <DialogDescription className="text-slate-400">
              Are you absolutely sure you want to delete this document? This will permanently delete the page and all of its historical revisions from the database. This action cannot be undone.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter className="gap-2">
            <Button variant="ghost" onClick={() => setDeleteId(null)} disabled={deleting}>
              Cancel
            </Button>
            <Button
              onClick={handleDelete}
              disabled={deleting}
              className="bg-rose-600 hover:bg-rose-700 text-white font-semibold"
            >
              {deleting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Trash2 className="w-4 h-4 mr-2" />}
              Delete Document
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
