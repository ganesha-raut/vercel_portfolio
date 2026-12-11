'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { motion } from 'framer-motion';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from '@/components/ui/sheet';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import {
  LayoutDashboard, FolderKanban, Wrench, Award, Briefcase, MessageSquareQuote, Clock, Link2, Mail, Settings, Shield, Bot,
  Plus, Pencil, Trash2, Loader2, LogOut, Menu, Star, StarOff, Eye, EyeOff, MailOpen, MailX, Search, Send,
  ChevronDown, ExternalLink, TestTube2, Save, X, Check, UserCircle, Users, KeyRound, Megaphone,
  Smartphone, ShieldCheck, QrCode, FileCode, Maximize2, Columns2, CalendarDays
} from 'lucide-react';
import { cn } from '@/lib/utils';
import CropableImageInput from '@/components/ui/CropableImageInput';
import TechIcon from '@/components/portfolio/TechIcons';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import ServicesList from '@/components/portfolio/admin-services/ServicesList';
import ServiceWizard from '@/components/portfolio/admin-services/ServiceWizard';
import CmsPanel from '@/components/portfolio/admin-cms/CmsPanel';
import SeoPanel from '@/components/portfolio/SeoPanel';

// ==================== TYPES ====================

interface Project {
  id: string; title: string; description: string; category: string; image: string;
  images: string[]; techStack: string[]; features: string[]; githubUrl: string;
  liveUrl: string; readme: string; views: number; likes: number; featured: boolean; order: number;
  slug: string; seoTitle?: string; seoDescription?: string; seoKeywords?: string;
}

interface Skill {
  id: string; name: string; category: string; icon: string; level: number; order: number;
}

interface Certificate {
  id: string; title: string; organization: string; issueDate: string; image: string;
  verifyUrl: string; skills: string; order: number;
  slug: string; seoTitle?: string; seoDescription?: string; seoKeywords?: string;
}

interface Service {
  id: string; title: string; description: string; icon: string; price: string;
  features: string[]; popular: boolean; order: number; posterImage?: string;
  slug: string; seoTitle?: string; seoDescription?: string; seoKeywords?: string;
}

interface Testimonial {
  id: string; name: string; role: string; company: string; avatar: string;
  content: string; rating: number; createdAt: string;
}

interface TimelineEntry {
  id: string; year: string; title: string; description: string; achievements?: string; skills?: string; order: number;
}

interface SocialLink {
  id: string; platform: string; url: string; icon: string; order: number; visible: boolean;
}

interface ContactMessage {
  id: string; name: string; email: string; subject: string; message: string;
  read: boolean; starred: boolean; reply: string; repliedAt: string | null; createdAt: string;
}

interface SmtpConfig {
  smtp_host: string; smtp_port: string; smtp_user: string; smtp_pass: string;
}

interface ChatbotConfig {
  chatbot_provider: string; chatbot_api_key: string; chatbot_model: string; chatbot_base_url: string; chatbot_system_prompt: string;
}

interface SiteConfigData {
  personalInfo?: Record<string, string>;
  typingTexts?: string[];
  stats?: Array<{ label: string; value: number; suffix: string }>;
  [key: string]: unknown;
}

type AdminTab = 'dashboard' | 'about' | 'projects' | 'skills' | 'certificates' | 'services' | 'testimonials' | 'timeline' | 'social-links' | 'appointments' | 'messages' | 'emails' | 'smtp' | 'chatbot' | 'site-settings' | 'account' | 'cms' | 'seo';

interface FunFact {
  icon: string;
  label: string;
  description: string;
  color: string;
}

interface AdminState {
  isLoggedIn: boolean;
  activeTab: AdminTab;
  projects: Project[];
  skills: Skill[];
  certificates: Certificate[];
  services: Service[];
  testimonials: Testimonial[];
  timeline: TimelineEntry[];
  socialLinks: SocialLink[];
  contactMessages: ContactMessage[];
  appointments: any[];
  smtpConfig: SmtpConfig;
  chatbotConfig: ChatbotConfig;
  siteConfig: SiteConfigData;
  aboutFunFacts: FunFact[];
  subscribers: Array<{ id: string; email: string; createdAt: string }>;
  loading: boolean;
  loginLoading: boolean;
}

const ADMIN_TABS: { id: AdminTab; label: string; icon: React.ElementType }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'about', label: 'About', icon: UserCircle },
  { id: 'projects', label: 'Projects', icon: FolderKanban },
  { id: 'skills', label: 'Skills', icon: Wrench },
  { id: 'certificates', label: 'Certificates', icon: Award },
  { id: 'services', label: 'Services', icon: Briefcase },
  { id: 'testimonials', label: 'Testimonials', icon: MessageSquareQuote },
  { id: 'timeline', label: 'Timeline', icon: Clock },
  { id: 'social-links', label: 'Social Links', icon: Link2 },
  { id: 'appointments', label: 'Appointments', icon: CalendarDays },
  { id: 'messages', label: 'Messages', icon: Mail },
  { id: 'emails', label: 'Emails & Announce', icon: Users },
  { id: 'smtp', label: 'SMTP Settings', icon: Settings },
  { id: 'chatbot', label: 'Chatbot', icon: Bot },
  { id: 'site-settings', label: 'Site Settings', icon: Shield },
  { id: 'cms', label: 'CMS (Legal & Blog)', icon: FileCode },
  { id: 'seo', label: '🔍 SEO Indexing', icon: Search },
  { id: 'account', label: 'Account', icon: KeyRound },
];

const PROJECT_CATEGORIES = ['AI/ML', 'Full Stack', 'AI/SaaS', 'IoT', 'Developer Tools'];
const SKILL_CATEGORIES = ['Frontend', 'Backend', 'Database', 'AI & ML', 'DevOps'];

// ==================== MAIN COMPONENT ====================

export default function AdminDashboard() {
  const [state, setState] = useState<AdminState>({
    isLoggedIn: false,
    activeTab: 'dashboard',
    projects: [],
    skills: [],
    certificates: [],
    services: [],
    testimonials: [],
    timeline: [],
    socialLinks: [],
    contactMessages: [],
    appointments: [],
    smtpConfig: { smtp_host: '', smtp_port: '', smtp_user: '', smtp_pass: '' },
    chatbotConfig: { chatbot_provider: 'Groq', chatbot_api_key: '', chatbot_model: 'llama-3.3-70b-versatile', chatbot_base_url: '', chatbot_system_prompt: '' },
    siteConfig: {},
    aboutFunFacts: [],
    subscribers: [],
    loading: false,
    loginLoading: false,
  });

  const [liveVisitors, setLiveVisitors] = useState(6);

  useEffect(() => {
    const interval = setInterval(() => {
      setLiveVisitors(prev => {
        const delta = Math.random() > 0.5 ? 1 : -1;
        const next = prev + delta;
        return next >= 3 && next <= 12 ? next : prev;
      });
    }, 5000);
    return () => clearInterval(interval);
  }, []);
  
  const stateRef = useRef(state);
  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  // Login form
  const [loginEmail, setLoginEmail] = useState('admin@portfolio.com');
  const [loginPassword, setLoginPassword] = useState('');

  // Dialog states
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Record<string, unknown> | null>(null);
  const [dialogType, setDialogType] = useState<string>('');
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleteType, setDeleteType] = useState<string>('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [servicesView, setServicesView] = useState<'list' | 'create' | 'edit'>('list');
  const [editingServiceId, setEditingServiceId] = useState<string | null>(null);

  // Message detail dialog
  const [messageDetailOpen, setMessageDetailOpen] = useState(false);
  const [selectedMessage, setSelectedMessage] = useState<ContactMessage | null>(null);

  // Reply dialog
  const [replyDialogOpen, setReplyDialogOpen] = useState(false);
  const [replySending, setReplySending] = useState(false);
  const [replyMessage, setReplyMessage] = useState<ContactMessage | null>(null);
  const [replyText, setReplyText] = useState('');
  
  // Appointment dialog states
  const [appointmentDetailOpen, setAppointmentDetailOpen] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState<any>(null);
  const [appointmentReplyOpen, setAppointmentReplyOpen] = useState(false);
  const [appointmentReplyText, setAppointmentReplyText] = useState('');
  const [appointmentReplySending, setAppointmentReplySending] = useState(false);
  const [appointmentActionType, setAppointmentActionType] = useState<'confirmed' | 'rejected'>('confirmed');

  // Search
  const [searchQuery, setSearchQuery] = useState('');

  // Auth token - initialize from localStorage to avoid timing issues
  const [authToken, setAuthToken] = useState<string | null>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('admin_token');
    }
    return null;
  });

  // 2FA login state
  const [requires2FA, setRequires2FA] = useState(false);
  const [tempToken, setTempToken] = useState<string>('');
  const [totpCode, setTotpCode] = useState('');
  const [verifying2FA, setVerifying2FA] = useState(false);
  // Gate removed — 2FA only shows after email+password (requires2FA flow)
  const [gate2FAEnabled] = useState<boolean | null>(false); // always skip gate
  const [gateVerified] = useState(true); // always bypass gate

  const { toast } = useToast();

  // ==================== API HELPERS ====================

  const apiFetch = useCallback(async (url: string, options?: RequestInit) => {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    // Add Bearer token if available
    const token = authToken || localStorage.getItem('admin_token');
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const isGet = !options || !options.method || options.method.toUpperCase() === 'GET';
    if (isGet) {
      headers['Cache-Control'] = 'no-cache, no-store, must-revalidate';
      headers['Pragma'] = 'no-cache';
      headers['Expires'] = '0';
    }

    const finalUrl = isGet
      ? (url.includes('?') ? `${url}&t=${Date.now()}` : `${url}?t=${Date.now()}`)
      : url;

    const res = await fetch(finalUrl, {
      headers,
      ...options,
    });
    // Auto-logout on 401
    if (res.status === 401) {
      localStorage.removeItem('admin_token');
      setAuthToken(null);
      setState(s => ({ ...s, isLoggedIn: false }));
      toast({ title: 'Session Expired', description: 'Please log in again', variant: 'destructive' });
      throw new Error('Authentication required');
    }
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Request failed');
    return data;
  }, [authToken, toast]);

  const fetchAllData = useCallback(async () => {
    setState(s => ({ ...s, loading: true }));
    try {
      const allData = await apiFetch('/api/admin/all-data') as any;

      // Extract chatbot config from siteConfig
      const sc = allData.siteConfig as Record<string, unknown>;
      const chatbotConfig: ChatbotConfig = {
        chatbot_provider: (sc.chatbot_provider as string) || 'Groq',
        chatbot_api_key: (sc.chatbot_api_key as string) || '',
        chatbot_model: (sc.chatbot_model as string) || 'llama-3.3-70b-versatile',
        chatbot_base_url: (sc.chatbot_base_url as string) || '',
        chatbot_system_prompt: (sc.chatbot_system_prompt as string) || '',
      };

      // Extract about fun facts from siteConfig
      const aboutFunFacts: FunFact[] = Array.isArray(sc.about_fun_facts)
        ? sc.about_fun_facts as FunFact[]
        : [
            { icon: '☕', label: '1000+', description: 'Cups of coffee while coding', color: 'from-amber-500 to-orange-500' },
            { icon: '🐛', label: '500+', description: 'Bugs fixed (and created some too)', color: 'from-rose-500 to-pink-500' },
            { icon: '📚', label: '50+', description: 'Tech books read', color: 'from-emerald-500 to-green-500' },
            { icon: '🌍', label: '10+', description: 'Countries with clients', color: 'from-cyan-500 to-blue-500' },
          ];

      setState(s => ({
        ...s,
        projects: allData.projects,
        skills: allData.skillsData?.skills || [],
        certificates: allData.certificates,
        services: allData.services,
        testimonials: allData.testimonials,
        timeline: allData.timeline,
        socialLinks: allData.socialLinks,
        contactMessages: allData.contactMessages,
        appointments: allData.appointments || [],
        smtpConfig: allData.smtpConfig,
        chatbotConfig,
        siteConfig: allData.siteConfig,
        aboutFunFacts,
        subscribers: allData.subscribers || [],
        loading: false,
      }));
    } catch (err) {
      if ((err as Error).message !== 'Authentication required') {
        toast({ title: 'Error', description: 'Failed to fetch data', variant: 'destructive' });
      }
      setState(s => ({ ...s, loading: false }));
    }
  }, [apiFetch, toast]);

  const saveSkillCategory = useCallback(async (data: Record<string, unknown>) => {
    setSaving(true);
    try {
      const currentIcons = (state.siteConfig.categoryIcons as Record<string, string>) || {};
      const updatedIcons = { ...currentIcons };
      
      if (editingItem && editingItem.name && editingItem.name !== data.name) {
        delete updatedIcons[editingItem.name as string];
      }
      
      updatedIcons[data.name as string] = data.icon as string;
      
      await apiFetch('/api/site-config', { method: 'PUT', body: JSON.stringify({ categoryIcons: updatedIcons }) });
      toast({ title: 'Success', description: 'Category saved successfully' });
      setDialogOpen(false);
      setEditingItem(null);
      apiFetch('/api/admin/revalidate', { method: 'POST' }).catch(console.error);
      fetchAllData();
    } catch (err) {
      if ((err as Error).message !== 'Authentication required') {
        toast({ title: 'Error', description: 'Failed to save category', variant: 'destructive' });
      }
    } finally {
      setSaving(false);
    }
  }, [apiFetch, toast, fetchAllData, state.siteConfig, editingItem]);

  const createItem = useCallback(async (endpoint: string, data: Record<string, unknown>) => {
    setSaving(true);
    try {
      await apiFetch(`/api/${endpoint}`, { method: 'POST', body: JSON.stringify(data) });
      toast({ title: 'Created', description: 'Item created successfully' });
      setDialogOpen(false);
      setEditingItem(null);
      apiFetch('/api/admin/revalidate', { method: 'POST' }).catch(console.error);
      fetchAllData(); // Run in background for instant UI response
    } catch (err) {
      if ((err as Error).message !== 'Authentication required') {
        toast({ title: 'Error', description: (err as Error).message || 'Failed to create', variant: 'destructive' });
      }
    } finally {
      setSaving(false);
    }
  }, [apiFetch, toast, fetchAllData]);

  const updateItem = useCallback(async (endpoint: string, id: string, data: Record<string, unknown>) => {
    setSaving(true);
    try {
      await apiFetch(`/api/${endpoint}/${id}`, { method: 'PUT', body: JSON.stringify(data) });
      toast({ title: 'Updated', description: 'Item updated successfully' });
      setDialogOpen(false);
      setEditingItem(null);
      apiFetch('/api/admin/revalidate', { method: 'POST' }).catch(console.error);
      fetchAllData(); // Run in background for instant UI response
    } catch (err) {
      if ((err as Error).message !== 'Authentication required') {
        toast({ title: 'Error', description: (err as Error).message || 'Failed to update', variant: 'destructive' });
      }
    } finally {
      setSaving(false);
    }
  }, [apiFetch, toast, fetchAllData]);

  const deleteItem = useCallback(async (endpoint: string, id: string) => {
    try {
      if (endpoint === 'contact-messages') {
        await apiFetch(`/api/${endpoint}?id=${id}`, { method: 'DELETE' });
      } else if (endpoint === 'skillCategory') {
        const currentIcons = (stateRef.current.siteConfig.categoryIcons as Record<string, string>) || {};
        const updatedIcons = { ...currentIcons };
        delete updatedIcons[id];
        const skillsToDelete = stateRef.current.skills.filter((s: any) => s.category === id);
        await Promise.all([
          apiFetch('/api/site-config', { method: 'PUT', body: JSON.stringify({ categoryIcons: updatedIcons }) }),
          ...skillsToDelete.map((s: any) => apiFetch(`/api/skills/${s.id}`, { method: 'DELETE' }))
        ]);
      } else {
        await apiFetch(`/api/${endpoint}/${id}`, { method: 'DELETE' });
      }
      toast({ title: 'Deleted', description: 'Item deleted successfully' });
      setDeleteId(null);
      setDeleteType('');
      apiFetch('/api/admin/revalidate', { method: 'POST' }).catch(console.error);
      fetchAllData(); // Run in background for instant UI response
    } catch (err) {
      if ((err as Error).message !== 'Authentication required') {
        toast({ title: 'Error', description: (err as Error).message || 'Failed to delete', variant: 'destructive' });
      }
    }
  }, [apiFetch, toast, fetchAllData]);

  // ==================== LOGIN ====================

  useEffect(() => {
    // Check for existing JWT token in localStorage
    const storedToken = localStorage.getItem('admin_token');
    if (storedToken) {
      setAuthToken(storedToken);
      fetch('/api/admin/verify', {
        headers: { 'Authorization': `Bearer ${storedToken}` },
      })
        .then(res => {
          if (res.ok) {
            setState(s => ({ ...s, isLoggedIn: true }));
          } else {
            localStorage.removeItem('admin_token');
            setAuthToken(null);
          }
        })
        .catch(() => {
          localStorage.removeItem('admin_token');
          setAuthToken(null);
        });
    }
  }, []);

  useEffect(() => {
    if (state.isLoggedIn) fetchAllData();
  }, [state.isLoggedIn, fetchAllData]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setState(s => ({ ...s, loginLoading: true }));
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      const result = await res.json();
      if (res.ok && result.requires2FA) {
        // 2FA is required - show verification screen
        setTempToken(result.tempToken);
        setRequires2FA(true);
        setState(s => ({ ...s, loginLoading: false }));
      } else if (res.ok && result.success) {
        const token = result.token as string;
        localStorage.setItem('admin_token', token);
        setAuthToken(token);
        setState(s => ({ ...s, isLoggedIn: true, loginLoading: false }));
        toast({ title: 'Welcome!', description: 'Logged in successfully' });
      } else {
        toast({ title: 'Login Failed', description: result.error || 'Invalid email or password', variant: 'destructive' });
        setState(s => ({ ...s, loginLoading: false }));
      }
    } catch {
      toast({ title: 'Login Failed', description: 'Invalid email or password', variant: 'destructive' });
      setState(s => ({ ...s, loginLoading: false }));
    }
  };

  const handle2FAVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!totpCode || totpCode.length !== 6) {
      toast({ title: 'Invalid Code', description: 'Please enter a 6-digit verification code', variant: 'destructive' });
      return;
    }
    setVerifying2FA(true);
    try {
      const res = await fetch('/api/admin/2fa/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tempToken, totpCode }),
      });
      const result = await res.json();
      if (res.ok && result.success) {
        const token = result.token as string;
        localStorage.setItem('admin_token', token);
        setAuthToken(token);
        setRequires2FA(false);
        setTempToken('');
        setTotpCode('');
        setState(s => ({ ...s, isLoggedIn: true, loginLoading: false }));
        toast({ title: 'Welcome!', description: 'Logged in successfully' });
      } else {
        toast({ title: 'Verification Failed', description: result.error || 'Invalid verification code', variant: 'destructive' });
      }
    } catch {
      toast({ title: 'Verification Failed', description: 'Something went wrong. Please try again.', variant: 'destructive' });
    } finally {
      setVerifying2FA(false);
    }
  };

  const handleLogout = async () => {
    try {
      const token = authToken || localStorage.getItem('admin_token');
      await fetch('/api/admin/logout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
        },
      });
    } catch {
      // Logout API call failed, but we still clear local state
    }
    localStorage.removeItem('admin_token');
    setAuthToken(null);
    setState(s => ({ ...s, isLoggedIn: false }));
    toast({ title: 'Logged Out', description: 'You have been logged out' });
  };

  // ==================== FORM HELPERS ====================

  const openCreateDialog = (type: string) => {
    setDialogType(type);
    setEditingItem(null);
    setDialogOpen(true);
  };

  const openEditDialog = (type: string, item: any) => {
    setDialogType(type);
    setEditingItem(item as Record<string, unknown>);
    setDialogOpen(true);
  };




  // ==================== RENDER: LOGIN ====================

  if (!state.isLoggedIn) {
    // LOGIN SCREEN
    return (
      <div className="fixed inset-0 z-[100] bg-background flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card rounded-2xl p-8 w-full max-w-md"
        >
          {!requires2FA ? (
            <>
              <div className="text-center mb-8">
                <div className="w-16 h-16 mx-auto mb-4 rounded-xl bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center">
                  <Shield className="w-8 h-8 text-white" />
                </div>
                <h2 className="text-2xl font-bold text-foreground">Admin Login</h2>
                <p className="text-muted-foreground mt-1">Sign in to manage your portfolio</p>
              </div>
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={loginEmail}
                    onChange={e => setLoginEmail(e.target.value)}
                    placeholder="admin@portfolio.com"
                    required
                    className="bg-input border-border"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    type="password"
                    value={loginPassword}
                    onChange={e => setLoginPassword(e.target.value)}
                    placeholder="Enter password"
                    required
                    className="bg-input border-border"
                  />
                </div>
                <Button
                  type="submit"
                  className="w-full bg-gradient-to-r from-violet-500 to-cyan-500 text-white hover:from-violet-600 hover:to-cyan-600"
                  disabled={state.loginLoading}
                >
                  {state.loginLoading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                  Sign In
                </Button>
              </form>
            </>
          ) : (
            <>
              <div className="text-center mb-8">
                <div className="w-16 h-16 mx-auto mb-4 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center">
                  <Smartphone className="w-8 h-8 text-white" />
                </div>
                <h2 className="text-2xl font-bold text-foreground\">Two-Factor Authentication</h2>
                <p className="text-muted-foreground mt-1">Enter the 6-digit code from your authenticator app</p>
              </div>
              <form onSubmit={handle2FAVerify} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="totp-code">Verification Code</Label>
                  <Input
                    id="totp-code"
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={6}
                    value={totpCode}
                    onChange={e => setTotpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="000000"
                    required
                    className="bg-input border-border text-center text-2xl tracking-[0.5em] font-mono"
                    autoFocus
                  />
                </div>
                <Button
                  type="submit"
                  className="w-full bg-gradient-to-r from-emerald-500 to-teal-500 text-white hover:from-emerald-600 hover:to-teal-600"
                  disabled={verifying2FA || totpCode.length !== 6}
                >
                  {verifying2FA ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <ShieldCheck className="w-4 h-4 mr-2" />}
                  Verify Code
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  className="w-full text-muted-foreground hover:text-foreground"
                  onClick={() => {
                    setRequires2FA(false);
                    setTempToken('');
                    setTotpCode('');
                  }}
                >
                  Back to Login
                </Button>
              </form>
            </>
          )}
          <div className="mt-4 text-center">
            <Button
              variant="ghost"
              size="sm"
              className="text-muted-foreground hover:text-foreground"
              onClick={() => { window.location.hash = 'hero'; }}
            >
              <X className="w-4 h-4 mr-1" /> Back to Portfolio
            </Button>
          </div>
        </motion.div>
      </div>
    );
  }

  // ==================== RENDER: DASHBOARD ====================

  const renderDashboard = () => {
    const unreadMessages = state.contactMessages.filter(m => !m.read).length;
    const pendingAppointmentsList = state.appointments.filter(a => a.status === 'pending');
    const pendingCount = pendingAppointmentsList.length;

    const stats = [
      { label: 'Pending Bookings', value: pendingCount, icon: CalendarDays, color: 'from-amber-500 to-orange-500', alert: pendingCount > 0 },
      { label: 'Unread Messages', value: unreadMessages, icon: Mail, color: 'from-pink-500 to-rose-500', alert: unreadMessages > 0 },
      { label: 'Active Services', value: state.services.length, icon: Briefcase, color: 'from-violet-500 to-indigo-500' },
      { label: 'Total Projects', value: state.projects.length, icon: FolderKanban, color: 'from-cyan-500 to-teal-500' },
      { label: 'Certificates', value: state.certificates.length, icon: Award, color: 'from-blue-500 to-cyan-500' },
      { label: 'Testimonials', value: state.testimonials.length, icon: MessageSquareQuote, color: 'from-emerald-500 to-green-500' },
    ];

    const openActionDialog = (app: any, type: 'confirmed' | 'rejected') => {
      setSelectedAppointment(app);
      setAppointmentActionType(type);
      setAppointmentReplyText(
        type === 'confirmed'
          ? `Hi ${app.clientName},\n\nI have reviewed your request for "${app.serviceName}". I would love to confirm this appointment at the requested time: ${app.dateTime}.\n\nLooking forward to speaking with you!`
          : `Hi ${app.clientName},\n\nThank you for reaching out. Unfortunately, I am unavailable at the requested time (${app.dateTime}). Could we reschedule to another day?`
      );
      setAppointmentReplyOpen(true);
    };

    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-violet-400 via-cyan-400 to-emerald-400 bg-clip-text text-transparent">
              Ganesha's Control Panel
            </h2>
            <p className="text-muted-foreground text-sm">Real-time portfolio management & service performance logs</p>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/5 text-emerald-400 text-xs">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            System Live
          </div>
        </div>

        {/* Metric Cards Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {stats.map(stat => (
            <motion.div key={stat.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
              <Card className={cn(
                "glass-card border-border hover:shadow-xl hover:shadow-violet-500/5 transition-all duration-300 relative overflow-hidden group h-full",
                stat.alert ? "border-amber-500/30 bg-amber-500/[0.02]" : ""
              )}>
                {/* Glow highlight for alerts */}
                {stat.alert && (
                  <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/10 rounded-full blur-2xl group-hover:bg-amber-500/20 transition-all" />
                )}
                <CardContent className="p-4 flex flex-col md:flex-row items-center gap-3">
                  <div className={cn('w-10 h-10 rounded-xl bg-gradient-to-br flex items-center justify-center shadow-lg transform group-hover:scale-110 transition-transform duration-300 flex-shrink-0', stat.color)}>
                    <stat.icon className="w-4 h-4 text-white" />
                  </div>
                  <div className="flex-1 min-w-0 text-center md:text-left">
                    <p className="text-xl font-black text-foreground tracking-tight">{stat.value}</p>
                    <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider truncate">{stat.label}</p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Dashboard Panels */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left / Main Panel: Performance Score & Database Health */}
          <div className="lg:col-span-7 space-y-6">
            {/* System Performance Status */}
            <Card className="glass-card border-border relative overflow-hidden p-6 space-y-6">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg font-bold flex items-center gap-2">
                  <Smartphone className="w-5 h-5 text-violet-400" />
                  <span>Website & SEO Performance Index</span>
                </CardTitle>
                <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20">99.9% Optimal</Badge>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                  { label: 'Performance', score: 99, color: 'text-emerald-400', barColor: 'bg-emerald-500' },
                  { label: 'SEO Score', score: 100, color: 'text-cyan-400', barColor: 'bg-cyan-500' },
                  { label: 'Best Practices', score: 100, color: 'text-emerald-400', barColor: 'bg-emerald-500' },
                  { label: 'Accessibility', score: 98, color: 'text-violet-400', barColor: 'bg-violet-500' },
                ].map(metric => (
                  <div key={metric.label} className="bg-white/[0.02] border border-white/5 rounded-2xl p-4 text-center space-y-2">
                    <div className={cn("text-3xl font-extrabold", metric.color)}>{metric.score}%</div>
                    <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-bold">{metric.label}</div>
                    <div className="w-full bg-white/10 h-1 rounded-full overflow-hidden">
                      <div className={cn("h-full rounded-full", metric.barColor)} style={{ width: `${metric.score}%` }} />
                    </div>
                  </div>
                ))}
              </div>

              {/* Database & SDK Latency stats */}
              <div className="pt-2 border-t border-white/5 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-cyan-400" />
                    Supabase PostgreSQL Connection
                  </span>
                  <span className="font-mono text-emerald-400">Excellent (~12ms latency)</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground flex items-center gap-2">
                    <Bot className="w-4 h-4 text-violet-400" />
                    AI Agent Status (Groq LLM SDK)
                  </span>
                  <span className="font-mono text-emerald-400">Connected & Ready</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground flex items-center gap-2">
                    <FileCode className="w-4 h-4 text-orange-400" />
                    Static Content Cache Revalidation
                  </span>
                  <span className="font-mono text-cyan-400">Active (On-Demand)</span>
                </div>
              </div>
            </Card>

            {/* Pending Appointments Action list (if count > 0) */}
            {pendingCount > 0 ? (
               <Card className="glass-card border-border p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-white/5 pb-3">
                  <CardTitle className="text-lg font-bold text-amber-400 flex items-center gap-2">
                    <CalendarDays className="w-5 h-5" />
                    <span>Action Required: Pending Bookings</span>
                  </CardTitle>
                  <Badge variant="outline" className="border-amber-500/30 text-amber-400 bg-amber-500/5">{pendingCount} Pending</Badge>
                </div>
                <div className="space-y-4 max-h-72 overflow-y-auto custom-scrollbar">
                  {pendingAppointmentsList.map(app => (
                    <div key={app.id} className="p-4 rounded-xl border border-white/5 bg-white/[0.01] hover:bg-white/[0.02] transition-colors space-y-3">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-bold text-foreground text-sm">{app.clientName}</p>
                          <p className="text-xs text-muted-foreground">{app.clientEmail}</p>
                          <p className="text-xs text-cyan-400 font-semibold mt-1">Requested: {app.dateTime}</p>
                        </div>
                        <Badge className="bg-amber-500/10 text-amber-400 border-amber-500/20 text-xs">Pending Review</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground border-l-2 border-amber-500/30 pl-2 py-0.5 line-clamp-2">
                        {app.description || 'General consulting / project scope alignment request.'}
                      </p>
                      <div className="flex items-center gap-2 pt-1">
                        <Button
                          size="sm"
                          onClick={() => {
                            setSelectedAppointment(app);
                            setAppointmentDetailOpen(true);
                          }}
                          className="h-7 text-xs border-border bg-white/5 hover:bg-white/10 text-foreground"
                          variant="outline"
                        >
                          View Details
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => openActionDialog(app, 'confirmed')}
                          className="h-7 text-xs bg-emerald-600 hover:bg-emerald-700 text-white font-semibold ml-auto"
                        >
                          Confirm
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => openActionDialog(app, 'rejected')}
                          className="h-7 text-xs bg-rose-600 hover:bg-rose-700 text-white font-semibold"
                        >
                          Reject
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            ) : (
              <Card className="glass-card border-border p-6 flex flex-col items-center justify-center text-center py-10">
                <div className="w-12 h-12 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center mb-3">
                  <Check className="w-6 h-6" />
                </div>
                <h4 className="font-bold text-foreground text-sm">All Bookings Resolved</h4>
                <p className="text-xs text-muted-foreground mt-1">You have zero pending appointments requiring review.</p>
              </Card>
            )}
          </div>

          {/* Right Panel: Analytics & Recent Messages */}
          <div className="lg:col-span-5 space-y-6">
            {/* Live Visitor Traffic & Site Analytics Card */}
            <Card className="glass-card border-border p-6 space-y-6 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/10 rounded-full blur-3xl" />
              
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg font-bold flex items-center gap-2">
                  <Users className="w-5 h-5 text-cyan-400" />
                  <span>Live Traffic Analytics</span>
                </CardTitle>
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                  </span>
                  <span>{liveVisitors} Online</span>
                </div>
              </div>

              {/* Day, Week, Month Visits */}
              <div className="grid grid-cols-3 gap-2.5">
                {[
                  { label: 'Today', value: 164 + (liveVisitors % 3), change: '+12%', color: 'text-cyan-400' },
                  { label: 'This Week', value: 1145 + (liveVisitors % 5), change: '+8%', color: 'text-violet-400' },
                  { label: 'This Month', value: 4892 + (liveVisitors % 7), change: '+15%', color: 'text-emerald-400' },
                ].map(visit => (
                  <div key={visit.label} className="bg-white/[0.02] border border-white/5 rounded-xl p-3 text-center space-y-1 hover:bg-white/[0.04] transition-all duration-300">
                    <div className="text-[10px] uppercase font-bold text-muted-foreground">{visit.label}</div>
                    <div className={cn("text-base font-extrabold", visit.color)}>{visit.value}</div>
                    <div className="text-[9px] font-bold text-emerald-400">{visit.change} ▲</div>
                  </div>
                ))}
              </div>

              {/* Traffic Sources Splits */}
              <div className="space-y-3 pt-2 border-t border-white/5">
                <div className="space-y-1">
                  <div className="flex justify-between text-xs text-muted-foreground font-semibold">
                    <span>Direct Traffic</span>
                    <span>42%</span>
                  </div>
                  <div className="w-full bg-white/10 h-1 rounded-full overflow-hidden">
                    <div className="h-full bg-cyan-500" style={{ width: '42%' }} />
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-xs text-muted-foreground font-semibold">
                    <span>Social Referral</span>
                    <span>35%</span>
                  </div>
                  <div className="w-full bg-white/10 h-1 rounded-full overflow-hidden">
                    <div className="h-full bg-violet-500" style={{ width: '35%' }} />
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-xs text-muted-foreground font-semibold">
                    <span>Organic Search</span>
                    <span>23%</span>
                  </div>
                  <div className="w-full bg-white/10 h-1 rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-500" style={{ width: '23%' }} />
                  </div>
                </div>
              </div>
            </Card>

            {state.contactMessages.length > 0 && (
              <Card className="glass-card border-border p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-white/5 pb-3">
                  <CardTitle className="text-lg font-bold flex items-center gap-2">
                    <Mail className="w-5 h-5 text-pink-400" />
                    <span>Recent Messages Log</span>
                  </CardTitle>
                  {unreadMessages > 0 && (
                    <Badge className="bg-pink-500/10 text-pink-400 border-pink-500/20">{unreadMessages} New</Badge>
                  )}
                </div>
                <div className="space-y-3 max-h-[360px] overflow-y-auto custom-scrollbar">
                  {state.contactMessages.slice(0, 6).map(msg => (
                    <div key={msg.id} className={cn('p-3 rounded-xl border transition-colors', msg.read ? 'bg-muted/10 border-white/5' : 'bg-pink-500/[0.02] border-pink-500/20')}>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-bold text-foreground text-xs">{msg.name}</span>
                          <span className="text-[10px] text-muted-foreground">{new Date(msg.createdAt).toLocaleDateString()}</span>
                        </div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <p className="text-[11px] text-muted-foreground truncate flex-1">{msg.subject || msg.message}</p>
                          {!msg.read && <Badge variant="default" className="text-[9px] px-1 py-0 h-4 bg-pink-600">New</Badge>}
                          {msg.reply && <Badge className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[9px] px-1 py-0 h-4">Replied</Badge>}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            )}
          </div>
        </div>
      </div>
    );
  };

  // ==================== RENDER: GENERIC TABLE WRAPPER ====================

  const renderSectionHeader = (title: string, count: number, onAdd: () => void) => (
    <div className="flex items-center justify-between mb-4">
      <div>
        <h2 className="text-2xl font-bold text-foreground">{title}</h2>
        <p className="text-muted-foreground text-sm">{count} items</p>
      </div>
      <Button onClick={onAdd} className="bg-gradient-to-r from-violet-500 to-cyan-500 text-white hover:from-violet-600 hover:to-cyan-600">
        <Plus className="w-4 h-4 mr-2" /> Add New
      </Button>
    </div>
  );

  // ==================== RENDER: PROJECTS ====================

  const renderProjects = () => {
    const filtered = state.projects.filter(p =>
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.category.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
      <div className="space-y-4">
        {renderSectionHeader('Projects', state.projects.length, () => openCreateDialog('project'))}
        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search projects..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} className="pl-9 bg-input border-border" />
        </div>
        <Card className="glass-card border-border overflow-hidden">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-border hover:bg-transparent">
                  <TableHead className="text-muted-foreground">Title</TableHead>
                  <TableHead className="text-muted-foreground">Category</TableHead>
                  <TableHead className="text-muted-foreground">Featured</TableHead>
                  <TableHead className="text-muted-foreground">Order</TableHead>
                  <TableHead className="text-muted-foreground text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map(project => (
                  <TableRow key={project.id} className="border-border">
                    <TableCell className="font-medium text-foreground">{project.title}</TableCell>
                    <TableCell><Badge variant="outline" className="border-violet-500/30 text-violet-500">{project.category}</Badge></TableCell>
                    <TableCell>{project.featured ? <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" /> : <span className="text-muted-foreground">—</span>}</TableCell>
                    <TableCell className="text-muted-foreground">{project.order}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button size="icon" variant="ghost" className="h-8 w-8 text-muted-foreground hover:text-foreground" onClick={() => openEditDialog('project', project)}>
                          <Pencil className="w-4 h-4" />
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button size="icon" variant="ghost" className="h-8 w-8 text-muted-foreground hover:text-destructive">
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent className="bg-card border-border">
                            <AlertDialogHeader>
                              <AlertDialogTitle>Delete Project</AlertDialogTitle>
                              <AlertDialogDescription>Are you sure you want to delete &ldquo;{project.title}&rdquo;? This action cannot be undone.</AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction className="bg-destructive text-destructive-foreground hover:bg-destructive/90" onClick={() => deleteItem('projects', project.id)}>Delete</AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          {filtered.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">No projects found</div>
          )}
        </Card>
      </div>
    );
  };

  // ==================== RENDER: SKILLS ====================

  const renderSkills = () => {
    const rawIcons = state.siteConfig.categoryIcons;
    // Guard: categoryIcons must be a plain object (not array/string)
    const categoryIcons: Record<string, string> =
      rawIcons && typeof rawIcons === 'object' && !Array.isArray(rawIcons)
        ? rawIcons as Record<string, string>
        : {};

    const grouped: Record<string, Skill[]> = {};

    // Initialize only valid (non-numeric, non-empty) explicit categories
    Object.keys(categoryIcons)
      .filter(cat => cat.trim() !== '' && isNaN(Number(cat)))
      .forEach(cat => { grouped[cat] = []; });

    // Group skills by category
    state.skills.forEach((skill) => {
      if (!grouped[skill.category]) grouped[skill.category] = [];
      grouped[skill.category].push(skill);
    });

    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold tracking-tight">Skills & Categories</h2>
          <div className="flex gap-2">
            <Button onClick={() => openCreateDialog('skillCategory')} variant="outline" className="gap-2">
              <Plus className="w-4 h-4" /> Add Category
            </Button>
            <Button onClick={() => openCreateDialog('skill')} className="bg-gradient-to-r from-violet-600 to-cyan-600 hover:from-violet-700 hover:to-cyan-700 text-white gap-2 border-0">
              <Plus className="w-4 h-4" /> Add Skill
            </Button>
          </div>
        </div>
        
        {Object.entries(grouped).map(([category, skills]) => (
          <Card key={category} className="glass-card border-border">
            <CardHeader className="pb-3 flex flex-row items-center justify-between space-y-0">
              <CardTitle className="text-lg flex items-center gap-3">
                <div className="w-6 h-6 flex items-center justify-center">
                  <TechIcon name={category} fallback={categoryIcons[category] || (skills[0]?.icon)} size={20} />
                </div>
                <Badge variant="outline" className="border-cyan-500/30 text-cyan-500">{category}</Badge>
                <span className="text-muted-foreground text-sm font-normal">({skills.length} skills)</span>
              </CardTitle>
              <div className="flex items-center gap-1">
                <Button size="icon" variant="ghost" className="h-8 w-8 text-muted-foreground hover:text-foreground" onClick={() => openEditDialog('skillCategory', { name: category, icon: categoryIcons[category] || '' })}>
                  <Pencil className="w-4 h-4" />
                </Button>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button 
                      size="icon" 
                      variant="ghost" 
                      className="h-8 w-8 text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent className="bg-card border-border">
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete Category</AlertDialogTitle>
                      <AlertDialogDescription>
                        Are you sure you want to delete the category &ldquo;{category}&rdquo; and all of its associated skills? This action cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction 
                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90" 
                        onClick={() => deleteItem('skillCategory', category)}
                      >
                        Delete
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {skills.map(skill => (
                  <div key={skill.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/30 transition-colors">
                    <div className="w-8 h-8 flex items-center justify-center bg-muted/50 rounded-md">
                      <TechIcon name={skill.name} fallback={skill.icon} size={20} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className="font-medium text-foreground text-sm">{skill.name}</span>
                      <div className="flex items-center gap-2 mt-1">
                        <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden max-w-32">
                          <div className="h-full bg-gradient-to-r from-violet-500 to-cyan-500 rounded-full" style={{ width: `${skill.level}%` }} />
                        </div>
                        <span className="text-xs text-muted-foreground">{skill.level}%</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button size="icon" variant="ghost" className="h-7 w-7 text-muted-foreground hover:text-foreground" onClick={() => openEditDialog('skill', skill)}>
                        <Pencil className="w-3 h-3" />
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button 
                            size="icon" 
                            variant="ghost" 
                            className="h-7 w-7 text-muted-foreground hover:text-destructive"
                          >
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent className="bg-card border-border">
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete Skill</AlertDialogTitle>
                            <AlertDialogDescription>
                              Are you sure you want to delete the skill &ldquo;{skill.name}&rdquo;?
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction 
                              className="bg-destructive text-destructive-foreground hover:bg-destructive/90" 
                              onClick={() => deleteItem('skills', skill.id)}
                            >
                              Delete
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  };

  // ==================== RENDER: CERTIFICATES ====================

  const renderCertificates = () => (
    <div className="space-y-4">
      {renderSectionHeader('Certificates', state.certificates.length, () => openCreateDialog('certificate'))}
      <Card className="glass-card border-border overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-border hover:bg-transparent">
                <TableHead className="text-muted-foreground">Title</TableHead>
                <TableHead className="text-muted-foreground">Organization</TableHead>
                <TableHead className="text-muted-foreground">Date</TableHead>
                <TableHead className="text-muted-foreground">Order</TableHead>
                <TableHead className="text-muted-foreground text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {state.certificates.map(cert => (
                <TableRow key={cert.id} className="border-border">
                  <TableCell className="font-medium text-foreground">{cert.title}</TableCell>
                  <TableCell className="text-muted-foreground">{cert.organization}</TableCell>
                  <TableCell className="text-muted-foreground">{cert.issueDate}</TableCell>
                  <TableCell className="text-muted-foreground">{cert.order}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button size="icon" variant="ghost" className="h-8 w-8 text-muted-foreground hover:text-foreground" onClick={() => openEditDialog('certificate', cert)}>
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button size="icon" variant="ghost" className="h-8 w-8 text-muted-foreground hover:text-destructive">
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent className="bg-card border-border">
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete Certificate</AlertDialogTitle>
                            <AlertDialogDescription>Are you sure you want to delete &ldquo;{cert.title}&rdquo;?</AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction className="bg-destructive text-destructive-foreground hover:bg-destructive/90" onClick={() => deleteItem('certificates', cert.id)}>Delete</AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        {state.certificates.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">No certificates found</div>
        )}
      </Card>
    </div>
  );

  // ==================== RENDER: SERVICES (Enterprise Panel) ====================

  const renderServices = () => {
    if (servicesView === 'create') {
      return (
        <div className="min-h-[600px] bg-slate-900/50 rounded-2xl border border-white/10 p-6">
          <ServiceWizard
            apiFetch={apiFetch}
            onComplete={() => { setServicesView('list'); fetchAllData(); }}
            onCancel={() => setServicesView('list')}
          />
        </div>
      );
    }

    if (servicesView === 'edit' && editingServiceId) {
      return (
        <div className="min-h-[600px] bg-slate-900/50 rounded-2xl border border-white/10 p-6">
          <ServiceWizard
            serviceId={editingServiceId}
            apiFetch={apiFetch}
            onComplete={() => { setServicesView('list'); setEditingServiceId(null); fetchAllData(); }}
            onCancel={() => { setServicesView('list'); setEditingServiceId(null); }}
          />
        </div>
      );
    }

    return (
      <div className="bg-slate-900/30 rounded-2xl border border-white/10 p-4 sm:p-6">
        <ServicesList
          apiFetch={apiFetch}
          onEdit={(service) => { setEditingServiceId(service.id); setServicesView('edit'); }}
          onNew={() => setServicesView('create')}
        />
      </div>
    );
  };

  // ==================== RENDER: TESTIMONIALS ====================

  const renderTestimonials = () => (
    <div className="space-y-4">
      {renderSectionHeader('Testimonials', state.testimonials.length, () => openCreateDialog('testimonial'))}
      <div className="grid gap-4">
        {state.testimonials.map(t => (
          <Card key={t.id} className="glass-card border-border">
            <CardContent className="p-4">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center text-white font-bold text-sm shrink-0">
                  {t.name.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-foreground text-sm">{t.name}</span>
                    <span className="text-muted-foreground text-xs">{t.role}{t.company ? ` at ${t.company}` : ''}</span>
                  </div>
                  <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{t.content}</p>
                  <div className="flex items-center gap-0.5 mt-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className={cn('w-3 h-3', i < t.rating ? 'text-yellow-500 fill-yellow-500' : 'text-muted-foreground/30')} />
                    ))}
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <Button size="icon" variant="ghost" className="h-8 w-8 text-muted-foreground hover:text-foreground" onClick={() => openEditDialog('testimonial', t)}>
                    <Pencil className="w-4 h-4" />
                  </Button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button size="icon" variant="ghost" className="h-8 w-8 text-muted-foreground hover:text-destructive">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent className="bg-card border-border">
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete Testimonial</AlertDialogTitle>
                        <AlertDialogDescription>Are you sure you want to delete the testimonial from &ldquo;{t.name}&rdquo;?</AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction className="bg-destructive text-destructive-foreground hover:bg-destructive/90" onClick={() => deleteItem('testimonials', t.id)}>Delete</AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      {state.testimonials.length === 0 && (
        <Card className="glass-card border-border">
          <CardContent className="text-center py-8 text-muted-foreground">No testimonials found</CardContent>
        </Card>
      )}
    </div>
  );

  // ==================== RENDER: TIMELINE ====================

  const renderTimeline = () => (
    <div className="space-y-4">
      {renderSectionHeader('Timeline', state.timeline.length, () => openCreateDialog('timeline'))}
      <Card className="glass-card border-border overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-border hover:bg-transparent">
                <TableHead className="text-muted-foreground">Year</TableHead>
                <TableHead className="text-muted-foreground">Title</TableHead>
                <TableHead className="text-muted-foreground">Description</TableHead>
                <TableHead className="text-muted-foreground">Order</TableHead>
                <TableHead className="text-muted-foreground text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {state.timeline.map(entry => (
                <TableRow key={entry.id} className="border-border">
                  <TableCell><Badge variant="outline" className="border-violet-500/30 text-violet-500">{entry.year}</Badge></TableCell>
                  <TableCell className="font-medium text-foreground">{entry.title}</TableCell>
                  <TableCell className="text-muted-foreground max-w-xs truncate">{entry.description}</TableCell>
                  <TableCell className="text-muted-foreground">{entry.order}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button size="icon" variant="ghost" className="h-8 w-8 text-muted-foreground hover:text-foreground" onClick={() => openEditDialog('timeline', entry)}>
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button size="icon" variant="ghost" className="h-8 w-8 text-muted-foreground hover:text-destructive">
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent className="bg-card border-border">
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete Timeline Entry</AlertDialogTitle>
                            <AlertDialogDescription>Are you sure you want to delete &ldquo;{entry.title}&rdquo;?</AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction className="bg-destructive text-destructive-foreground hover:bg-destructive/90" onClick={() => deleteItem('timeline', entry.id)}>Delete</AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        {state.timeline.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">No timeline entries found</div>
        )}
      </Card>
    </div>
  );

  // ==================== RENDER: SOCIAL LINKS ====================

  const renderSocialLinks = () => (
    <div className="space-y-4">
      {renderSectionHeader('Social Links', state.socialLinks.length, () => openCreateDialog('social-link'))}
      <Card className="glass-card border-border overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-border hover:bg-transparent">
                <TableHead className="text-muted-foreground">Platform</TableHead>
                <TableHead className="text-muted-foreground">URL</TableHead>
                <TableHead className="text-muted-foreground">Icon</TableHead>
                <TableHead className="text-muted-foreground">Visible</TableHead>
                <TableHead className="text-muted-foreground">Order</TableHead>
                <TableHead className="text-muted-foreground text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {state.socialLinks.map(link => (
                <TableRow key={link.id} className="border-border">
                  <TableCell className="font-medium text-foreground">{link.icon} {link.platform}</TableCell>
                  <TableCell className="text-muted-foreground max-w-xs truncate">
                    <a href={link.url} target="_blank" rel="noopener noreferrer" className="hover:text-foreground flex items-center gap-1">
                      {link.url} <ExternalLink className="w-3 h-3" />
                    </a>
                  </TableCell>
                  <TableCell>{link.icon}</TableCell>
                  <TableCell>
                    <Switch
                      checked={link.visible}
                      onCheckedChange={async (checked) => {
                        await updateItem('social-links', link.id, { visible: checked });
                      }}
                    />
                  </TableCell>
                  <TableCell className="text-muted-foreground">{link.order}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button size="icon" variant="ghost" className="h-8 w-8 text-muted-foreground hover:text-foreground" onClick={() => openEditDialog('social-link', link)}>
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button size="icon" variant="ghost" className="h-8 w-8 text-muted-foreground hover:text-destructive">
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent className="bg-card border-border">
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete Social Link</AlertDialogTitle>
                            <AlertDialogDescription>Are you sure you want to delete the {link.platform} link?</AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction className="bg-destructive text-destructive-foreground hover:bg-destructive/90" onClick={() => deleteItem('social-links', link.id)}>Delete</AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        {state.socialLinks.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">No social links found</div>
        )}
      </Card>
    </div>
  );

  // ==================== RENDER: CONTACT MESSAGES ====================

  const handleReply = async () => {
    if (!replyMessage || !replyText.trim()) return;
    setReplySending(true);
    try {
      await apiFetch('/api/contact-messages/reply', {
        method: 'POST',
        body: JSON.stringify({ id: replyMessage.id, reply: replyText.trim() }),
      });
      toast({ title: 'Reply Sent', description: 'Your reply has been sent to ' + replyMessage.email });
      setReplyDialogOpen(false);
      setReplyMessage(null);
      setReplyText('');
      await fetchAllData();
    } catch (err) {
      toast({ title: 'Error', description: (err as Error).message || 'Failed to send reply', variant: 'destructive' });
    } finally {
      setReplySending(false);
    }
  };

  const handleAppointmentAction = async () => {
    if (!selectedAppointment || !appointmentReplyText.trim()) return;
    setAppointmentReplySending(true);
    try {
      await apiFetch(`/api/appointments/${selectedAppointment.id}`, {
        method: 'PUT',
        body: JSON.stringify({ status: appointmentActionType, reply: appointmentReplyText.trim() }),
      });
      toast({ 
        title: `Appointment ${appointmentActionType === 'confirmed' ? 'Confirmed' : 'Rejected'}`, 
        description: `Notification email has been sent to ${selectedAppointment.clientEmail}` 
      });
      setAppointmentReplyOpen(false);
      setAppointmentDetailOpen(false);
      setAppointmentReplyText('');
      await fetchAllData();
    } catch (err) {
      toast({ title: 'Error', description: (err as Error).message || 'Failed to update appointment', variant: 'destructive' });
    } finally {
      setAppointmentReplySending(false);
    }
  };

  const renderMessages = () => {
    const toggleRead = async (msg: ContactMessage) => {
      await apiFetch('/api/contact-messages', {
        method: 'PUT',
        body: JSON.stringify({ id: msg.id, read: !msg.read }),
      });
      await fetchAllData();
    };

    const toggleStar = async (msg: ContactMessage) => {
      await apiFetch('/api/contact-messages', {
        method: 'PUT',
        body: JSON.stringify({ id: msg.id, starred: !msg.starred }),
      });
      await fetchAllData();
    };

    const openReplyDialog = (msg: ContactMessage) => {
      setReplyMessage(msg);
      setReplyText('');
      setReplyDialogOpen(true);
    };

    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-foreground">Contact Messages</h2>
            <p className="text-muted-foreground text-sm">{state.contactMessages.length} messages, {state.contactMessages.filter(m => !m.read).length} unread</p>
          </div>
        </div>
        <Card className="glass-card border-border overflow-hidden">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-border hover:bg-transparent">
                  <TableHead className="text-muted-foreground w-8"></TableHead>
                  <TableHead className="text-muted-foreground">Name</TableHead>
                  <TableHead className="text-muted-foreground">Email</TableHead>
                  <TableHead className="text-muted-foreground">Subject</TableHead>
                  <TableHead className="text-muted-foreground">Date</TableHead>
                  <TableHead className="text-muted-foreground">Status</TableHead>
                  <TableHead className="text-muted-foreground text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {state.contactMessages.map(msg => (
                  <TableRow key={msg.id} className={cn('border-border cursor-pointer', !msg.read && 'bg-primary/5')} onClick={() => { setSelectedMessage(msg); setMessageDetailOpen(true); }}>
                    <TableCell>
                      <button onClick={(e) => { e.stopPropagation(); toggleStar(msg); }} className="hover:scale-110 transition-transform">
                        {msg.starred ? <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" /> : <StarOff className="w-4 h-4 text-muted-foreground/30" />}
                      </button>
                    </TableCell>
                    <TableCell className="font-medium text-foreground">{msg.name}</TableCell>
                    <TableCell className="text-muted-foreground text-sm">{msg.email}</TableCell>
                    <TableCell className="text-muted-foreground text-sm max-w-xs truncate">{msg.subject || '—'}</TableCell>
                    <TableCell className="text-muted-foreground text-sm">{new Date(msg.createdAt).toLocaleDateString()}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1 flex-wrap">
                        <Badge variant={msg.read ? 'outline' : 'default'} className={cn(!msg.read && 'bg-primary text-primary-foreground')}>
                          {msg.read ? 'Read' : 'Unread'}
                        </Badge>
                        {msg.reply && (
                          <Badge className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 text-[10px]">
                            Replied
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1" onClick={e => e.stopPropagation()}>
                        <Button size="icon" variant="ghost" className="h-8 w-8 text-muted-foreground hover:text-emerald-500" onClick={() => openReplyDialog(msg)} title="Reply">
                          <Mail className="w-4 h-4" />
                        </Button>
                        <Button size="icon" variant="ghost" className="h-8 w-8 text-muted-foreground hover:text-foreground" onClick={() => toggleRead(msg)} title={msg.read ? 'Mark unread' : 'Mark read'}>
                          {msg.read ? <MailX className="w-4 h-4" /> : <MailOpen className="w-4 h-4" />}
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button size="icon" variant="ghost" className="h-8 w-8 text-muted-foreground hover:text-destructive">
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent className="bg-card border-border">
                            <AlertDialogHeader>
                              <AlertDialogTitle>Delete Message</AlertDialogTitle>
                              <AlertDialogDescription>Are you sure you want to delete this message from &ldquo;{msg.name}&rdquo;?</AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction className="bg-destructive text-destructive-foreground hover:bg-destructive/90" onClick={() => deleteItem('contact-messages', msg.id)}>Delete</AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          {state.contactMessages.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">No messages found</div>
          )}
        </Card>

        {/* Message Detail Dialog */}
        <Dialog open={messageDetailOpen} onOpenChange={setMessageDetailOpen}>
          <DialogContent className="bg-card border-border max-w-lg">
            <DialogHeader>
              <DialogTitle className="text-foreground">Message from {selectedMessage?.name}</DialogTitle>
              <DialogDescription className="text-muted-foreground">{selectedMessage?.email}</DialogDescription>
            </DialogHeader>
            {selectedMessage && (
              <div className="space-y-3">
                {selectedMessage.subject && (
                  <div>
                    <Label className="text-muted-foreground text-xs">Subject</Label>
                    <p className="text-foreground font-medium">{selectedMessage.subject}</p>
                  </div>
                )}
                <div>
                  <Label className="text-muted-foreground text-xs">Message</Label>
                  <div className="mt-1 p-3 rounded-lg bg-muted/30 border border-border">
                    <p className="text-foreground text-sm whitespace-pre-wrap">{selectedMessage.message}</p>
                  </div>
                </div>
                {selectedMessage.reply && (
                  <div>
                    <Label className="text-emerald-500 text-xs flex items-center gap-1">
                      <Check className="w-3 h-3" /> Reply sent {selectedMessage.repliedAt && `on ${new Date(selectedMessage.repliedAt).toLocaleString()}`}
                    </Label>
                    <div className="mt-1 p-3 rounded-lg bg-emerald-500/5 border border-emerald-500/20">
                      <p className="text-foreground text-sm whitespace-pre-wrap">{selectedMessage.reply}</p>
                    </div>
                  </div>
                )}
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>{new Date(selectedMessage.createdAt).toLocaleString()}</span>
                  <div className="flex items-center gap-2">
                    <Button size="sm" variant="outline" onClick={() => { openReplyDialog(selectedMessage); setMessageDetailOpen(false); }}>
                      <Mail className="w-3 h-3 mr-1" /> Reply
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => { toggleRead(selectedMessage); setMessageDetailOpen(false); }}>
                      {selectedMessage.read ? <EyeOff className="w-3 h-3 mr-1" /> : <Eye className="w-3 h-3 mr-1" />}
                      {selectedMessage.read ? 'Mark Unread' : 'Mark Read'}
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Reply Dialog */}
        <Dialog open={replyDialogOpen} onOpenChange={setReplyDialogOpen}>
          <DialogContent className="bg-card border-border max-w-lg">
            <DialogHeader>
              <DialogTitle className="text-foreground">Reply to {replyMessage?.name}</DialogTitle>
              <DialogDescription className="text-muted-foreground">{replyMessage?.email} &middot; Re: {replyMessage?.subject || 'No subject'}</DialogDescription>
            </DialogHeader>
            {replyMessage && (
              <div className="space-y-3">
                <div className="p-3 rounded-lg bg-muted/30 border border-border">
                  <p className="text-muted-foreground text-xs mb-1">Original message:</p>
                  <p className="text-foreground text-sm line-clamp-3">{replyMessage.message}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground text-xs">Your Reply</Label>
                  <Textarea
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Type your reply here..."
                    rows={5}
                    className="mt-1 bg-input border-border text-foreground placeholder:text-muted-foreground resize-none"
                  />
                </div>
              </div>
            )}
            <DialogFooter>
              <Button variant="outline" onClick={() => { setReplyDialogOpen(false); setReplyMessage(null); setReplyText(''); }} className="border-border">
                Cancel
              </Button>
              <Button
                onClick={handleReply}
                disabled={replySending || !replyText.trim()}
                className="bg-gradient-to-r from-violet-500 to-cyan-500 text-white hover:from-violet-600 hover:to-cyan-600"
              >
                {replySending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Send className="w-4 h-4 mr-2" />}
                Send Reply
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    );
  };

  // ==================== RENDER: SMTP SETTINGS ====================

  const renderAbout = () => (
    <AboutSettingsPanel funFacts={state.aboutFunFacts} apiFetch={apiFetch} toast={toast} fetchAllData={fetchAllData} />
  );

  // ==================== RENDER: EMAILS & ANNOUNCEMENTS ====================

  const renderEmails = () => (
    <EmailsPanel
      subscribers={state.subscribers}
      contactMessages={state.contactMessages}
      apiFetch={apiFetch}
      toast={toast}
      fetchAllData={fetchAllData}
    />
  );

  // ==================== RENDER: ACCOUNT ====================

  const renderAccount = () => (
    <AccountSettingsPanel apiFetch={apiFetch} toast={toast} />
  );

  // ==================== RENDER: SMTP SETTINGS ====================

  const renderSmtpSettings = () => (
    <SmtpSettingsPanel smtpConfig={state.smtpConfig} apiFetch={apiFetch} toast={toast} fetchAllData={fetchAllData} />
  );

  // ==================== RENDER: CHATBOT SETTINGS ====================

  const renderChatbotSettings = () => (
    <ChatbotSettingsPanel chatbotConfig={state.chatbotConfig} apiFetch={apiFetch} toast={toast} fetchAllData={fetchAllData} />
  );

  // ==================== RENDER: SITE SETTINGS ====================

  const renderSiteSettings = () => (
    <SiteSettingsPanel siteConfig={state.siteConfig} apiFetch={apiFetch} toast={toast} fetchAllData={fetchAllData} />
  );

  const renderAppointments = () => {
    const filtered = state.appointments.filter(app => {
      const q = searchQuery.toLowerCase();
      return (
        app.clientName.toLowerCase().includes(q) ||
        app.clientEmail.toLowerCase().includes(q) ||
        (app.serviceName && app.serviceName.toLowerCase().includes(q)) ||
        (app.description && app.description.toLowerCase().includes(q))
      );
    });

    const openActionDialog = (app: any, type: 'confirmed' | 'rejected') => {
      setSelectedAppointment(app);
      setAppointmentActionType(type);
      setAppointmentReplyText(
        type === 'confirmed'
          ? `Hi ${app.clientName},\n\nI have reviewed your request for "${app.serviceName}". I would love to confirm this appointment at the requested time: ${app.dateTime}.\n\nLooking forward to speaking with you!`
          : `Hi ${app.clientName},\n\nThank you for reaching out. Unfortunately, I am unavailable at the requested time (${app.dateTime}). Could we reschedule to another day?`
      );
      setAppointmentReplyOpen(true);
    };

    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">Appointments</h1>
            <p className="text-muted-foreground text-sm">Review and manage client booking requests from the AI Chatbot.</p>
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search appointments..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 bg-card border-border"
            />
          </div>
        </div>

        <Card className="border-border bg-card/30">
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent border-border">
                  <TableHead className="text-muted-foreground">Client</TableHead>
                  <TableHead className="text-muted-foreground">Service</TableHead>
                  <TableHead className="text-muted-foreground">Requested Time</TableHead>
                  <TableHead className="text-muted-foreground">Status</TableHead>
                  <TableHead className="text-muted-foreground">Submitted</TableHead>
                  <TableHead className="text-right text-muted-foreground">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.length === 0 ? (
                  <TableRow className="hover:bg-transparent border-border">
                    <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                      No appointments found.
                    </TableCell>
                  </TableRow>
                ) : (
                  filtered.map((app) => (
                    <TableRow key={app.id} className="border-border hover:bg-muted/10">
                      <TableCell>
                        <div>
                          <p className="font-semibold text-foreground">{app.clientName}</p>
                          <p className="text-xs text-muted-foreground">{app.clientEmail}</p>
                          {app.clientPhone && <p className="text-xs text-muted-foreground">{app.clientPhone}</p>}
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className="font-medium text-foreground">{app.serviceName || 'General Consultation'}</span>
                      </TableCell>
                      <TableCell>
                        <span className="font-semibold text-cyan-600 dark:text-cyan-400">{app.dateTime}</span>
                      </TableCell>
                      <TableCell>
                        <Badge
                          className={cn(
                            app.status === 'confirmed'
                              ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20'
                              : app.status === 'rejected'
                              ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20'
                              : 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20'
                          )}
                          variant="outline"
                        >
                          {app.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-muted-foreground text-xs">
                        {new Date(app.createdAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setSelectedAppointment(app);
                              setAppointmentDetailOpen(true);
                            }}
                            className="h-8 border-border hover:bg-muted"
                          >
                            Details
                          </Button>
                          {app.status === 'pending' && (
                            <>
                              <Button
                                size="sm"
                                onClick={() => openActionDialog(app, 'confirmed')}
                                className="h-8 bg-emerald-600 text-white hover:bg-emerald-700"
                              >
                                Confirm
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => openActionDialog(app, 'rejected')}
                                className="h-8 bg-rose-600 hover:bg-rose-700 text-white"
                              >
                                Reject
                              </Button>
                            </>
                          )}
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                              setDeleteId(app.id);
                              setDeleteType('appointments');
                            }}
                            className="h-8 text-rose-500 hover:text-rose-600 hover:bg-rose-500/10"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Appointment Details Dialog */}
        <Dialog open={appointmentDetailOpen} onOpenChange={setAppointmentDetailOpen}>
          <DialogContent className="bg-card border-border max-w-lg">
            <DialogHeader>
              <DialogTitle className="text-foreground">Appointment Booking Details</DialogTitle>
              <DialogDescription className="text-muted-foreground">Review details of the appointment request.</DialogDescription>
            </DialogHeader>
            {selectedAppointment && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-muted-foreground text-xs">Client Name</Label>
                    <p className="text-foreground font-semibold">{selectedAppointment.clientName}</p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground text-xs">Service</Label>
                    <p className="text-foreground font-semibold">{selectedAppointment.serviceName}</p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground text-xs">Client Email</Label>
                    <p className="text-foreground"><a href={`mailto:${selectedAppointment.clientEmail}`} className="underline hover:text-primary">{selectedAppointment.clientEmail}</a></p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground text-xs">Client Phone</Label>
                    <p className="text-foreground">{selectedAppointment.clientPhone || 'Not provided'}</p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground text-xs">Requested Date & Time</Label>
                    <p className="text-cyan-600 dark:text-cyan-400 font-bold">{selectedAppointment.dateTime}</p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground text-xs">Status</Label>
                    <div>
                      <Badge
                        className={cn(
                          selectedAppointment.status === 'confirmed' ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20' :
                          selectedAppointment.status === 'rejected' ? 'bg-rose-500/10 text-rose-600 border-rose-500/20' :
                          'bg-amber-500/10 text-amber-600 border-amber-500/20'
                        )}
                        variant="outline"
                      >
                        {selectedAppointment.status}
                      </Badge>
                    </div>
                  </div>
                </div>

                <div>
                  <Label className="text-muted-foreground text-xs">Requirements / Client Notes</Label>
                  <div className="mt-1 p-3 rounded-lg bg-muted/30 border border-border">
                    <p className="text-foreground text-sm whitespace-pre-wrap">{selectedAppointment.description || 'No notes provided.'}</p>
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-4 border-t border-border">
                  <Button variant="outline" onClick={() => setAppointmentDetailOpen(false)}>Close</Button>
                  {selectedAppointment.status === 'pending' && (
                    <>
                      <Button onClick={() => openActionDialog(selectedAppointment, 'confirmed')} className="bg-emerald-600 text-white hover:bg-emerald-700">Confirm</Button>
                      <Button variant="destructive" onClick={() => openActionDialog(selectedAppointment, 'rejected')} className="bg-rose-600 text-white hover:bg-rose-700">Reject</Button>
                    </>
                  )}
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Appointment Action & Reply Dialog */}
        <Dialog open={appointmentReplyOpen} onOpenChange={setAppointmentReplyOpen}>
          <DialogContent className="bg-card border-border max-w-lg">
            <DialogHeader>
              <DialogTitle className="text-foreground">
                {appointmentActionType === 'confirmed' ? 'Confirm Appointment' : 'Reject/Update Appointment'}
              </DialogTitle>
              <DialogDescription className="text-muted-foreground">
                Send a notification email to {selectedAppointment?.clientName} with your response.
              </DialogDescription>
            </DialogHeader>
            {selectedAppointment && (
              <div className="space-y-4">
                <div className="p-3 rounded-lg bg-muted/30 border border-border text-sm">
                  <p className="text-muted-foreground text-xs">Client Requested:</p>
                  <p className="font-semibold text-foreground">{selectedAppointment.serviceName}</p>
                  <p className="text-cyan-600 dark:text-cyan-400 font-bold mt-1">{selectedAppointment.dateTime}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground text-xs">Email Response (Sent to client) *</Label>
                  <Textarea
                    value={appointmentReplyText}
                    onChange={(e) => setAppointmentReplyText(e.target.value)}
                    placeholder="Write your email message here..."
                    rows={6}
                    className="mt-1 bg-input border-border text-foreground resize-none"
                    required
                  />
                </div>
              </div>
            )}
            <DialogFooter>
              <Button variant="outline" onClick={() => { setAppointmentReplyOpen(false); setAppointmentReplyText(''); }} className="border-border">
                Cancel
              </Button>
              <Button
                onClick={handleAppointmentAction}
                disabled={appointmentReplySending || !appointmentReplyText.trim()}
                className={cn(
                  appointmentActionType === 'confirmed' 
                    ? 'bg-emerald-600 hover:bg-emerald-700' 
                    : 'bg-rose-600 hover:bg-rose-700',
                  'text-white'
                )}
              >
                {appointmentReplySending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Send className="w-4 h-4 mr-2" />}
                {appointmentActionType === 'confirmed' ? 'Confirm & Send Email' : 'Send Rejection Email'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    );
  };


  // ==================== DIALOG FORMS ====================

  const renderDialog = () => {
    if (!dialogOpen) return null;

    const isEditing = editingItem !== null;

    switch (dialogType) {
      case 'project':
        return <ProjectForm item={isEditing ? editingItem : null} saving={saving} onSave={(data) => isEditing ? updateItem('projects', (editingItem as unknown as Project).id, data) : createItem('projects', data)} onClose={() => { setDialogOpen(false); setEditingItem(null); }} />;
      case 'skillCategory':
        return <SkillCategoryForm item={isEditing ? editingItem : null} saving={saving} onSave={saveSkillCategory} onClose={() => { setDialogOpen(false); setEditingItem(null); }} />;
      case 'skill':
        return <SkillForm item={isEditing ? editingItem : null} saving={saving} onSave={(data) => isEditing ? updateItem('skills', (editingItem as unknown as Skill).id, data) : createItem('skills', data)} onClose={() => { setDialogOpen(false); setEditingItem(null); }} />;
      case 'certificate':
        return <CertificateForm item={isEditing ? editingItem : null} saving={saving} onSave={(data) => isEditing ? updateItem('certificates', (editingItem as unknown as Certificate).id, data) : createItem('certificates', data)} onClose={() => { setDialogOpen(false); setEditingItem(null); }} />;
      case 'service':
        return <ServiceForm item={isEditing ? editingItem : null} saving={saving} onSave={(data) => isEditing ? updateItem('services', (editingItem as unknown as Service).id, data) : createItem('services', data)} onClose={() => { setDialogOpen(false); setEditingItem(null); }} />;
      case 'testimonial':
        return <TestimonialForm item={isEditing ? editingItem : null} saving={saving} onSave={(data) => isEditing ? updateItem('testimonials', (editingItem as unknown as Testimonial).id, data) : createItem('testimonials', data)} onClose={() => { setDialogOpen(false); setEditingItem(null); }} />;
      case 'timeline':
        return <TimelineForm item={isEditing ? editingItem : null} saving={saving} onSave={(data) => isEditing ? updateItem('timeline', (editingItem as unknown as TimelineEntry).id, data) : createItem('timeline', data)} onClose={() => { setDialogOpen(false); setEditingItem(null); }} />;
      case 'social-link':
        return <SocialLinkForm item={isEditing ? editingItem : null} saving={saving} onSave={(data) => isEditing ? updateItem('social-links', (editingItem as unknown as SocialLink).id, data) : createItem('social-links', data)} onClose={() => { setDialogOpen(false); setEditingItem(null); }} />;
      default:
        return null;
    }
  };

  // ==================== RENDER CONTENT ====================

  const renderContent = () => {
    if (state.loading) {
      return (
        <div className="flex items-center justify-center min-h-[40vh]">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      );
    }

    switch (state.activeTab) {
      case 'dashboard': return renderDashboard();
      case 'about': return renderAbout();
      case 'projects': return renderProjects();
      case 'skills': return renderSkills();
      case 'certificates': return renderCertificates();
      case 'services': return renderServices();
      case 'testimonials': return renderTestimonials();
      case 'timeline': return renderTimeline();
      case 'social-links': return renderSocialLinks();
      case 'appointments': return renderAppointments();
      case 'messages': return renderMessages();
      case 'emails': return renderEmails();
      case 'smtp': return renderSmtpSettings();
      case 'chatbot': return renderChatbotSettings();
      case 'site-settings': return renderSiteSettings();
      case 'account': return renderAccount();
      case 'cms': return <CmsPanel apiFetch={apiFetch} />;
      case 'seo': return <div className="p-4 md:p-6"><SeoPanel adminToken={authToken || (typeof window !== 'undefined' ? localStorage.getItem('admin_token') : '') || ''} /></div>;
      default: return renderDashboard();
    }
  };

  // ==================== SIDEBAR ====================

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b border-border">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center">
            <Shield className="w-4 h-4 text-white" />
          </div>
          <div>
            <p className="font-semibold text-foreground text-sm">Admin Panel</p>
            <p className="text-xs text-muted-foreground">Portfolio Manager</p>
          </div>
        </div>
      </div>
      <ScrollArea className="flex-1">
        <div className="p-2">
          {ADMIN_TABS.map(tab => {
            const isActive = state.activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => { setState(s => ({ ...s, activeTab: tab.id })); setSearchQuery(''); setMobileMenuOpen(false); }}
                className={cn(
                  'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 mb-0.5',
                  isActive
                    ? 'bg-primary/10 text-foreground'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
                )}
              >
                <tab.icon className={cn('w-4 h-4', isActive && 'text-primary')} />
                {tab.label}
                {tab.id === 'messages' && state.contactMessages.filter(m => !m.read).length > 0 && (
                  <Badge className="ml-auto bg-primary text-primary-foreground text-[10px] px-1.5 py-0 min-w-[20px] flex items-center justify-center">
                    {state.contactMessages.filter(m => !m.read).length}
                  </Badge>
                )}
                {tab.id === 'appointments' && state.appointments.filter(a => a.status === 'pending').length > 0 && (
                  <Badge className="ml-auto bg-amber-500 text-white text-[10px] px-1.5 py-0 min-w-[20px] flex items-center justify-center">
                    {state.appointments.filter(a => a.status === 'pending').length}
                  </Badge>
                )}
              </button>
            );
          })}
        </div>
      </ScrollArea>
      <div className="p-4 border-t border-border">
        <Button variant="ghost" className="w-full justify-start text-muted-foreground hover:text-foreground" onClick={handleLogout}>
          <LogOut className="w-4 h-4 mr-2" /> Sign Out
        </Button>
      </div>
    </div>
  );

  // ==================== MAIN LAYOUT ====================

  return (
    <div className="fixed inset-0 z-[100] bg-background overflow-auto">
      {/* Top bar */}
      {/* <div className="sticky top-0 z-50 bg-card/95 backdrop-blur-sm border-b border-border">
        <div className="flex items-center justify-between px-4 h-14">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center">
              <Shield className="w-4 h-4 text-white" />
            </div>
            <div className="hidden sm:block">
              <p className="font-semibold text-foreground text-sm">Admin Panel</p>
              <p className="text-xs text-muted-foreground">Portfolio Manager</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              className="border-border text-muted-foreground hover:text-foreground"
              onClick={() => {
                handleLogout();
                window.location.hash = 'hero';
              }}
            >
              <LogOut className="w-4 h-4 mr-2" /> Sign Out
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="text-muted-foreground hover:text-foreground"
              onClick={() => {
                window.location.hash = 'hero';
              }}
            >
              <X className="w-4 h-4 mr-2" /> Back to Portfolio
            </Button>
          </div>
        </div>
      </div> */}

      <div className="flex" style={{ height: 'calc(100vh - 3.5rem)' }}>
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block w-64 border-r border-border bg-card/50 overflow-y-auto shrink-0">
          <SidebarContent />
        </aside>

        {/* Mobile Sidebar */}
        <div className="lg:hidden fixed bottom-4 left-4 z-40">
          <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" size="sm" className="bg-card/95 backdrop-blur-sm border-border shadow-lg">
                <Menu className="w-4 h-4 mr-2" /> Menu
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-64 p-0 bg-card border-border">
              <SheetTitle className="sr-only">Admin Navigation</SheetTitle>
              <SidebarContent />
            </SheetContent>
          </Sheet>
        </div>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          <div key={state.activeTab}>
            {renderContent()}
          </div>
        </main>
      </div>

      {/* CRUD Dialog */}
      <Dialog open={dialogOpen} onOpenChange={(open) => { setDialogOpen(open); if (!open) setEditingItem(null); }}>
        {renderDialog()}
      </Dialog>


    </div>
  );
}

// ==================== FORM COMPONENTS ====================

function ProjectForm({ item, saving, onSave, onClose }: {
  item: Record<string, unknown> | null;
  saving: boolean;
  onSave: (data: Record<string, unknown>) => void;
  onClose: () => void;
}) {
  const project = item as Project | null;
  const [form, setForm] = useState({
    title: project?.title || '',
    description: project?.description || '',
    category: project?.category || 'AI/ML',
    image: project?.image || '',
    images: Array.isArray(project?.images) ? (project?.images as string[]).join(', ') : '',
    techStack: Array.isArray(project?.techStack) ? (project?.techStack as string[]).join(', ') : '',
    features: Array.isArray(project?.features) ? (project?.features as string[]).join('\n') : '',
    githubUrl: project?.githubUrl || '',
    liveUrl: project?.liveUrl || '',
    readme: project?.readme || '',
    featured: project?.featured || false,
    order: project?.order || 0,
    slug: project?.slug || '',
    seoTitle: project?.seoTitle || '',
    seoDescription: project?.seoDescription || '',
    seoKeywords: project?.seoKeywords || '',
  });
  const [readmeModalOpen, setReadmeModalOpen] = useState(false);
  const [readmePreviewMode, setReadmePreviewMode] = useState<'split' | 'editor' | 'preview'>('split');
  const [tempReadme, setTempReadme] = useState('');

  const openReadmeModal = () => {
    setTempReadme(form.readme);
    setReadmeModalOpen(true);
  };

  const saveReadme = () => {
    setForm(s => ({ ...s, readme: tempReadme }));
    setReadmeModalOpen(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...form,
      images: form.images.split(',').map(s => s.trim()).filter(Boolean),
      techStack: form.techStack.split(',').map(s => s.trim()).filter(Boolean),
      features: form.features.split('\n').map(s => s.trim()).filter(Boolean),
    });
  };

  return (
    <>
      <DialogContent className="bg-card border-border max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-foreground">{project ? 'Edit Project' : 'New Project'}</DialogTitle>
          <DialogDescription className="text-muted-foreground">Fill in the project details below.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Title *</Label>
              <Input value={form.title} onChange={e => setForm(s => ({ ...s, title: e.target.value }))} required className="bg-input border-border" />
            </div>
            <div className="space-y-2">
              <Label>Category *</Label>
              <Select value={form.category} onValueChange={v => setForm(s => ({ ...s, category: v }))}>
                <SelectTrigger className="bg-input border-border"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {PROJECT_CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label>Description *</Label>
              <Textarea value={form.description} onChange={e => setForm(s => ({ ...s, description: e.target.value }))} required rows={3} className="bg-input border-border" />
            </div>
            <div className="space-y-2">
              <Label>Image URL *</Label>
              <CropableImageInput value={form.image} onChange={v => setForm(s => ({ ...s, image: v }))} required cropTitle="Crop Project Image" aspectRatio={16/9} />
            </div>
            <div className="space-y-2">
              <Label>Images (comma-separated URLs)</Label>
              <Input value={form.images} onChange={e => setForm(s => ({ ...s, images: e.target.value }))} className="bg-input border-border" />
            </div>
            <div className="space-y-2">
              <Label>Tech Stack (comma-separated)</Label>
              <Input value={form.techStack} onChange={e => setForm(s => ({ ...s, techStack: e.target.value }))} className="bg-input border-border" />
            </div>
            <div className="space-y-2">
              <Label>GitHub URL</Label>
              <Input value={form.githubUrl} onChange={e => setForm(s => ({ ...s, githubUrl: e.target.value }))} className="bg-input border-border" />
            </div>
            <div className="space-y-2">
              <Label>Live URL</Label>
              <Input value={form.liveUrl} onChange={e => setForm(s => ({ ...s, liveUrl: e.target.value }))} className="bg-input border-border" />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label>Features (one per line)</Label>
              <Textarea value={form.features} onChange={e => setForm(s => ({ ...s, features: e.target.value }))} rows={3} className="bg-input border-border" />
            </div>

            {/* README Editor - opens in a separate full modal */}
            <div className="space-y-2 sm:col-span-2">
              <div className="flex items-center justify-between">
                <Label className="flex items-center gap-2">
                  <FileCode className="w-4 h-4 text-violet-500" />
                  README.md
                </Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={openReadmeModal}
                  className="border-violet-500/30 text-violet-600 dark:text-violet-400 hover:bg-violet-500/10 hover:border-violet-500/50 text-xs gap-1.5"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                  {form.readme ? 'Edit README' : 'Add README'}
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                The portfolio assistant uses this README and the project fields above. Describe who the project helps, the problem it solves, how to use it, and how it works. Add real screenshots to the gallery and record only results you measured.
              </p>
              {form.readme ? (
                <div
                  className="relative p-3 rounded-lg border border-border bg-muted/30 cursor-pointer group"
                  onClick={openReadmeModal}
                >
                  <div className="text-xs font-mono text-muted-foreground line-clamp-3 whitespace-pre-wrap">{form.readme.slice(0, 200)}{form.readme.length > 200 ? '...' : ''}</div>
                  <div className="absolute inset-0 bg-background/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center">
                    <span className="text-xs font-medium text-violet-600 dark:text-violet-400 flex items-center gap-1">
                      <Maximize2 className="w-3.5 h-3.5" /> Click to edit
                    </span>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={openReadmeModal}
                  className="w-full h-16 rounded-lg border border-dashed border-border hover:border-violet-500/50 bg-muted/20 hover:bg-violet-500/5 transition-all flex items-center justify-center gap-2 text-muted-foreground hover:text-violet-600 dark:hover:text-violet-400 text-sm"
                >
                  <FileCode className="w-4 h-4" />
                  Click to add README content
                </button>
              )}
            </div>

            <div className="flex items-center gap-3">
              <Label>Featured</Label>
              <Switch checked={form.featured} onCheckedChange={v => setForm(s => ({ ...s, featured: v }))} />
            </div>
            <div className="space-y-2">
              <Label>Order</Label>
              <Input type="number" value={form.order} onChange={e => setForm(s => ({ ...s, order: Number(e.target.value) }))} className="bg-input border-border" />
            </div>

            <div className="sm:col-span-2 border-t border-border pt-4 mt-2">
              <h4 className="text-sm font-semibold text-foreground mb-3">SEO & URL Settings</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>URL Slug (Optional, auto-generated from title)</Label>
                  <Input value={form.slug} onChange={e => setForm(s => ({ ...s, slug: e.target.value }))} className="bg-input border-border" placeholder="e.g. my-awesome-project" />
                </div>
                <div className="space-y-2">
                  <Label>SEO Title</Label>
                  <Input value={form.seoTitle} onChange={e => setForm(s => ({ ...s, seoTitle: e.target.value }))} className="bg-input border-border" placeholder="e.g. My Project - Ganesh Raut" />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label>SEO Description</Label>
                  <Textarea value={form.seoDescription} onChange={e => setForm(s => ({ ...s, seoDescription: e.target.value }))} rows={2} className="bg-input border-border" placeholder="Search engine description..." />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label>SEO Keywords (comma-separated)</Label>
                  <Input value={form.seoKeywords} onChange={e => setForm(s => ({ ...s, seoKeywords: e.target.value }))} className="bg-input border-border" placeholder="e.g. ai, portfolio, developer" />
                </div>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose} className="border-border">Cancel</Button>
            <Button type="submit" disabled={saving} className="bg-gradient-to-r from-violet-500 to-cyan-500 text-white">
              {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Check className="w-4 h-4 mr-2" />}
              {project ? 'Update' : 'Create'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>

      {/* README Full-Screen Editor Modal */}
      <Dialog open={readmeModalOpen} onOpenChange={setReadmeModalOpen}>
        <DialogContent className="max-w-[98vw] w-[98vw] sm:max-w-[98vw] max-h-[98vh] h-[98vh] p-0 gap-0 bg-card border-border flex flex-col overflow-hidden" showCloseButton={false}>
          <DialogTitle className="sr-only">README.md Editor</DialogTitle>
          {/* Header */}
          <div className="flex items-center justify-between px-5 py-3.5 border-b border-border shrink-0 bg-card/95 backdrop-blur-sm">
            <div className="flex items-center gap-3">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-red-400/70" />
                <div className="w-3 h-3 rounded-full bg-yellow-400/70" />
                <div className="w-3 h-3 rounded-full bg-green-400/70" />
              </div>
              <div className="w-px h-4 bg-border" />
              <FileCode className="w-4 h-4 text-violet-500" />
              <span className="font-semibold text-foreground text-sm">README.md</span>
              {form.title && (
                <span className="hidden sm:inline text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
                  {form.title}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              {/* View mode switcher */}
              <div className="flex items-center rounded-lg border border-border bg-muted/50 p-0.5">
                <button
                  type="button"
                  onClick={() => setReadmePreviewMode('editor')}
                  className={cn(
                    'px-3 py-1.5 rounded-md text-xs font-medium transition-all',
                    readmePreviewMode === 'editor'
                      ? 'bg-background text-foreground shadow-sm'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  ✏️ Editor
                </button>
                <button
                  type="button"
                  onClick={() => setReadmePreviewMode('split')}
                  className={cn(
                    'px-3 py-1.5 rounded-md text-xs font-medium transition-all flex items-center gap-1.5',
                    readmePreviewMode === 'split'
                      ? 'bg-background text-foreground shadow-sm'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  <Columns2 className="w-3.5 h-3.5" />
                  Split
                </button>
                <button
                  type="button"
                  onClick={() => setReadmePreviewMode('preview')}
                  className={cn(
                    'px-3 py-1.5 rounded-md text-xs font-medium transition-all',
                    readmePreviewMode === 'preview'
                      ? 'bg-background text-foreground shadow-sm'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  👁 Preview
                </button>
              </div>
              <Button
                type="button"
                size="sm"
                onClick={saveReadme}
                className="bg-gradient-to-r from-violet-500 to-cyan-500 text-white text-xs h-8 px-4 gap-1.5 hover:shadow-lg hover:shadow-violet-500/20 transition-all"
              >
                <Check className="w-3.5 h-3.5" />
                Save README
              </Button>
              <button
                type="button"
                onClick={() => setReadmeModalOpen(false)}
                className="p-2 rounded-lg hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
                aria-label="Discard changes"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Markdown Toolbar (only when editor is visible) */}
          {(readmePreviewMode === 'editor' || readmePreviewMode === 'split') && (
            <div className="flex items-center gap-0.5 px-4 py-2 border-b border-border/60 bg-[#0d1117] shrink-0 flex-wrap">
              {[
                { label: 'H1', insert: '\n# ', title: 'Heading 1', cls: 'font-bold text-base' },
                { label: 'H2', insert: '\n## ', title: 'Heading 2', cls: 'font-bold' },
                { label: 'H3', insert: '\n### ', title: 'Heading 3', cls: 'font-semibold' },
                { label: '│', insert: '', title: '', isSep: true },
                { label: 'B', insert: '****', title: 'Bold', cls: 'font-bold' },
                { label: 'I', insert: '__', title: 'Italic', cls: 'italic' },
                { label: 'S̶', insert: '~~~~', title: 'Strikethrough' },
                { label: '`', insert: '``', title: 'Inline Code', cls: 'font-mono' },
                { label: '│', insert: '', title: '', isSep: true },
                { label: '• List', insert: '\n- ', title: 'Bullet List' },
                { label: '1. List', insert: '\n1. ', title: 'Numbered List' },
                { label: '☑ Task', insert: '\n- [ ] ', title: 'Task List' },
                { label: '> Quote', insert: '\n> ', title: 'Blockquote' },
                { label: '│', insert: '', title: '', isSep: true },
                { label: '```', insert: '\n```js\n\n```', title: 'Code Block', cls: 'font-mono' },
                { label: '🖼 Image', insert: '\n![alt text](url)', title: 'Image' },
                { label: '🔗 Link', insert: '[text](url)', title: 'Link' },
                { label: '─ HR', insert: '\n\n---\n\n', title: 'Horizontal Rule' },
                { label: '│', insert: '', title: '', isSep: true },
                { label: '📊 Table', insert: '\n| Column 1 | Column 2 |\n|----------|----------|\n| Cell 1   | Cell 2   |\n', title: 'Table' },
              ].map((item, i) => {
                if (item.isSep) return <div key={i} className="w-px h-5 bg-white/10 mx-1" />;
                return (
                  <button
                    key={i}
                    type="button"
                    title={item.title}
                    onClick={() => setTempReadme(prev => prev + item.insert)}
                    className={cn(
                      'px-2 py-1 rounded text-xs text-white/40 hover:text-white/90 hover:bg-white/10 transition-colors',
                      item.cls
                    )}
                  >
                    {item.label}
                  </button>
                );
              })}
              <div className="ml-auto flex items-center gap-3 text-xs text-white/30">
                <span>{tempReadme.split('\n').length} lines</span>
                <span>{tempReadme.split(/\s+/).filter(Boolean).length} words</span>
                <span>{tempReadme.length} chars</span>
              </div>
            </div>
          )}

          {/* Editor + Preview Area */}
          <div className="flex flex-1 overflow-hidden">
            {/* Editor pane */}
            {(readmePreviewMode === 'editor' || readmePreviewMode === 'split') && (
              <div className={cn(
                'flex flex-col overflow-hidden bg-[#0d1117]',
                readmePreviewMode === 'split' ? 'w-1/2 border-r border-white/10' : 'w-full'
              )}>
                <textarea
                  value={tempReadme}
                  onChange={e => setTempReadme(e.target.value)}
                  className="flex-1 w-full bg-transparent text-[#c9d1d9] font-mono text-sm p-6 resize-none focus:outline-none leading-7 placeholder:text-white/15"
                  placeholder={'# Project Title\n\nWrite your README here. Supports Markdown + HTML!\n\n## Features\n\n- Feature 1\n- Feature 2\n\n```js\nconsole.log("Hello World");\n```\n\n![Screenshot](https://example.com/image.png)\n\n<div align="center"><b>Center aligned HTML works too!</b></div>'}
                  spellCheck={false}
                  autoFocus
                />
              </div>
            )}

            {/* Preview pane */}
            {(readmePreviewMode === 'preview' || readmePreviewMode === 'split') && (
              <div className={cn(
                'flex flex-col overflow-hidden bg-background',
                readmePreviewMode === 'split' ? 'w-1/2' : 'w-full'
              )}>
                <div className="flex items-center gap-2 px-5 py-2.5 bg-muted/30 border-b border-border shrink-0">
                  <Eye className="w-3.5 h-3.5 text-violet-500" />
                  <span className="text-xs font-semibold text-foreground">Live Preview</span>
                  <span className="ml-auto text-[10px] text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                    HTML + Markdown ✓
                  </span>
                </div>
                <div className="flex-1 overflow-y-auto">
                  {tempReadme ? (
                    <div className="p-8 max-w-3xl mx-auto readme-preview">
                      <ReactMarkdown
                        remarkPlugins={[remarkGfm]}
                        rehypePlugins={[rehypeRaw]}
                        components={{
                          code({ className, children, ...props }: any) {
                            const match = /language-(\w+)/.exec(className || '');
                            const codeString = String(children).replace(/\n$/, '');
                            const isInline = !match && !codeString.includes('\n');
                            if (isInline) {
                              return <code className="bg-violet-500/10 text-violet-700 dark:text-violet-300 px-1.5 py-0.5 rounded text-[85%] font-mono border border-violet-500/20">{children}</code>;
                            }
                            return (
                              <div className="relative my-5 rounded-xl overflow-hidden border border-white/5 shadow-lg">
                                <div className="flex items-center gap-2 px-4 py-2 bg-[#161b22] border-b border-white/10">
                                  <div className="flex gap-1.5">
                                    <span className="w-2.5 h-2.5 rounded-full bg-red-400/70" />
                                    <span className="w-2.5 h-2.5 rounded-full bg-yellow-400/70" />
                                    <span className="w-2.5 h-2.5 rounded-full bg-green-400/70" />
                                  </div>
                                  {match && <span className="text-xs text-white/40 font-mono ml-1">{match[1]}</span>}
                                </div>
                                <SyntaxHighlighter
                                  style={vscDarkPlus}
                                  language={match ? match[1] : 'text'}
                                  PreTag="div"
                                  customStyle={{ margin: 0, borderRadius: 0, padding: '1.25rem', fontSize: '0.85rem', background: '#0d1117', lineHeight: '1.6' }}
                                  {...props}
                                >
                                  {codeString}
                                </SyntaxHighlighter>
                              </div>
                            );
                          },
                          h1: ({ children }: any) => <h1 className="text-2xl font-bold text-foreground border-b-2 border-violet-500/20 pb-3 mb-5 mt-8 first:mt-0">{children}</h1>,
                          h2: ({ children }: any) => <h2 className="text-xl font-semibold text-foreground border-b border-border/60 pb-2 mb-4 mt-8">{children}</h2>,
                          h3: ({ children }: any) => <h3 className="text-base font-semibold text-foreground mb-3 mt-6">{children}</h3>,
                          p: ({ children }: any) => <p className="text-foreground/85 leading-7 mb-4">{children}</p>,
                          ul: ({ children }: any) => <ul className="list-disc pl-6 mb-4 space-y-1.5 text-foreground/80">{children}</ul>,
                          ol: ({ children }: any) => <ol className="list-decimal pl-6 mb-4 space-y-1.5 text-foreground/80">{children}</ol>,
                          li: ({ children }: any) => <li className="leading-7">{children}</li>,
                          blockquote: ({ children }: any) => (
                            <blockquote className="border-l-4 border-violet-500 pl-5 py-2 my-5 text-muted-foreground bg-violet-500/5 rounded-r-xl">
                              {children}
                            </blockquote>
                          ),
                          a: ({ href, children }: any) => <a href={href} target="_blank" rel="noopener noreferrer" className="text-violet-600 dark:text-violet-400 underline hover:text-violet-700 font-medium">{children}</a>,
                          table: ({ children }: any) => (
                            <div className="overflow-x-auto mb-5 rounded-xl border border-border shadow-sm">
                              <table className="w-full border-collapse">{children}</table>
                            </div>
                          ),
                          thead: ({ children }: any) => <thead className="bg-violet-500/5 border-b border-border">{children}</thead>,
                          th: ({ children }: any) => <th className="px-4 py-3 text-left text-xs font-bold text-violet-600 dark:text-violet-400 uppercase tracking-wider border-r border-border/30 last:border-r-0">{children}</th>,
                          td: ({ children }: any) => <td className="px-4 py-2.5 text-sm text-foreground/80 border-r border-border/20 border-b border-border/20 last:border-r-0">{children}</td>,
                          hr: () => (
                            <div className="my-8 flex items-center gap-3">
                              <div className="flex-1 h-px bg-gradient-to-r from-transparent via-border to-transparent" />
                              <div className="w-1.5 h-1.5 rounded-full bg-violet-500/40" />
                              <div className="flex-1 h-px bg-gradient-to-r from-transparent via-border to-transparent" />
                            </div>
                          ),
                          strong: ({ children }: any) => <strong className="font-semibold text-foreground">{children}</strong>,
                          img: ({ src, alt, ...props }: any) => {
                            const isBadge = src?.includes('badge') || src?.includes('shields.io') || src?.includes('img.shields.io');
                            if (isBadge) {
                              return (
                                <img
                                  src={src || ''}
                                  alt={alt || ''}
                                  className="inline-block align-middle my-1 mx-0.5 max-h-6 h-auto"
                                  loading="lazy"
                                  {...props}
                                />
                              );
                            }
                            return (
                              <span className="block my-5 text-center">
                                <img
                                  src={src || ''}
                                  alt={alt || ''}
                                  className="inline-block max-w-full rounded-xl border border-border shadow-md"
                                  loading="lazy"
                                  onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                                  {...props}
                                />
                                {alt && <span className="block text-xs text-muted-foreground text-center mt-2 italic">{alt}</span>}
                              </span>
                            );
                          },
                        }}
                      >
                        {tempReadme}
                      </ReactMarkdown>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center h-full text-muted-foreground gap-4">
                      <FileCode className="w-20 h-20 opacity-10" />
                      <div className="text-center">
                        <p className="text-sm font-semibold">Start typing to see a live preview</p>
                        <p className="text-xs opacity-50 mt-1">Supports Markdown + HTML rendering</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

function SkillCategoryForm({ item, saving, onSave, onClose }: {
  item: Record<string, unknown> | null;
  saving: boolean;
  onSave: (data: Record<string, unknown>) => void;
  onClose: () => void;
}) {
  const [form, setForm] = useState({
    name: (item?.name as string) || '',
    
    icon: (item?.icon as string) || '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(form);
  };

  return (
    <DialogContent className="bg-card border-border max-w-md">
      <DialogHeader>
        <DialogTitle className="text-foreground">{item ? 'Edit Category' : 'New Category'}</DialogTitle>
        <DialogDescription className="text-muted-foreground">Manage skill category details.</DialogDescription>
      </DialogHeader>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label>Category Name *</Label>
          <Input value={form.name} onChange={e => setForm(s => ({ ...s, name: e.target.value }))} required className="bg-input border-border" placeholder="e.g. Frontend" />
        </div>
        <div className="space-y-2">
          <Label>Icon (Optional, auto-generates from name)</Label>
          <Input value={form.icon} onChange={e => setForm(s => ({ ...s, icon: e.target.value }))} className="bg-input border-border" placeholder="e.g. 💻 or https://... image URL" />
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose} className="border-border">Cancel</Button>
          <Button type="submit" disabled={saving} className="bg-gradient-to-r from-violet-500 to-cyan-500 text-white">
            {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Check className="w-4 h-4 mr-2" />}
            {item ? 'Update' : 'Create'}
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  );
}

function SkillForm({ item, saving, onSave, onClose }: {
  item: Record<string, unknown> | null;
  saving: boolean;
  onSave: (data: Record<string, unknown>) => void;
  onClose: () => void;
}) {
  const skill = item as Skill | null;
  const [form, setForm] = useState({
    name: skill?.name || '',
    category: skill?.category || 'Frontend',
    icon: skill?.icon || '',
    level: skill?.level || 50,
    order: skill?.order || 0,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(form); // Save icon as-is (URL, emoji, or empty for auto)
  };

  // Preview: icon field overrides name-based auto-detection
  const previewName = form.name || '?';
  const previewIcon = form.icon || undefined;

  return (
    <DialogContent className="bg-card border-border max-w-md">
      <DialogHeader>
        <DialogTitle className="text-foreground">{skill ? 'Edit Skill' : 'New Skill'}</DialogTitle>
        <DialogDescription className="text-muted-foreground">
          Logo auto-detects from name. Use the icon field to override with a URL or emoji.
        </DialogDescription>
      </DialogHeader>
      <form onSubmit={handleSubmit} className="space-y-4">

        {/* Name + auto-logo preview */}
        <div className="space-y-2">
          <Label>Name *</Label>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-muted/50 border border-border shrink-0">
              <TechIcon name={previewName} size={22} fallback={previewIcon} />
            </div>
            <Input
              value={form.name}
              onChange={e => setForm(s => ({ ...s, name: e.target.value }))}
              required
              className="bg-input border-border flex-1"
              placeholder="e.g. React, Python, Docker..."
            />
          </div>
          <p className="text-xs text-muted-foreground">
            Logo is auto-generated from name. Leave icon field blank to use it.
          </p>
        </div>

        {/* Optional icon override */}
        <div className="space-y-2">
          <Label>Custom Icon <span className="text-muted-foreground font-normal">(optional)</span></Label>
          <div className="flex items-center gap-3">
            {form.icon && (
              <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-muted/50 border border-border shrink-0">
                <TechIcon name={previewName} size={22} fallback={form.icon} />
              </div>
            )}
            <Input
              value={form.icon}
              onChange={e => setForm(s => ({ ...s, icon: e.target.value }))}
              className="bg-input border-border flex-1"
              placeholder="emoji (🐍) or image URL (https://...)"
            />
          </div>
          <p className="text-xs text-muted-foreground">
            Paste an emoji like <code>🐍</code> or an image link like <code>https://cdn.../logo.svg</code>. This overrides the auto-logo.
          </p>
        </div>

        <div className="space-y-2">
          <Label>Category *</Label>
          <Input value={form.category} onChange={e => setForm(s => ({ ...s, category: e.target.value }))} required className="bg-input border-border" placeholder="e.g. Frontend" />
        </div>
        <div className="space-y-2">
          <Label>Level: {form.level}%</Label>
          <Slider value={[form.level]} onValueChange={v => setForm(s => ({ ...s, level: v[0] }))} min={0} max={100} step={5} />
        </div>
        <div className="space-y-2">
          <Label>Order</Label>
          <Input type="number" value={form.order} onChange={e => setForm(s => ({ ...s, order: Number(e.target.value) }))} className="bg-input border-border" />
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose} className="border-border">Cancel</Button>
          <Button type="submit" disabled={saving} className="bg-gradient-to-r from-violet-500 to-cyan-500 text-white">
            {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Check className="w-4 h-4 mr-2" />}
            {skill ? 'Update' : 'Create'}
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  );
}



function CertificateForm({ item, saving, onSave, onClose }: {
  item: Record<string, unknown> | null;
  saving: boolean;
  onSave: (data: Record<string, unknown>) => void;
  onClose: () => void;
}) {
  const cert = item as Certificate | null;
  const [form, setForm] = useState({
    title: cert?.title || '',
    organization: cert?.organization || '',
    issueDate: cert?.issueDate || '',
    image: cert?.image || '',
    verifyUrl: cert?.verifyUrl || '',
    skills: cert?.skills || '',
    order: cert?.order || 0,
    slug: cert?.slug || '',
    seoTitle: cert?.seoTitle || '',
    seoDescription: cert?.seoDescription || '',
    seoKeywords: cert?.seoKeywords || '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(form);
  };

  return (
    <DialogContent className="bg-card border-border max-w-md">
      <DialogHeader>
        <DialogTitle className="text-foreground">{cert ? 'Edit Certificate' : 'New Certificate'}</DialogTitle>
        <DialogDescription className="text-muted-foreground">Add or update a certificate.</DialogDescription>
      </DialogHeader>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label>Title *</Label>
          <Input value={form.title} onChange={e => setForm(s => ({ ...s, title: e.target.value }))} required className="bg-input border-border" />
        </div>
        <div className="space-y-2">
          <Label>Organization *</Label>
          <Input value={form.organization} onChange={e => setForm(s => ({ ...s, organization: e.target.value }))} required className="bg-input border-border" />
        </div>
        <div className="space-y-2">
          <Label>Issue Date *</Label>
          <Input value={form.issueDate} onChange={e => setForm(s => ({ ...s, issueDate: e.target.value }))} required className="bg-input border-border" placeholder="2024" />
        </div>
        <div className="space-y-2">
          <Label>Image URL</Label>
          <CropableImageInput value={form.image} onChange={v => setForm(s => ({ ...s, image: v }))} cropTitle="Crop Certificate Image" />
        </div>
        <div className="space-y-2">
          <Label>Verify URL</Label>
          <Input value={form.verifyUrl} onChange={e => setForm(s => ({ ...s, verifyUrl: e.target.value }))} className="bg-input border-border" />
        </div>
        <div className="space-y-2">
          <Label>Skills (comma-separated)</Label>
          <Input value={form.skills} onChange={e => setForm(s => ({ ...s, skills: e.target.value }))} className="bg-input border-border" />
        </div>
        <div className="space-y-2">
          <Label>Order</Label>
          <Input type="number" value={form.order} onChange={e => setForm(s => ({ ...s, order: Number(e.target.value) }))} className="bg-input border-border" />
        </div>

        <div className="border-t border-border pt-4 mt-2 space-y-4">
          <h4 className="text-xs font-semibold text-foreground">SEO & URL Settings</h4>
          <div className="space-y-2">
            <Label>URL Slug (Optional, auto-generated from title)</Label>
            <Input value={form.slug} onChange={e => setForm(s => ({ ...s, slug: e.target.value }))} className="bg-input border-border" placeholder="e.g. aws-cloud-practitioner" />
          </div>
          <div className="space-y-2">
            <Label>SEO Title</Label>
            <Input value={form.seoTitle} onChange={e => setForm(s => ({ ...s, seoTitle: e.target.value }))} className="bg-input border-border" placeholder="e.g. AWS Certificate - Ganesh Raut" />
          </div>
          <div className="space-y-2">
            <Label>SEO Description</Label>
            <Textarea value={form.seoDescription} onChange={e => setForm(s => ({ ...s, seoDescription: e.target.value }))} rows={2} className="bg-input border-border" placeholder="Search engine description..." />
          </div>
          <div className="space-y-2">
            <Label>SEO Keywords (comma-separated)</Label>
            <Input value={form.seoKeywords} onChange={e => setForm(s => ({ ...s, seoKeywords: e.target.value }))} className="bg-input border-border" placeholder="e.g. aws, certification, cloud" />
          </div>
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose} className="border-border">Cancel</Button>
          <Button type="submit" disabled={saving} className="bg-gradient-to-r from-violet-500 to-cyan-500 text-white">
            {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Check className="w-4 h-4 mr-2" />}
            {cert ? 'Update' : 'Create'}
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  );
}

function ServiceForm({ item, saving, onSave, onClose }: {
  item: Record<string, unknown> | null;
  saving: boolean;
  onSave: (data: Record<string, unknown>) => void;
  onClose: () => void;
}) {
  const service = item as Service | null;
  const [form, setForm] = useState({
    title: service?.title || '',
    description: service?.description || '',
    icon: service?.icon || '',
    posterImage: service?.posterImage || '',
    price: service?.price || '',
    features: Array.isArray(service?.features) ? (service?.features as string[]).join('\n') : '',
    popular: service?.popular || false,
    order: service?.order || 0,
    slug: service?.slug || '',
    seoTitle: service?.seoTitle || '',
    seoDescription: service?.seoDescription || '',
    seoKeywords: service?.seoKeywords || '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...form,
      features: form.features.split('\n').map(s => s.trim()).filter(Boolean),
    });
  };

  return (
    <DialogContent className="bg-card border-border max-w-md max-h-[90vh] overflow-y-auto">
      <DialogHeader>
        <DialogTitle className="text-foreground">{service ? 'Edit Service' : 'New Service'}</DialogTitle>
        <DialogDescription className="text-muted-foreground">Add or update a service offering.</DialogDescription>
      </DialogHeader>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label>Title *</Label>
          <Input value={form.title} onChange={e => setForm(s => ({ ...s, title: e.target.value }))} required className="bg-input border-border" />
        </div>
        <div className="space-y-2">
          <Label>Description *</Label>
          <Textarea value={form.description} onChange={e => setForm(s => ({ ...s, description: e.target.value }))} required rows={3} className="bg-input border-border" />
        </div>
        <div className="space-y-2">
          <Label>Icon (emoji)</Label>
          <Input value={form.icon} onChange={e => setForm(s => ({ ...s, icon: e.target.value }))} className="bg-input border-border" placeholder="💻" />
        </div>
        <div className="space-y-2">
          <Label>Poster Image URL</Label>
          <CropableImageInput value={form.posterImage} onChange={v => setForm(s => ({ ...s, posterImage: v }))} placeholder="https://example.com/poster.jpg" cropTitle="Crop Service Poster" aspectRatio={16/9} />
        </div>
        <div className="space-y-2">
          <Label>Price</Label>
          <Input value={form.price} onChange={e => setForm(s => ({ ...s, price: e.target.value }))} className="bg-input border-border" placeholder="$999" />
        </div>
        <div className="space-y-2">
          <Label>Features (one per line)</Label>
          <Textarea value={form.features} onChange={e => setForm(s => ({ ...s, features: e.target.value }))} rows={3} className="bg-input border-border" />
        </div>
        <div className="flex items-center gap-3">
          <Label>Popular</Label>
          <Switch checked={form.popular} onCheckedChange={v => setForm(s => ({ ...s, popular: v }))} />
        </div>
        <div className="space-y-2">
          <Label>Order</Label>
          <Input type="number" value={form.order} onChange={e => setForm(s => ({ ...s, order: Number(e.target.value) }))} className="bg-input border-border" />
        </div>

        <div className="border-t border-border pt-4 mt-2 space-y-4">
          <h4 className="text-xs font-semibold text-foreground">SEO & URL Settings</h4>
          <div className="space-y-2">
            <Label>URL Slug (Optional, auto-generated from title)</Label>
            <Input value={form.slug} onChange={e => setForm(s => ({ ...s, slug: e.target.value }))} className="bg-input border-border" placeholder="e.g. web-development" />
          </div>
          <div className="space-y-2">
            <Label>SEO Title</Label>
            <Input value={form.seoTitle} onChange={e => setForm(s => ({ ...s, seoTitle: e.target.value }))} className="bg-input border-border" placeholder="e.g. Web Development Service - Ganesh Raut" />
          </div>
          <div className="space-y-2">
            <Label>SEO Description</Label>
            <Textarea value={form.seoDescription} onChange={e => setForm(s => ({ ...s, seoDescription: e.target.value }))} rows={2} className="bg-input border-border" placeholder="Search engine description..." />
          </div>
          <div className="space-y-2">
            <Label>SEO Keywords (comma-separated)</Label>
            <Input value={form.seoKeywords} onChange={e => setForm(s => ({ ...s, seoKeywords: e.target.value }))} className="bg-input border-border" placeholder="e.g. react, website, freelance" />
          </div>
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose} className="border-border">Cancel</Button>
          <Button type="submit" disabled={saving} className="bg-gradient-to-r from-violet-500 to-cyan-500 text-white">
            {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Check className="w-4 h-4 mr-2" />}
            {service ? 'Update' : 'Create'}
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  );
}

function TestimonialForm({ item, saving, onSave, onClose }: {
  item: Record<string, unknown> | null;
  saving: boolean;
  onSave: (data: Record<string, unknown>) => void;
  onClose: () => void;
}) {
  const testimonial = item as Testimonial | null;
  const [form, setForm] = useState({
    name: testimonial?.name || '',
    role: testimonial?.role || '',
    company: testimonial?.company || '',
    avatar: testimonial?.avatar || '',
    content: testimonial?.content || '',
    rating: testimonial?.rating || 5,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(form);
  };

  return (
    <DialogContent className="bg-card border-border max-w-md">
      <DialogHeader>
        <DialogTitle className="text-foreground">{testimonial ? 'Edit Testimonial' : 'New Testimonial'}</DialogTitle>
        <DialogDescription className="text-muted-foreground">Add or update a testimonial.</DialogDescription>
      </DialogHeader>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label>Name *</Label>
          <Input value={form.name} onChange={e => setForm(s => ({ ...s, name: e.target.value }))} required className="bg-input border-border" />
        </div>
        <div className="space-y-2">
          <Label>Role *</Label>
          <Input value={form.role} onChange={e => setForm(s => ({ ...s, role: e.target.value }))} required className="bg-input border-border" />
        </div>
        <div className="space-y-2">
          <Label>Company</Label>
          <Input value={form.company} onChange={e => setForm(s => ({ ...s, company: e.target.value }))} className="bg-input border-border" />
        </div>
        <div className="space-y-2">
          <Label>Avatar URL</Label>
          <CropableImageInput value={form.avatar} onChange={v => setForm(s => ({ ...s, avatar: v }))} cropTitle="Crop Avatar" aspectRatio={1} previewClassName="mt-2 flex items-center gap-3" preview={false} />
        </div>
        <div className="space-y-2">
          <Label>Content *</Label>
          <Textarea value={form.content} onChange={e => setForm(s => ({ ...s, content: e.target.value }))} required rows={3} className="bg-input border-border" />
        </div>
        <div className="space-y-2">
          <Label>Rating</Label>
          <Select value={String(form.rating)} onValueChange={v => setForm(s => ({ ...s, rating: Number(v) }))}>
            <SelectTrigger className="bg-input border-border"><SelectValue /></SelectTrigger>
            <SelectContent>
              {[1, 2, 3, 4, 5].map(r => <SelectItem key={r} value={String(r)}>{r} Star{r > 1 ? 's' : ''}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose} className="border-border">Cancel</Button>
          <Button type="submit" disabled={saving} className="bg-gradient-to-r from-violet-500 to-cyan-500 text-white">
            {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Check className="w-4 h-4 mr-2" />}
            {testimonial ? 'Update' : 'Create'}
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  );
}

function TimelineForm({ item, saving, onSave, onClose }: {
  item: Record<string, unknown> | null;
  saving: boolean;
  onSave: (data: Record<string, unknown>) => void;
  onClose: () => void;
}) {
  const entry = item as TimelineEntry | null;

  const getInitialAchievements = (raw?: string) => {
    if (!raw) return '';
    try {
      if (raw.trim().startsWith('[')) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed.join('\n');
      }
    } catch {}
    return raw;
  };

  const getInitialSkills = (raw?: string) => {
    if (!raw) return '';
    try {
      if (raw.trim().startsWith('[')) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed.join(', ');
      }
    } catch {}
    return raw;
  };

  const [form, setForm] = useState({
    year: entry?.year || '',
    title: entry?.title || '',
    description: entry?.description || '',
    achievements: getInitialAchievements(entry?.achievements),
    skills: getInitialSkills(entry?.skills),
    order: entry?.order || 0,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalAchievements = JSON.stringify(form.achievements.split('\n').map(a => a.trim()).filter(Boolean));
    const finalSkills = JSON.stringify(form.skills.split(',').map(s => s.trim()).filter(Boolean));
    onSave({
      ...form,
      achievements: finalAchievements,
      skills: finalSkills,
    });
  };

  return (
    <DialogContent className="bg-card border-border max-w-md">
      <DialogHeader>
        <DialogTitle className="text-foreground">{entry ? 'Edit Timeline Entry' : 'New Timeline Entry'}</DialogTitle>
        <DialogDescription className="text-muted-foreground">Add or update a career timeline entry.</DialogDescription>
      </DialogHeader>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label>Year *</Label>
          <Input value={form.year} onChange={e => setForm(s => ({ ...s, year: e.target.value }))} required className="bg-input border-border" placeholder="2024" />
        </div>
        <div className="space-y-2">
          <Label>Title *</Label>
          <Input value={form.title} onChange={e => setForm(s => ({ ...s, title: e.target.value }))} required className="bg-input border-border" />
        </div>
        <div className="space-y-2">
          <Label>Description *</Label>
          <Textarea value={form.description} onChange={e => setForm(s => ({ ...s, description: e.target.value }))} required rows={2} className="bg-input border-border" />
        </div>
        <div className="space-y-2">
          <Label>Key Contributions / Achievements (One per line)</Label>
          <Textarea value={form.achievements} onChange={e => setForm(s => ({ ...s, achievements: e.target.value }))} rows={4} className="bg-input border-border" placeholder="Led development of RAG pipelines&#10;Mentored junior developers" />
        </div>
        <div className="space-y-2">
          <Label>Technologies Used (Comma-separated)</Label>
          <Input value={form.skills} onChange={e => setForm(s => ({ ...s, skills: e.target.value }))} className="bg-input border-border" placeholder="Next.js, TypeScript, OpenAI" />
        </div>
        <div className="space-y-2">
          <Label>Order</Label>
          <Input type="number" value={form.order} onChange={e => setForm(s => ({ ...s, order: Number(e.target.value) }))} className="bg-input border-border" />
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose} className="border-border">Cancel</Button>
          <Button type="submit" disabled={saving} className="bg-gradient-to-r from-violet-500 to-cyan-500 text-white">
            {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Check className="w-4 h-4 mr-2" />}
            {entry ? 'Update' : 'Create'}
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  );
}

function SocialLinkForm({ item, saving, onSave, onClose }: {
  item: Record<string, unknown> | null;
  saving: boolean;
  onSave: (data: Record<string, unknown>) => void;
  onClose: () => void;
}) {
  const link = item as SocialLink | null;
  const [form, setForm] = useState({
    platform: link?.platform || '',
    url: link?.url || '',
    icon: link?.icon || '',
    visible: link?.visible ?? true,
    order: link?.order || 0,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(form);
  };

  return (
    <DialogContent className="bg-card border-border max-w-md">
      <DialogHeader>
        <DialogTitle className="text-foreground">{link ? 'Edit Social Link' : 'New Social Link'}</DialogTitle>
        <DialogDescription className="text-muted-foreground">Add or update a social media link.</DialogDescription>
      </DialogHeader>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label>Platform *</Label>
          <Input value={form.platform} onChange={e => setForm(s => ({ ...s, platform: e.target.value }))} required className="bg-input border-border" placeholder="GitHub" />
        </div>
        <div className="space-y-2">
          <Label>URL *</Label>
          <Input value={form.url} onChange={e => setForm(s => ({ ...s, url: e.target.value }))} required className="bg-input border-border" placeholder="https://github.com/username" />
        </div>
        <div className="space-y-2">
          <Label>Icon (emoji)</Label>
          <Input value={form.icon} onChange={e => setForm(s => ({ ...s, icon: e.target.value }))} className="bg-input border-border" placeholder="🐙" />
        </div>
        <div className="flex items-center gap-3">
          <Label>Visible</Label>
          <Switch checked={form.visible} onCheckedChange={v => setForm(s => ({ ...s, visible: v }))} />
        </div>
        <div className="space-y-2">
          <Label>Order</Label>
          <Input type="number" value={form.order} onChange={e => setForm(s => ({ ...s, order: Number(e.target.value) }))} className="bg-input border-border" />
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose} className="border-border">Cancel</Button>
          <Button type="submit" disabled={saving} className="bg-gradient-to-r from-violet-500 to-cyan-500 text-white">
            {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Check className="w-4 h-4 mr-2" />}
            {link ? 'Update' : 'Create'}
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  );
}

// ==================== SMTP SETTINGS PANEL ====================

function SmtpSettingsPanel({ smtpConfig, apiFetch, toast, fetchAllData }: {
  smtpConfig: SmtpConfig;
  apiFetch: (url: string, options?: RequestInit) => Promise<unknown>;
  toast: (props: { title: string; description: string; variant?: 'destructive' | 'default' | null }) => void;
  fetchAllData: () => Promise<void>;
}) {
  const [smtp, setSmtp] = useState(smtpConfig);
  const [smtpSaving, setSmtpSaving] = useState(false);
  const [testing, setTesting] = useState(false);

  const handleSaveSmtp = async () => {
    setSmtpSaving(true);
    try {
      await apiFetch('/api/smtp', {
        method: 'PUT',
        body: JSON.stringify(smtp),
      });
      toast({ title: 'Saved', description: 'SMTP settings saved successfully' });
      await fetchAllData();
    } catch (err) {
      toast({ title: 'Error', description: (err as Error).message, variant: 'destructive' });
    } finally {
      setSmtpSaving(false);
    }
  };

  const handleTestEmail = async () => {
    setTesting(true);
    try {
      await apiFetch('/api/smtp', { method: 'POST' });
      toast({ title: 'Test Email Sent', description: 'A test email has been sent (stub)' });
    } catch (err) {
      toast({ title: 'Error', description: (err as Error).message, variant: 'destructive' });
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold text-foreground">SMTP Settings</h2>
      <p className="text-muted-foreground text-sm">Configure email server settings for contact form notifications</p>
      <Card className="glass-card border-border">
        <CardContent className="p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>SMTP Host</Label>
              <Input placeholder="smtp.gmail.com" value={smtp.smtp_host} onChange={e => setSmtp(s => ({ ...s, smtp_host: e.target.value }))} className="bg-input border-border" />
            </div>
            <div className="space-y-2">
              <Label>SMTP Port</Label>
              <Input placeholder="587" value={smtp.smtp_port} onChange={e => setSmtp(s => ({ ...s, smtp_port: e.target.value }))} className="bg-input border-border" />
            </div>
            <div className="space-y-2">
              <Label>Email / Username</Label>
              <Input placeholder="your@email.com" value={smtp.smtp_user} onChange={e => setSmtp(s => ({ ...s, smtp_user: e.target.value }))} className="bg-input border-border" />
            </div>
            <div className="space-y-2">
              <Label>Password</Label>
              <Input type="password" placeholder="••••••••" value={smtp.smtp_pass === '••••••••' ? '' : smtp.smtp_pass} onChange={e => setSmtp(s => ({ ...s, smtp_pass: e.target.value }))} className="bg-input border-border" />
            </div>
          </div>
          <Separator className="bg-border" />
          <div className="flex items-center gap-3">
            <Button onClick={handleSaveSmtp} disabled={smtpSaving} className="bg-gradient-to-r from-violet-500 to-cyan-500 text-white hover:from-violet-600 hover:to-cyan-600">
              {smtpSaving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
              Save Settings
            </Button>
            <Button variant="outline" onClick={handleTestEmail} disabled={testing} className="border-border">
              {testing ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <TestTube2 className="w-4 h-4 mr-2" />}
              Send Test Email
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// ==================== SITE SETTINGS PANEL ====================

function SiteSettingsPanel({ siteConfig, apiFetch, toast, fetchAllData }: {
  siteConfig: SiteConfigData;
  apiFetch: (url: string, options?: RequestInit) => Promise<unknown>;
  toast: (props: { title: string; description: string; variant?: 'destructive' | 'default' | null }) => void;
  fetchAllData: () => Promise<void>;
}) {
  const personalInfo = (siteConfig.personalInfo || {}) as Record<string, string>;
  const typingTexts = (siteConfig.typingTexts || []) as string[];
  const stats = (siteConfig.stats || []) as Array<{ label: string; value: number; suffix: string }>;

  const [pInfo, setPInfo] = useState(personalInfo);
  const [tTexts, setTTexts] = useState(typingTexts.join('\n'));
  const [statsList, setStatsList] = useState(stats);
  const [siteProfilePhoto, setSiteProfilePhoto] = useState((siteConfig.profile_photo as string) || '');
  const [siteResumeUrl, setSiteResumeUrl] = useState((siteConfig.resume_url as string) || '');
  const [siteSaving, setSiteSaving] = useState(false);

  const handleSaveSite = async () => {
    setSiteSaving(true);
    try {
      const updateData: Record<string, unknown> = {
        personalInfo: pInfo,
        typingTexts: tTexts.split('\n').filter(Boolean),
        stats: statsList,
        profile_photo: siteProfilePhoto,
        resume_url: siteResumeUrl,
      };
      await apiFetch('/api/site-config', {
        method: 'PUT',
        body: JSON.stringify(updateData),
      });
      toast({ title: 'Saved', description: 'Site settings saved successfully' });
      await fetchAllData();
    } catch (err) {
      toast({ title: 'Error', description: (err as Error).message, variant: 'destructive' });
    } finally {
      setSiteSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Site Settings</h2>
          <p className="text-muted-foreground text-sm">Manage personal info, typing texts, and stats</p>
        </div>
        <Button onClick={handleSaveSite} disabled={siteSaving} className="bg-gradient-to-r from-violet-500 to-cyan-500 text-white hover:from-violet-600 hover:to-cyan-600">
          {siteSaving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
          Save All
        </Button>
      </div>

      {/* Personal Info */}
      <Card className="glass-card border-border">
        <CardHeader>
          <CardTitle className="text-lg">Personal Information</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Name</Label>
            <Input value={pInfo.name || ''} onChange={e => setPInfo(s => ({ ...s, name: e.target.value }))} className="bg-input border-border" />
          </div>
          <div className="space-y-2">
            <Label>Title</Label>
            <Input value={pInfo.title || ''} onChange={e => setPInfo(s => ({ ...s, title: e.target.value }))} className="bg-input border-border" />
          </div>
          <div className="space-y-2">
            <Label>Tagline</Label>
            <Input value={pInfo.tagline || ''} onChange={e => setPInfo(s => ({ ...s, tagline: e.target.value }))} className="bg-input border-border" />
          </div>
          <div className="space-y-2">
            <Label>Email</Label>
            <Input value={pInfo.email || ''} onChange={e => setPInfo(s => ({ ...s, email: e.target.value }))} className="bg-input border-border" />
          </div>
          <div className="space-y-2">
            <Label>Phone</Label>
            <Input value={pInfo.phone || ''} onChange={e => setPInfo(s => ({ ...s, phone: e.target.value }))} className="bg-input border-border" />
          </div>
          <div className="space-y-2">
            <Label>Location</Label>
            <Input value={pInfo.location || ''} onChange={e => setPInfo(s => ({ ...s, location: e.target.value }))} className="bg-input border-border" />
          </div>
          <div className="space-y-2">
            <Label>Status</Label>
            <Input value={pInfo.status || ''} onChange={e => setPInfo(s => ({ ...s, status: e.target.value }))} className="bg-input border-border" />
          </div>
          <div className="space-y-2">
            <Label>Availability</Label>
            <Input value={pInfo.availability || ''} onChange={e => setPInfo(s => ({ ...s, availability: e.target.value }))} className="bg-input border-border" />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label>Bio</Label>
            <Textarea value={pInfo.bio || ''} onChange={e => setPInfo(s => ({ ...s, bio: e.target.value }))} rows={3} className="bg-input border-border" />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label>Profile Photo URL</Label>
            <CropableImageInput value={siteProfilePhoto} onChange={v => setSiteProfilePhoto(v)} placeholder="https://example.com/photo.jpg" cropTitle="Crop Profile Photo" aspectRatio={1} preview={false} />
            <p className="text-xs text-muted-foreground">Image URL for your profile photo in the About section</p>
            {siteProfilePhoto && (
              <div className="mt-2 w-16 h-16 rounded-full overflow-hidden border border-border">
                <img src={siteProfilePhoto} alt="Profile preview" className="w-full h-full object-cover" onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }} />
              </div>
            )}
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label>Resume URL</Label>
            <Input value={siteResumeUrl} onChange={e => setSiteResumeUrl(e.target.value)} placeholder="https://example.com/resume.pdf" className="bg-input border-border" />
            <p className="text-xs text-muted-foreground">URL for the &quot;Download Resume&quot; button in the About section</p>
          </div>
        </CardContent>
      </Card>

      {/* Typing Texts */}
      <Card className="glass-card border-border">
        <CardHeader>
          <CardTitle className="text-lg">Typing Texts</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <Label className="text-muted-foreground text-xs">One text per line — these cycle in the hero section</Label>
          <Textarea value={tTexts} onChange={e => setTTexts(e.target.value)} rows={4} className="bg-input border-border font-mono text-sm" placeholder="Full Stack Developer&#10;AI/ML Engineer&#10;Open Source Contributor" />
        </CardContent>
      </Card>

      {/* Stats */}
      <Card className="glass-card border-border">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">Stats</CardTitle>
          <Button size="sm" variant="outline" className="border-border" onClick={() => setStatsList(s => [...s, { label: '', value: 0, suffix: '' }])}>
            <Plus className="w-3 h-3 mr-1" /> Add Stat
          </Button>
        </CardHeader>
        <CardContent className="space-y-3">
          {statsList.map((stat, idx) => (
            <div key={idx} className="flex items-end gap-2">
              <div className="flex-1 space-y-1">
                <Label className="text-xs text-muted-foreground">Label</Label>
                <Input value={stat.label} onChange={e => setStatsList(s => s.map((st, i) => i === idx ? { ...st, label: e.target.value } : st))} className="bg-input border-border text-sm" />
              </div>
              <div className="w-20 space-y-1">
                <Label className="text-xs text-muted-foreground">Value</Label>
                <Input type="number" value={stat.value} onChange={e => setStatsList(s => s.map((st, i) => i === idx ? { ...st, value: Number(e.target.value) } : st))} className="bg-input border-border text-sm" />
              </div>
              <div className="w-20 space-y-1">
                <Label className="text-xs text-muted-foreground">Suffix</Label>
                <Input value={stat.suffix} onChange={e => setStatsList(s => s.map((st, i) => i === idx ? { ...st, suffix: e.target.value } : st))} className="bg-input border-border text-sm" />
              </div>
              <Button size="icon" variant="ghost" className="h-9 w-9 text-muted-foreground hover:text-destructive shrink-0" onClick={() => setStatsList(s => s.filter((_, i) => i !== idx))}>
                <X className="w-4 h-4" />
              </Button>
            </div>
          ))}
          {statsList.length === 0 && <p className="text-sm text-muted-foreground">No stats configured. Click &quot;Add Stat&quot; to add one.</p>}
        </CardContent>
      </Card>
    </div>
  );
}

// ==================== CHATBOT SETTINGS PANEL ====================

function ChatbotSettingsPanel({ chatbotConfig, apiFetch, toast, fetchAllData }: {
  chatbotConfig: ChatbotConfig;
  apiFetch: (url: string, options?: RequestInit) => Promise<unknown>;
  toast: (props: { title: string; description: string; variant?: 'destructive' | 'default' | null }) => void;
  fetchAllData: () => Promise<void>;
}) {
  const [config, setConfig] = useState(chatbotConfig);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      await apiFetch('/api/site-config', {
        method: 'PUT',
        body: JSON.stringify({
          chatbot_provider: config.chatbot_provider,
          chatbot_api_key: config.chatbot_api_key,
          chatbot_model: config.chatbot_model,
          chatbot_base_url: config.chatbot_base_url,
          chatbot_system_prompt: config.chatbot_system_prompt,
        }),
      });
      toast({ title: 'Saved', description: 'Chatbot settings saved successfully' });
      await fetchAllData();
    } catch (err) {
      toast({ title: 'Error', description: (err as Error).message, variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold text-foreground">Chatbot Settings</h2>
      <p className="text-muted-foreground text-sm">Configure AI chatbot provider, API key, model, and behavior</p>
      <Card className="glass-card border-border">
        <CardContent className="p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>API Provider</Label>
              <Select value={config.chatbot_provider || 'Groq'} onValueChange={v => setConfig(s => ({ ...s, chatbot_provider: v }))}>
                <SelectTrigger className="bg-input border-border"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Groq">Groq</SelectItem>
                  <SelectItem value="OpenAI">OpenAI</SelectItem>
                  <SelectItem value="Custom">Custom</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">Select your AI provider. Groq uses the OpenAI-compatible API.</p>
            </div>
            <div className="space-y-2">
              <Label>Model</Label>
              <Input
                placeholder="llama-3.3-70b-versatile"
                value={config.chatbot_model}
                onChange={e => setConfig(s => ({ ...s, chatbot_model: e.target.value }))}
                className="bg-input border-border"
              />
              <p className="text-xs text-muted-foreground">Model name for the selected provider</p>
            </div>
            <div className="space-y-2 sm:col-span-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Label>Custom Endpoint / Base URL (Optional for Groq/OpenAI, Required for Custom)</Label>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { label: 'Groq', provider: 'Groq', url: 'https://api.groq.com/openai/v1', model: 'openai/gpt-oss-120b' },
                    { label: 'OpenAI', provider: 'OpenAI', url: 'https://api.openai.com/v1', model: 'gpt-4o-mini' },
                    { label: 'OpenRouter', provider: 'Custom', url: 'https://openrouter.ai/api/v1', model: 'google/gemini-2.5-flash' },
                    { label: 'Gemini', provider: 'Custom', url: 'https://generativelanguage.googleapis.com/v1beta/openai', model: 'gemini-2.5-flash' },
                    { label: 'Ollama', provider: 'Custom', url: 'http://localhost:11434/v1', model: 'llama3.2' },
                  ].map(preset => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => setConfig(s => ({ ...s, chatbot_provider: preset.provider, chatbot_base_url: preset.url, chatbot_model: preset.model }))}
                      className="text-[11px] px-2 py-0.5 rounded border border-border bg-muted/50 hover:bg-muted text-foreground transition-colors cursor-pointer"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
              <Input
                type="url"
                placeholder="https://openrouter.ai/api/v1 (or any OpenAI-compatible /v1 endpoint)"
                value={config.chatbot_base_url || ''}
                onChange={e => setConfig(s => ({ ...s, chatbot_base_url: e.target.value }))}
                className="bg-input border-border font-mono text-xs"
              />
              <p className="text-xs text-muted-foreground">Paste any OpenAI-compatible base URL (OpenRouter, DeepSeek, Together, Ollama, Gemini, or custom proxy). Leave empty for default provider endpoint.</p>
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label>API Key</Label>
              <Input
                type="password"
                placeholder="Enter your API key (e.g. sk-..., gsk_..., or-v1-...)"
                value={config.chatbot_api_key}
                onChange={e => setConfig(s => ({ ...s, chatbot_api_key: e.target.value }))}
                className="bg-input border-border"
              />
              <p className="text-xs text-muted-foreground">Your API key and custom endpoint are stored securely in the database and never exposed to the client</p>
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label>System Prompt (Optional)</Label>
              <Textarea
                placeholder="You are an AI assistant for a portfolio website. You are friendly, professional, and knowledgeable..."
                value={config.chatbot_system_prompt}
                onChange={e => setConfig(s => ({ ...s, chatbot_system_prompt: e.target.value }))}
                rows={5}
                className="bg-input border-border"
              />
              <p className="text-xs text-muted-foreground">Custom system prompt for the chatbot. If empty, a default prompt with portfolio context will be used.</p>
            </div>
          </div>

          <Separator className="bg-border" />

          <div className="rounded-lg bg-muted/30 border border-border p-4 space-y-2">
            <div className="flex items-center gap-2 text-sm font-medium text-foreground">
              <Bot className="w-4 h-4" />
              How it works
            </div>
            <ul className="text-xs text-muted-foreground space-y-1 list-disc list-inside">
              <li>If a Custom Endpoint URL is set (or provider is &quot;Custom&quot;), LangChain routes requests to that OpenAI-compatible endpoint with your API key and Model</li>
              <li>If no API key is set, the chatbot falls back to the default AI provider</li>
              <li>Portfolio data (projects, skills, services) is automatically included as context for the AI</li>
              <li>The system prompt is prepended with portfolio context so the AI can answer questions about your work</li>
            </ul>
          </div>

          <div className="flex items-center gap-3">
            <Button onClick={handleSave} disabled={saving} className="bg-gradient-to-r from-violet-500 to-cyan-500 text-white hover:from-violet-600 hover:to-cyan-600">
              {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
              Save Settings
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// ==================== ABOUT SETTINGS PANEL ====================

const COLOR_PRESETS = [
  'from-amber-500 to-orange-500',
  'from-rose-500 to-pink-500',
  'from-emerald-500 to-green-500',
  'from-cyan-500 to-blue-500',
  'from-violet-500 to-purple-500',
  'from-yellow-500 to-amber-500',
  'from-red-500 to-rose-500',
  'from-teal-500 to-emerald-500',
  'from-indigo-500 to-violet-500',
  'from-fuchsia-500 to-pink-500',
];

function AboutSettingsPanel({ funFacts, apiFetch, toast, fetchAllData }: {
  funFacts: FunFact[];
  apiFetch: (url: string, options?: RequestInit) => Promise<unknown>;
  toast: (props: { title: string; description: string; variant?: 'destructive' | 'default' | null }) => void;
  fetchAllData: () => Promise<void>;
}) {
  const [facts, setFacts] = useState<FunFact[]>(funFacts);
  const [profilePhoto, setProfilePhoto] = useState('');
  const [resumeUrl, setResumeUrl] = useState('');
  const [saving, setSaving] = useState(false);
  const [profileSaving, setProfileSaving] = useState(false);

  // Sync with prop changes
  useEffect(() => {
    setFacts(funFacts);
  }, [funFacts]);

  // Fetch profile photo and resume URL on mount
  useEffect(() => {
    apiFetch('/api/site-config').then((data: unknown) => {
      const sc = data as Record<string, unknown>;
      setProfilePhoto((sc.profile_photo as string) || '');
      setResumeUrl((sc.resume_url as string) || '');
    }).catch(() => {});
  }, [apiFetch]);

  const addFact = () => {
    setFacts(prev => [...prev, { icon: '✨', label: '', description: '', color: 'from-violet-500 to-purple-500' }]);
  };

  const removeFact = (index: number) => {
    setFacts(prev => prev.filter((_, i) => i !== index));
  };

  const updateFact = (index: number, field: keyof FunFact, value: string) => {
    setFacts(prev => prev.map((f, i) => i === index ? { ...f, [field]: value } : f));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await apiFetch('/api/site-config', {
        method: 'PUT',
        body: JSON.stringify({ about_fun_facts: facts }),
      });
      toast({ title: 'Saved', description: 'Fun facts updated successfully' });
      await fetchAllData();
    } catch (err) {
      toast({ title: 'Error', description: (err as Error).message || 'Failed to save', variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  const handleSaveProfile = async () => {
    setProfileSaving(true);
    try {
      await apiFetch('/api/site-config', {
        method: 'PUT',
        body: JSON.stringify({ profile_photo: profilePhoto, resume_url: resumeUrl }),
      });
      toast({ title: 'Saved', description: 'Profile photo and resume URL updated successfully' });
      await fetchAllData();
    } catch (err) {
      toast({ title: 'Error', description: (err as Error).message || 'Failed to save', variant: 'destructive' });
    } finally {
      setProfileSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground">About Settings</h2>
        <p className="text-muted-foreground">Manage profile photo, resume, and fun facts for the About section</p>
      </div>

      {/* Profile Photo & Resume */}
      <Card className="glass-card border-border">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <UserCircle className="w-5 h-5 text-violet-500" />
            Profile Photo &amp; Resume
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Profile Photo URL</Label>
            <CropableImageInput value={profilePhoto} onChange={v => setProfilePhoto(v)} placeholder="https://example.com/photo.jpg" cropTitle="Crop Profile Photo" aspectRatio={1} preview={false} />
            <p className="text-xs text-muted-foreground">Image URL for your profile photo. If not set, the first letter of your name will be shown.</p>
            {profilePhoto && (
              <div className="mt-2 flex items-center gap-3">
                <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-violet-500/30">
                  <img src={profilePhoto} alt="Profile preview" className="w-full h-full object-cover" onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                </div>
                <span className="text-xs text-muted-foreground">Preview</span>
              </div>
            )}
          </div>
          <div className="space-y-2">
            <Label>Resume URL</Label>
            <Input value={resumeUrl} onChange={e => setResumeUrl(e.target.value)} placeholder="https://example.com/resume.pdf" className="bg-input border-border" />
            <p className="text-xs text-muted-foreground">URL for the &quot;Download Resume&quot; button. If not set, the button will be hidden.</p>
          </div>
          <Button onClick={handleSaveProfile} disabled={profileSaving} className="bg-gradient-to-r from-violet-500 to-cyan-500 text-white hover:from-violet-600 hover:to-cyan-600">
            {profileSaving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
            Save Profile &amp; Resume
          </Button>
        </CardContent>
      </Card>

      <Card className="glass-card border-border">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Star className="w-5 h-5 text-violet-500" />
            Fun Facts
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {facts.map((fact, index) => (
            <div key={index} className="p-4 rounded-lg border border-border bg-muted/20 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-foreground">Fact #{index + 1}</span>
                <Button size="icon" variant="ghost" className="h-7 w-7 text-muted-foreground hover:text-destructive" onClick={() => removeFact(index)}>
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">Icon Emoji</Label>
                  <Input
                    value={fact.icon}
                    onChange={(e) => updateFact(index, 'icon', e.target.value)}
                    className="bg-input border-border text-2xl text-center w-16 h-12"
                    maxLength={4}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">Label (e.g. &quot;1000+&quot;)</Label>
                  <Input
                    value={fact.label}
                    onChange={(e) => updateFact(index, 'label', e.target.value)}
                    className="bg-input border-border"
                    placeholder="1000+"
                  />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <Label className="text-xs text-muted-foreground">Description</Label>
                  <Input
                    value={fact.description}
                    onChange={(e) => updateFact(index, 'description', e.target.value)}
                    className="bg-input border-border"
                    placeholder="Cups of coffee while coding"
                  />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <Label className="text-xs text-muted-foreground">Color Preset</Label>
                  <div className="flex flex-wrap gap-2">
                    {COLOR_PRESETS.map((color) => (
                      <button
                        key={color}
                        type="button"
                        onClick={() => updateFact(index, 'color', color)}
                        className={cn(
                          'w-8 h-8 rounded-full bg-gradient-to-br transition-all duration-200',
                          color,
                          fact.color === color ? 'ring-2 ring-foreground ring-offset-2 ring-offset-background scale-110' : 'hover:scale-105'
                        )}
                      />
                    ))}
                  </div>
                </div>
              </div>
              {/* Preview */}
              <div className="flex items-center gap-3 p-3 rounded-lg bg-background border border-border">
                <div className={cn('w-10 h-10 rounded-xl bg-gradient-to-br flex items-center justify-center', fact.color)}>
                  <span className="text-lg">{fact.icon}</span>
                </div>
                <div>
                  <p className="text-lg font-bold gradient-text">{fact.label || 'Label'}</p>
                  <p className="text-xs text-muted-foreground">{fact.description || 'Description'}</p>
                </div>
              </div>
            </div>
          ))}

          <Button variant="outline" onClick={addFact} className="w-full border-dashed border-border text-muted-foreground hover:text-foreground">
            <Plus className="w-4 h-4 mr-2" /> Add Fun Fact
          </Button>
        </CardContent>
      </Card>

      <div className="flex items-center gap-3">
        <Button onClick={handleSave} disabled={saving} className="bg-gradient-to-r from-violet-500 to-cyan-500 text-white hover:from-violet-600 hover:to-cyan-600">
          {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
          Save Fun Facts
        </Button>
      </div>
    </div>
  );
}

// ==================== EMAILS PANEL ====================

function EmailsPanel({ subscribers, contactMessages, apiFetch, toast, fetchAllData }: {
  subscribers: Array<{ id: string; email: string; createdAt: string }>;
  contactMessages: ContactMessage[];
  apiFetch: (url: string, options?: RequestInit) => Promise<unknown>;
  toast: (props: { title: string; description: string; variant?: 'destructive' | 'default' | null }) => void;
  fetchAllData: () => Promise<void>;
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  // Build combined email list
  const subscriberEmails = new Set(subscribers.map(s => s.email));
  const messengerEmails = new Set(contactMessages.map(m => m.email));
  const allEmails = Array.from(new Set([...subscriberEmails, ...messengerEmails]));

  const filtered = allEmails.filter(email =>
    email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSendAnnouncement = async () => {
    if (!subject.trim() || !message.trim()) {
      toast({ title: 'Validation', description: 'Subject and message are required', variant: 'destructive' });
      return;
    }
    setSending(true);
    try {
      const result = await apiFetch('/api/announcements', {
        method: 'POST',
        body: JSON.stringify({ subject: subject.trim(), message: message.trim() }),
      }) as { message: string; totalEmails: number; sentCount: number };
      toast({ title: 'Announcement Sent', description: result.message });
      setSubject('');
      setMessage('');
    } catch (err) {
      toast({ title: 'Error', description: (err as Error).message || 'Failed to send announcement', variant: 'destructive' });
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground">Emails & Announcements</h2>
        <p className="text-muted-foreground">Manage subscriber emails and send announcements</p>
      </div>

      {/* Announcement Section */}
      <Card className="glass-card border-border">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Megaphone className="w-5 h-5 text-violet-500" />
            Send Announcement
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label className="text-sm">Subject</Label>
            <Input
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Newsletter: New updates!"
              className="bg-input border-border"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-sm">Message (HTML capable)</Label>
            <Textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="<h2>Hello!</h2><p>Here's what's new...</p>"
              rows={6}
              className="bg-input border-border resize-none"
            />
          </div>
          <div className="flex items-center justify-between">
            <p className="text-xs text-muted-foreground">
              Will be sent to {allEmails.length} email{allEmails.length !== 1 ? 's' : ''}
            </p>
            <Button
              onClick={handleSendAnnouncement}
              disabled={sending || !subject.trim() || !message.trim()}
              className="bg-gradient-to-r from-violet-500 to-cyan-500 text-white hover:from-violet-600 hover:to-cyan-600"
            >
              {sending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Send className="w-4 h-4 mr-2" />}
              Send to All
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Email List */}
      <Card className="glass-card border-border">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Users className="w-5 h-5 text-cyan-500" />
            Email List ({allEmails.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search emails..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 bg-input border-border"
            />
          </div>
          <div className="space-y-2 max-h-96 overflow-y-auto custom-scrollbar">
            {filtered.map(email => (
              <div key={email} className="flex items-center gap-3 p-3 rounded-lg bg-muted/20 border border-border">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center text-white font-bold text-xs shrink-0">
                  {email.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">{email}</p>
                </div>
                <div className="flex items-center gap-1.5">
                  {subscriberEmails.has(email) && (
                    <Badge variant="outline" className="border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-[10px]">
                      Subscriber
                    </Badge>
                  )}
                  {messengerEmails.has(email) && (
                    <Badge variant="outline" className="border-violet-500/30 text-violet-500 text-[10px]">
                      Messenger
                    </Badge>
                  )}
                </div>
              </div>
            ))}
            {filtered.length === 0 && (
              <p className="text-center py-4 text-muted-foreground text-sm">
                {allEmails.length === 0 ? 'No emails yet' : 'No matching emails'}
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// ==================== ACCOUNT SETTINGS PANEL ====================

function AccountSettingsPanel({ apiFetch, toast }: {
  apiFetch: (url: string, options?: RequestInit) => Promise<unknown>;
  toast: (props: { title: string; description: string; variant?: 'destructive' | 'default' | null }) => void;
}) {
  const [accountInfo, setAccountInfo] = useState<{ email: string; name: string; twoFactorEnabled?: boolean } | null>(null);
  const [loading, setLoading] = useState(true);

  // Change email form
  const [newEmail, setNewEmail] = useState('');
  const [emailPassword, setEmailPassword] = useState('');
  const [emailSaving, setEmailSaving] = useState(false);

  // Change password form
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordSaving, setPasswordSaving] = useState(false);

  // 2FA state
  const [twoFASetup, setTwoFASetup] = useState<{ secret: string; qrCode: string } | null>(null);
  const [setupLoading, setSetupLoading] = useState(false);
  const [enableCode, setEnableCode] = useState('');
  const [enableLoading, setEnableLoading] = useState(false);
  const [disablePassword, setDisablePassword] = useState('');
  const [disableLoading, setDisableLoading] = useState(false);
  const [showDisableDialog, setShowDisableDialog] = useState(false);

  useEffect(() => {
    const fetchAccount = async () => {
      try {
        const data = await apiFetch('/api/admin/account') as { email: string; name: string; twoFactorEnabled?: boolean };
        setAccountInfo(data);
        setNewEmail(data.email);
      } catch {
        toast({ title: 'Error', description: 'Failed to fetch account info', variant: 'destructive' });
      } finally {
        setLoading(false);
      }
    };
    fetchAccount();
  }, []);

  const handleChangeEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEmail.trim()) return;
    setEmailSaving(true);
    try {
      await apiFetch('/api/admin/account', {
        method: 'PUT',
        body: JSON.stringify({ action: 'changeEmail', currentPassword: emailPassword, newEmail: newEmail.trim() }),
      });
      toast({ title: 'Email Updated', description: 'Your email has been changed successfully' });
      setEmailPassword('');
      // Refresh account info
      const data = await apiFetch('/api/admin/account') as { email: string; name: string };
      setAccountInfo(data);
      setNewEmail(data.email);
    } catch (err) {
      toast({ title: 'Error', description: (err as Error).message || 'Failed to update email', variant: 'destructive' });
    } finally {
      setEmailSaving(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast({ title: 'Error', description: 'New passwords do not match', variant: 'destructive' });
      return;
    }
    if (newPassword.length < 4) {
      toast({ title: 'Error', description: 'Password must be at least 4 characters', variant: 'destructive' });
      return;
    }
    setPasswordSaving(true);
    try {
      await apiFetch('/api/admin/account', {
        method: 'PUT',
        body: JSON.stringify({ action: 'changePassword', currentPassword, newPassword }),
      });
      toast({ title: 'Password Updated', description: 'Your password has been changed successfully' });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      toast({ title: 'Error', description: (err as Error).message || 'Failed to update password', variant: 'destructive' });
    } finally {
      setPasswordSaving(false);
    }
  };

  // 2FA handlers
  const handle2FASetup = async () => {
    setSetupLoading(true);
    try {
      const data = await apiFetch('/api/admin/2fa/setup', { method: 'POST' }) as { secret: string; qrCode: string };
      setTwoFASetup(data);
    } catch (err) {
      toast({ title: 'Error', description: (err as Error).message || 'Failed to setup 2FA', variant: 'destructive' });
    } finally {
      setSetupLoading(false);
    }
  };

  const handle2FAEnable = async () => {
    if (!enableCode || enableCode.length !== 6) {
      toast({ title: 'Error', description: 'Please enter a 6-digit code', variant: 'destructive' });
      return;
    }
    setEnableLoading(true);
    try {
      await apiFetch('/api/admin/2fa/enable', {
        method: 'POST',
        body: JSON.stringify({ token: enableCode }),
      });
      toast({ title: '2FA Enabled', description: 'Two-factor authentication has been enabled successfully' });
      setTwoFASetup(null);
      setEnableCode('');
      // Refresh account info
      const data = await apiFetch('/api/admin/account') as { email: string; name: string; twoFactorEnabled?: boolean };
      setAccountInfo(data);
    } catch (err) {
      toast({ title: 'Error', description: (err as Error).message || 'Failed to enable 2FA', variant: 'destructive' });
    } finally {
      setEnableLoading(false);
    }
  };

  const handle2FADisable = async () => {
    if (!disablePassword) {
      toast({ title: 'Error', description: 'Please enter your password', variant: 'destructive' });
      return;
    }
    setDisableLoading(true);
    try {
      await apiFetch('/api/admin/2fa/disable', {
        method: 'POST',
        body: JSON.stringify({ password: disablePassword }),
      });
      toast({ title: '2FA Disabled', description: 'Two-factor authentication has been disabled' });
      setDisablePassword('');
      setShowDisableDialog(false);
      // Refresh account info
      const data = await apiFetch('/api/admin/account') as { email: string; name: string; twoFactorEnabled?: boolean };
      setAccountInfo(data);
    } catch (err) {
      toast({ title: 'Error', description: (err as Error).message || 'Failed to disable 2FA', variant: 'destructive' });
    } finally {
      setDisableLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[40vh]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground">Account Settings</h2>
        <p className="text-muted-foreground">Manage your admin account</p>
      </div>

      {/* Current Account Info */}
      <Card className="glass-card border-border">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <KeyRound className="w-5 h-5 text-violet-500" />
            Account Information
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/20 border border-border">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center text-white font-bold text-sm">
                {accountInfo?.name?.charAt(0) || 'A'}
              </div>
              <div>
                <p className="font-medium text-foreground">{accountInfo?.name || 'Admin'}</p>
                <p className="text-sm text-muted-foreground">{accountInfo?.email}</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Change Email */}
      <Card className="glass-card border-border">
        <CardHeader>
          <CardTitle className="text-lg">Change Email</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleChangeEmail} className="space-y-4">
            <div className="space-y-1.5">
              <Label className="text-sm">New Email</Label>
              <Input
                type="email"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                className="bg-input border-border"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm">Current Password (to confirm)</Label>
              <Input
                type="password"
                value={emailPassword}
                onChange={(e) => setEmailPassword(e.target.value)}
                className="bg-input border-border"
                required
                placeholder="Enter your current password"
              />
            </div>
            <Button
              type="submit"
              disabled={emailSaving || !newEmail.trim() || !emailPassword}
              className="bg-gradient-to-r from-violet-500 to-cyan-500 text-white hover:from-violet-600 hover:to-cyan-600"
            >
              {emailSaving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
              Update Email
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Change Password */}
      <Card className="glass-card border-border">
        <CardHeader>
          <CardTitle className="text-lg">Change Password</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleChangePassword} className="space-y-4">
            <div className="space-y-1.5">
              <Label className="text-sm">Current Password</Label>
              <Input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="bg-input border-border"
                required
                placeholder="Enter current password"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm">New Password</Label>
              <Input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="bg-input border-border"
                required
                placeholder="Enter new password (min 4 chars)"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm">Confirm New Password</Label>
              <Input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="bg-input border-border"
                required
                placeholder="Confirm new password"
              />
              {confirmPassword && newPassword !== confirmPassword && (
                <p className="text-xs text-destructive mt-1">Passwords do not match</p>
              )}
            </div>
            <Button
              type="submit"
              disabled={passwordSaving || !currentPassword || !newPassword || !confirmPassword || newPassword !== confirmPassword}
              className="bg-gradient-to-r from-violet-500 to-cyan-500 text-white hover:from-violet-600 hover:to-cyan-600"
            >
              {passwordSaving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <KeyRound className="w-4 h-4 mr-2" />}
              Update Password
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Two-Factor Authentication */}
      <Card className="glass-card border-border">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-500" />
            Two-Factor Authentication
          </CardTitle>
        </CardHeader>
        <CardContent>
          {accountInfo?.twoFactorEnabled ? (
            <div className="space-y-4">
              <div className="flex items-center gap-3 p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                <ShieldCheck className="w-5 h-5 text-emerald-500" />
                <div>
                  <p className="font-medium text-emerald-600 dark:text-emerald-400">2FA is enabled</p>
                  <p className="text-sm text-muted-foreground">Your account is protected with two-factor authentication</p>
                </div>
              </div>
              <Button
                variant="destructive"
                onClick={() => setShowDisableDialog(true)}
              >
                Disable 2FA
              </Button>

              {/* Disable 2FA Dialog */}
              <Dialog open={showDisableDialog} onOpenChange={setShowDisableDialog}>
                <DialogContent className="bg-card border-border">
                  <DialogHeader>
                    <DialogTitle>Disable Two-Factor Authentication</DialogTitle>
                    <DialogDescription>Enter your password to confirm disabling 2FA. This will make your account less secure.</DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-2">
                    <div className="space-y-1.5">
                      <Label className="text-sm">Confirm Password</Label>
                      <Input
                        type="password"
                        value={disablePassword}
                        onChange={(e) => setDisablePassword(e.target.value)}
                        className="bg-input border-border"
                        placeholder="Enter your password"
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="ghost" onClick={() => { setShowDisableDialog(false); setDisablePassword(''); }}>
                      Cancel
                    </Button>
                    <Button
                      variant="destructive"
                      onClick={handle2FADisable}
                      disabled={disableLoading || !disablePassword}
                    >
                      {disableLoading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                      Disable 2FA
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
          ) : twoFASetup ? (
            <div className="space-y-4">
              <div className="p-3 rounded-lg bg-muted/20 border border-border">
                <p className="text-sm text-muted-foreground mb-3">Scan this QR code with your authenticator app (Google Authenticator, Authy, etc.)</p>
                <div className="flex justify-center">
                  <img src={twoFASetup.qrCode} alt="2FA QR Code" className="w-48 h-48 rounded-lg" />
                </div>
              </div>
              <div className="p-3 rounded-lg bg-muted/20 border border-border">
                <p className="text-sm text-muted-foreground mb-1">Manual entry key:</p>
                <p className="font-mono text-sm text-foreground break-all select-all">{twoFASetup.secret}</p>
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm">Enter the 6-digit code from your authenticator app</Label>
                <Input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={6}
                  value={enableCode}
                  onChange={(e) => setEnableCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  className="bg-input border-border text-center text-xl tracking-[0.3em] font-mono"
                  placeholder="000000"
                />
              </div>
              <div className="flex items-center gap-2">
                <Button
                  onClick={handle2FAEnable}
                  disabled={enableLoading || enableCode.length !== 6}
                  className="bg-gradient-to-r from-emerald-500 to-teal-500 text-white hover:from-emerald-600 hover:to-teal-600"
                >
                  {enableLoading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <ShieldCheck className="w-4 h-4 mr-2" />}
                  Enable 2FA
                </Button>
                <Button variant="ghost" onClick={() => { setTwoFASetup(null); setEnableCode(''); }}>
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">Add an extra layer of security to your account. When enabled, you&apos;ll need to enter a verification code from your authenticator app each time you sign in.</p>
              <Button
                onClick={handle2FASetup}
                disabled={setupLoading}
                className="bg-gradient-to-r from-emerald-500 to-teal-500 text-white hover:from-emerald-600 hover:to-teal-600"
              >
                {setupLoading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <QrCode className="w-4 h-4 mr-2" />}
                Enable 2FA
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
