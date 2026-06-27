'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import {
  ChevronLeft, ChevronRight, Check, Loader2, Save, Globe, Eye,
  Plus, Trash2, GripVertical, X, AlertCircle, Star, Info, ArrowUpDown,
} from 'lucide-react';
import {
  FormField, FormInput, FormTextarea, SlugField, TagsInput,
  RatingInput, ImageField, EmojiPicker, SEOScore, CharacterCounter, FieldGroup,
} from './ServiceFormFields';
import type {
  ServiceFormData, ServiceFeature, ServiceBenefit, ServiceProcess,
  PricingPlan, TechStackItem, ServiceTestimonial, ServiceFAQ,
  ServiceHeroStat, ServiceCTAButton,
} from '@/types/service';
import { defaultServiceFormData } from '@/types/service';

// ── Step Definitions ──────────────────────────────────────────────────────────

const STEPS = [
  { id: 1, label: 'General', icon: '📋' },
  { id: 2, label: 'Hero', icon: '🦸' },
  { id: 3, label: 'Features', icon: '✨' },
  { id: 4, label: 'Benefits', icon: '🎁' },
  { id: 5, label: 'Process', icon: '⚙️' },
  { id: 6, label: 'Pricing', icon: '💰' },
  { id: 7, label: 'Tech Stack', icon: '🛠️' },
  { id: 8, label: 'Projects', icon: '📂' },
  { id: 9, label: 'Testimonials', icon: '💬' },
  { id: 10, label: 'FAQ', icon: '❓' },
  { id: 11, label: 'CTA', icon: '📣' },
  { id: 12, label: 'SEO', icon: '🔍' },
  { id: 13, label: 'Preview', icon: '👁️' },
];

// ── Helpers ───────────────────────────────────────────────────────────────────

function slugify(text: string) {
  return text.toLowerCase().trim()
    .replace(/\s+/g, '-').replace(/[^\w\-]+/g, '')
    .replace(/\-\-+/g, '-').replace(/^-+/, '').replace(/-+$/, '');
}

function uid() {
  return Math.random().toString(36).slice(2, 9);
}

// ── Reusable List Editor ──────────────────────────────────────────────────────

function ListEditor<T extends { id?: string }>({
  items,
  onChange,
  renderItem,
  onAdd,
  addLabel = 'Add Item',
  emptyLabel = 'No items yet',
}: {
  items: T[];
  onChange: (items: T[]) => void;
  renderItem: (item: T, index: number, update: (updates: Partial<T>) => void, remove: () => void) => React.ReactNode;
  onAdd: () => T;
  addLabel?: string;
  emptyLabel?: string;
}) {
  const add = () => onChange([...items, onAdd()]);
  const remove = (i: number) => onChange(items.filter((_, idx) => idx !== i));
  const update = (i: number, updates: Partial<T>) =>
    onChange(items.map((item, idx) => idx === i ? { ...item, ...updates } : item));

  return (
    <div className="space-y-3">
      <AnimatePresence>
        {items.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-10 rounded-xl border border-dashed border-white/10 text-slate-500"
          >
            <p className="text-3xl mb-2">📭</p>
            <p>{emptyLabel}</p>
          </motion.div>
        ) : (
          items.map((item, i) => (
            <motion.div
              key={(item as any).id || i}
              layout
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="relative rounded-xl border border-white/10 bg-white/3 p-4"
            >
              {renderItem(item, i, (updates) => update(i, updates), () => remove(i))}
            </motion.div>
          ))
        )}
      </AnimatePresence>
      <Button
        type="button"
        variant="outline"
        onClick={add}
        className="w-full border-dashed border-white/20 bg-white/3 hover:bg-white/8 text-slate-400 hover:text-white"
      >
        <Plus className="size-4 mr-2" /> {addLabel}
      </Button>
    </div>
  );
}

// ── Step 1: General ───────────────────────────────────────────────────────────

function Step1General({ data, onChange }: { data: ServiceFormData; onChange: (d: Partial<ServiceFormData>) => void }) {
  const categories = ['Web Development', 'AI/ML', 'Mobile App', 'UI/UX Design', 'API Development', 'Automation', 'Consulting', 'Other'];
  const currencies = ['USD', 'EUR', 'GBP', 'INR', 'AUD', 'CAD'];

  return (
    <div className="space-y-6">
      {/* Icon + Title row */}
      <div className="flex gap-4 items-start">
        <div>
          <Label className="text-slate-300 text-sm mb-2 block">Icon</Label>
          <EmojiPicker value={data.icon} onChange={v => onChange({ icon: v })} />
        </div>
        <div className="flex-1">
          <FormField label="Service Title" required maxLength={80} currentLength={data.title.length}>
            <FormInput
              value={data.title}
              onChange={e => {
                onChange({ title: e.target.value, slug: slugify(e.target.value) });
              }}
              placeholder="e.g. Full Stack Web Development"
            />
          </FormField>
        </div>
      </div>

      <SlugField value={data.slug} onChange={v => onChange({ slug: v })} title={data.title} />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <FormField label="Category" required>
          <select
            value={data.category}
            onChange={e => onChange({ category: e.target.value })}
            className="w-full bg-white/5 border border-white/10 rounded-md px-3 py-2 text-white text-sm focus:outline-none focus:border-violet-500/50"
          >
            <option value="">Select category</option>
            {categories.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </FormField>
        <FormField label="Badge Text">
          <FormInput
            value={data.badge}
            onChange={e => onChange({ badge: e.target.value })}
            placeholder="e.g. Most Popular"
          />
        </FormField>
      </div>

      <FormField label="Short Description" required maxLength={160} currentLength={data.shortDescription.length}
        idealRange={{ min: 80, max: 160 }}>
        <FormTextarea
          value={data.shortDescription}
          onChange={e => onChange({ shortDescription: e.target.value })}
          placeholder="Brief description shown on service cards..."
          rows={3}
        />
      </FormField>

      <FormField label="Long Description">
        <FormTextarea
          value={data.longDescription}
          onChange={e => onChange({ longDescription: e.target.value })}
          placeholder="Detailed description for the service detail page..."
          rows={6}
        />
      </FormField>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="col-span-2">
          <FormField label="Starting Price">
            <FormInput
              value={data.startingPrice}
              onChange={e => onChange({ startingPrice: e.target.value })}
              placeholder="e.g. $2,000 or Starting at $99/mo"
            />
          </FormField>
        </div>
        <FormField label="Currency">
          <select
            value={data.currency}
            onChange={e => onChange({ currency: e.target.value })}
            className="w-full bg-white/5 border border-white/10 rounded-md px-3 py-2 text-white text-sm focus:outline-none focus:border-violet-500/50"
          >
            {currencies.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </FormField>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <FormField label="Delivery Time">
          <FormInput
            value={data.deliveryTime}
            onChange={e => onChange({ deliveryTime: e.target.value })}
            placeholder="e.g. 2-4 Weeks"
          />
        </FormField>
        <FormField label="Status">
          <select
            value={data.status}
            onChange={e => onChange({ status: e.target.value as any })}
            className="w-full bg-white/5 border border-white/10 rounded-md px-3 py-2 text-white text-sm focus:outline-none focus:border-violet-500/50"
          >
            <option value="draft">Draft</option>
            <option value="published">Published</option>
            <option value="archived">Archived</option>
          </select>
        </FormField>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <FormField label="Sort Order">
          <FormInput
            type="number"
            value={String(data.order)}
            onChange={e => onChange({ order: parseInt(e.target.value) || 0 })}
          />
        </FormField>
        <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/3 p-4">
          <div>
            <p className="text-sm font-medium text-white">Mark as Popular</p>
            <p className="text-xs text-slate-500">Shows "Most Popular" badge</p>
          </div>
          <Switch
            checked={data.isPopular}
            onCheckedChange={v => onChange({ isPopular: v })}
          />
        </div>
      </div>

      <ImageField
        value={data.featuredImage}
        onChange={v => onChange({ featuredImage: v })}
        label="Featured Image URL"
        placeholder="https://images.unsplash.com/..."
      />

      <FormField label="Video URL (optional)">
        <FormInput
          value={data.video}
          onChange={e => onChange({ video: e.target.value })}
          placeholder="https://youtube.com/embed/..."
        />
      </FormField>
    </div>
  );
}

// ── Step 2: Hero ──────────────────────────────────────────────────────────────

function Step2Hero({ data, onChange }: { data: ServiceFormData; onChange: (d: Partial<ServiceFormData>) => void }) {
  const hero = data.heroData || {};

  // Safe defaults
  const badge = hero.badge || '';
  const title = hero.title || '';
  const subtitle = hero.subtitle || '';
  const description = hero.description || '';
  const illustration = hero.illustration || '';
  const cta1 = hero.cta1 || { text: '', url: '', enabled: false };
  const cta2 = hero.cta2 || { text: '', url: '', enabled: false };
  const statistics = hero.statistics || [];

  const updateHero = (updates: any) => {
    onChange({
      heroData: {
        badge,
        title,
        subtitle,
        description,
        illustration,
        cta1,
        cta2,
        statistics,
        ...updates
      }
    });
  };

  const updateStat = (i: number, updates: Partial<ServiceHeroStat>) => {
    const stats = statistics.map((s, idx) => idx === i ? { ...s, ...updates } : s);
    updateHero({ statistics: stats });
  };

  const addStat = () => updateHero({ statistics: [...statistics, { label: '', value: '', icon: '⚡' }] });
  const removeStat = (i: number) => updateHero({ statistics: statistics.filter((_, idx) => idx !== i) });

  return (
    <div className="space-y-6">
      <FieldGroup title="Hero Section Content">
        <FormField label="Hero Badge">
          <FormInput value={badge} onChange={e => updateHero({ badge: e.target.value })} placeholder="e.g. ✨ Premium Service" />
        </FormField>
        <FormField label="Hero Title" required maxLength={80} currentLength={title.length}>
          <FormInput value={title} onChange={e => updateHero({ title: e.target.value })} placeholder="Bold hero headline" />
        </FormField>
        <FormField label="Hero Subtitle" maxLength={100} currentLength={subtitle.length}>
          <FormInput value={subtitle} onChange={e => updateHero({ subtitle: e.target.value })} placeholder="Supporting subtitle text" />
        </FormField>
        <FormField label="Hero Description" maxLength={300} currentLength={description.length}>
          <FormTextarea value={description} onChange={e => updateHero({ description: e.target.value })} rows={3} placeholder="Compelling description..." />
        </FormField>
        <ImageField value={illustration} onChange={v => updateHero({ illustration: v })} label="Hero Illustration URL" />
      </FieldGroup>

      <FieldGroup title="Call-to-Action Buttons">
        {(['cta1', 'cta2'] as const).map((key, idx) => {
          const cta = key === 'cta1' ? cta1 : cta2;
          return (
            <div key={key} className="rounded-xl border border-white/10 bg-white/3 p-4 space-y-3">
              <p className="text-sm font-medium text-slate-300">CTA {idx + 1}</p>
              <div className="grid grid-cols-2 gap-3">
                <FormField label="Button Text">
                  <FormInput value={cta.text} onChange={e => updateHero({ [key]: { ...cta, text: e.target.value } })} placeholder="Get Started" />
                </FormField>
                <FormField label="URL">
                  <FormInput value={cta.url} onChange={e => updateHero({ [key]: { ...cta, url: e.target.value } })} placeholder="/contact" />
                </FormField>
              </div>
              <div className="flex items-center gap-2">
                <Switch checked={cta.enabled} onCheckedChange={v => updateHero({ [key]: { ...cta, enabled: v } })} />
                <Label className="text-slate-400 text-sm">Enabled</Label>
              </div>
            </div>
          );
        })}
      </FieldGroup>

      <FieldGroup title="Statistics" description="Shown below the hero CTAs">
        {statistics.map((stat, i) => (
          <div key={i} className="flex gap-3 items-start rounded-xl border border-white/10 bg-white/3 p-4">
            <div>
              <Label className="text-slate-400 text-xs mb-1 block">Icon</Label>
              <FormInput value={stat.icon} onChange={e => updateStat(i, { icon: e.target.value })} className="w-14 text-center text-xl" />
            </div>
            <div className="flex-1">
              <Label className="text-slate-400 text-xs mb-1 block">Value</Label>
              <FormInput value={stat.value} onChange={e => updateStat(i, { value: e.target.value })} placeholder="95+" />
            </div>
            <div className="flex-1">
              <Label className="text-slate-400 text-xs mb-1 block">Label</Label>
              <FormInput value={stat.label} onChange={e => updateStat(i, { label: e.target.value })} placeholder="Lighthouse Score" />
            </div>
            <button type="button" onClick={() => removeStat(i)} className="mt-6 text-red-400 hover:text-red-300">
              <X className="size-4" />
            </button>
          </div>
        ))}
        <Button type="button" variant="outline" onClick={addStat}
          className="w-full border-dashed border-white/20 bg-white/3 hover:bg-white/8 text-slate-400 hover:text-white">
          <Plus className="size-4 mr-2" /> Add Statistic
        </Button>
      </FieldGroup>
    </div>
  );
}

// ── Step 3: Features ──────────────────────────────────────────────────────────

function Step3Features({ data, onChange }: { data: ServiceFormData; onChange: (d: Partial<ServiceFormData>) => void }) {
  return (
    <FieldGroup title="Features" description="What does this service include? Each feature shows as a card on the detail page.">
      <ListEditor<ServiceFeature & { id: string }>
        items={data.features.map((f, i) => ({ ...f, id: (f as any).id || String(i) }))}
        onChange={items => onChange({ features: items })}
        onAdd={() => ({ id: uid(), icon: '✨', title: '', description: '' })}
        addLabel="Add Feature"
        emptyLabel="No features yet. Add your first feature."
        renderItem={(item, _, update, remove) => (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <FormInput value={item.icon} onChange={e => update({ icon: e.target.value })} className="w-14 text-center text-xl" placeholder="✨" />
                <FormInput value={item.title} onChange={e => update({ title: e.target.value })} placeholder="Feature title" className="flex-1" />
              </div>
              <button type="button" onClick={remove} className="text-red-400 hover:text-red-300 ml-2">
                <X className="size-4" />
              </button>
            </div>
            <FormTextarea value={item.description} onChange={e => update({ description: e.target.value })} rows={2} placeholder="Feature description..." />
          </div>
        )}
      />
    </FieldGroup>
  );
}

// ── Step 4: Benefits ──────────────────────────────────────────────────────────

function Step4Benefits({ data, onChange }: { data: ServiceFormData; onChange: (d: Partial<ServiceFormData>) => void }) {
  return (
    <FieldGroup title="Benefits" description="Why should clients choose this service? Benefit cards appear prominently.">
      <ListEditor<ServiceBenefit & { id: string }>
        items={data.benefits.map((b, i) => ({ ...b, id: (b as any).id || String(i) }))}
        onChange={items => onChange({ benefits: items })}
        onAdd={() => ({ id: uid(), icon: '🎁', title: '', description: '' })}
        addLabel="Add Benefit"
        emptyLabel="No benefits yet."
        renderItem={(item, _, update, remove) => (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <FormInput value={item.icon} onChange={e => update({ icon: e.target.value })} className="w-14 text-center text-xl" placeholder="🎁" />
                <FormInput value={item.title} onChange={e => update({ title: e.target.value })} placeholder="Benefit title" className="flex-1" />
              </div>
              <button type="button" onClick={remove} className="text-red-400 hover:text-red-300 ml-2">
                <X className="size-4" />
              </button>
            </div>
            <FormTextarea value={item.description} onChange={e => update({ description: e.target.value })} rows={2} placeholder="Benefit description..." />
          </div>
        )}
      />
    </FieldGroup>
  );
}

// ── Step 5: Process ───────────────────────────────────────────────────────────

function Step5Process({ data, onChange }: { data: ServiceFormData; onChange: (d: Partial<ServiceFormData>) => void }) {
  return (
    <FieldGroup title="Development Process" description="Step-by-step process shown as an animated timeline.">
      <ListEditor<ServiceProcess & { id: string }>
        items={data.process.map((p, i) => ({ ...p, id: (p as any).id || String(i) }))}
        onChange={items => onChange({ process: items })}
        onAdd={() => ({ id: uid(), icon: '🔧', title: '', description: '' })}
        addLabel="Add Process Step"
        emptyLabel="No process steps yet."
        renderItem={(item, index, update, remove) => (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="size-8 rounded-full bg-violet-600/30 border border-violet-500/30 flex items-center justify-center text-violet-300 text-sm font-bold shrink-0">
                  {index + 1}
                </div>
                <FormInput value={item.icon} onChange={e => update({ icon: e.target.value })} className="w-14 text-center text-xl" placeholder="🔧" />
                <FormInput value={item.title} onChange={e => update({ title: e.target.value })} placeholder="Step title" className="flex-1" />
              </div>
              <button type="button" onClick={remove} className="text-red-400 hover:text-red-300 ml-2">
                <X className="size-4" />
              </button>
            </div>
            <FormTextarea value={item.description} onChange={e => update({ description: e.target.value })} rows={2} placeholder="Step description..." />
          </div>
        )}
      />
    </FieldGroup>
  );
}

// ── Step 6: Pricing ───────────────────────────────────────────────────────────

function Step6Pricing({ data, onChange }: { data: ServiceFormData; onChange: (d: Partial<ServiceFormData>) => void }) {
  const plans = data.pricingPlans;

  const addPlanFeature = (planIdx: number) => {
    const updated = plans.map((p, i) => i === planIdx
      ? { ...p, features: [...p.features, { text: '', included: true }] }
      : p);
    onChange({ pricingPlans: updated });
  };

  const updatePlanFeature = (planIdx: number, featIdx: number, updates: any) => {
    const updated = plans.map((p, i) => i === planIdx
      ? { ...p, features: p.features.map((f, j) => j === featIdx ? { ...f, ...updates } : f) }
      : p);
    onChange({ pricingPlans: updated });
  };

  const removePlanFeature = (planIdx: number, featIdx: number) => {
    const updated = plans.map((p, i) => i === planIdx
      ? { ...p, features: p.features.filter((_, j) => j !== featIdx) }
      : p);
    onChange({ pricingPlans: updated });
  };

  return (
    <ListEditor<PricingPlan>
      items={plans}
      onChange={items => onChange({ pricingPlans: items })}
      onAdd={() => ({
        id: uid(), name: 'Starter', price: '$999', description: '',
        features: [{ text: 'Core feature', included: true }],
        buttonText: 'Get Started', popular: false, ctaUrl: '/contact',
      })}
      addLabel="Add Pricing Plan"
      emptyLabel="No pricing plans yet. Add Starter, Business, Enterprise plans."
      renderItem={(plan, planIdx, update, remove) => (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-white">Plan {planIdx + 1}</span>
              {plan.popular && <Badge className="bg-violet-600/30 text-violet-300 border-violet-500/30 text-xs">Most Popular</Badge>}
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2">
                <Switch checked={plan.popular} onCheckedChange={v => update({ popular: v })} />
                <Label className="text-slate-400 text-xs">Popular</Label>
              </div>
              <button type="button" onClick={remove} className="text-red-400 hover:text-red-300">
                <X className="size-4" />
              </button>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <FormField label="Plan Name">
              <FormInput value={plan.name} onChange={e => update({ name: e.target.value })} placeholder="Starter" />
            </FormField>
            <FormField label="Price">
              <FormInput value={plan.price} onChange={e => update({ price: e.target.value })} placeholder="$999" />
            </FormField>
            <FormField label="Button Text">
              <FormInput value={plan.buttonText} onChange={e => update({ buttonText: e.target.value })} placeholder="Get Started" />
            </FormField>
          </div>
          <FormField label="Description">
            <FormTextarea value={plan.description} onChange={e => update({ description: e.target.value })} rows={2} placeholder="Perfect for startups..." />
          </FormField>
          <FormField label="CTA URL">
            <FormInput value={plan.ctaUrl} onChange={e => update({ ctaUrl: e.target.value })} placeholder="/contact?plan=starter" />
          </FormField>
          <div>
            <Label className="text-slate-300 text-sm mb-2 block">Features</Label>
            {plan.features.map((feat, featIdx) => (
              <div key={featIdx} className="flex items-center gap-2 mb-2">
                <Switch
                  checked={feat.included}
                  onCheckedChange={v => updatePlanFeature(planIdx, featIdx, { included: v })}
                />
                <Input
                  value={feat.text}
                  onChange={e => updatePlanFeature(planIdx, featIdx, { text: e.target.value })}
                  placeholder="Feature text"
                  className="flex-1 bg-white/5 border-white/10 text-white placeholder:text-slate-600 focus:border-violet-500/50 h-8 text-sm"
                />
                <button type="button" onClick={() => removePlanFeature(planIdx, featIdx)} className="text-red-400 hover:text-red-300">
                  <X className="size-3.5" />
                </button>
              </div>
            ))}
            <Button type="button" variant="ghost" size="sm" onClick={() => addPlanFeature(planIdx)}
              className="text-slate-400 hover:text-white text-xs">
              <Plus className="size-3.5 mr-1" /> Add Feature
            </Button>
          </div>
        </div>
      )}
    />
  );
}

// ── Step 7: Tech Stack ────────────────────────────────────────────────────────

const TECH_PRESETS = [
  { name: 'React', icon: '⚛️', category: 'Frontend' },
  { name: 'Next.js', icon: '▲', category: 'Frontend' },
  { name: 'TypeScript', icon: '📘', category: 'Frontend' },
  { name: 'Tailwind CSS', icon: '🎨', category: 'Frontend' },
  { name: 'Node.js', icon: '🟢', category: 'Backend' },
  { name: 'Python', icon: '🐍', category: 'Backend' },
  { name: 'FastAPI', icon: '⚡', category: 'Backend' },
  { name: 'PostgreSQL', icon: '🐘', category: 'Database' },
  { name: 'Supabase', icon: '💚', category: 'Database' },
  { name: 'Docker', icon: '🐳', category: 'DevOps' },
  { name: 'OpenAI', icon: '🤖', category: 'AI' },
  { name: 'LangChain', icon: '🔗', category: 'AI' },
  { name: 'AWS', icon: '☁️', category: 'Cloud' },
  { name: 'Prisma', icon: '💎', category: 'ORM' },
];

function Step7TechStack({ data, onChange }: { data: ServiceFormData; onChange: (d: Partial<ServiceFormData>) => void }) {
  const tech = data.techStack;
  const toggle = (preset: TechStackItem) => {
    const exists = tech.find(t => t.name === preset.name);
    if (exists) onChange({ techStack: tech.filter(t => t.name !== preset.name) });
    else onChange({ techStack: [...tech, preset] });
  };

  return (
    <div className="space-y-6">
      <FieldGroup title="Quick Select" description="Click to toggle common technologies">
        <div className="flex flex-wrap gap-2">
          {TECH_PRESETS.map(preset => {
            const active = tech.some(t => t.name === preset.name);
            return (
              <button
                key={preset.name}
                type="button"
                onClick={() => toggle(preset)}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-sm transition-all ${
                  active
                    ? 'border-violet-500/50 bg-violet-600/20 text-violet-300'
                    : 'border-white/10 bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white'
                }`}
              >
                <span>{preset.icon}</span>
                {preset.name}
                {active && <Check className="size-3.5" />}
              </button>
            );
          })}
        </div>
      </FieldGroup>

      <FieldGroup title="Custom Technologies">
        <ListEditor<TechStackItem & { id: string }>
          items={tech.map((t, i) => ({ ...t, id: (t as any).id || t.name || String(i) }))}
          onChange={items => onChange({ techStack: items })}
          onAdd={() => ({ id: uid(), name: '', icon: '🔧', category: 'Other' })}
          addLabel="Add Custom Technology"
          emptyLabel="No custom technologies. Use quick select above or add below."
          renderItem={(item, _, update, remove) => (
            <div className="flex items-center gap-3">
              <FormInput value={item.icon} onChange={e => update({ icon: e.target.value })} className="w-14 text-center text-xl" placeholder="🔧" />
              <FormInput value={item.name} onChange={e => update({ name: e.target.value })} placeholder="Technology name" className="flex-1" />
              <FormInput value={item.category} onChange={e => update({ category: e.target.value })} placeholder="Category" className="w-28" />
              <button type="button" onClick={remove} className="text-red-400 hover:text-red-300">
                <X className="size-4" />
              </button>
            </div>
          )}
        />
      </FieldGroup>
    </div>
  );
}

// ── Step 8: Projects ──────────────────────────────────────────────────────────

function Step8Projects({ data, onChange }: { data: ServiceFormData; onChange: (d: Partial<ServiceFormData>) => void }) {
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/projects').then(r => r.json()).then(d => {
      setProjects(Array.isArray(d) ? d : []);
    }).finally(() => setLoading(false));
  }, []);

  const toggle = (id: string) => {
    const selected = data.relatedProjects;
    if (selected.includes(id)) onChange({ relatedProjects: selected.filter(p => p !== id) });
    else onChange({ relatedProjects: [...selected, id] });
  };

  return (
    <FieldGroup title="Related Projects" description="Select portfolio projects related to this service">
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-24 rounded-xl bg-white/5 animate-pulse" />
          ))}
        </div>
      ) : projects.length === 0 ? (
        <p className="text-slate-500 text-sm">No projects found. Add projects first.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {projects.map(project => {
            const selected = data.relatedProjects.includes(project.id);
            return (
              <button
                key={project.id}
                type="button"
                onClick={() => toggle(project.id)}
                className={`flex items-center gap-3 p-3 rounded-xl border text-left transition-all ${
                  selected
                    ? 'border-violet-500/50 bg-violet-600/10 ring-1 ring-violet-500/30'
                    : 'border-white/10 bg-white/3 hover:bg-white/8'
                }`}
              >
                {project.image && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={project.image} alt={project.title} className="size-12 rounded-lg object-cover" />
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white truncate">{project.title}</p>
                  <p className="text-xs text-slate-500">{project.category}</p>
                </div>
                {selected && <Check className="size-4 text-violet-400 shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </FieldGroup>
  );
}

// ── Step 9: Testimonials ──────────────────────────────────────────────────────

function Step9Testimonials({ data, onChange }: { data: ServiceFormData; onChange: (d: Partial<ServiceFormData>) => void }) {
  return (
    <FieldGroup title="Service Testimonials" description="Client reviews specific to this service. Shown in a carousel.">
      <ListEditor<ServiceTestimonial>
        items={data.serviceTestimonials}
        onChange={items => onChange({ serviceTestimonials: items })}
        onAdd={() => ({ id: uid(), name: '', company: '', position: '', review: '', rating: 5, profileImage: '' })}
        addLabel="Add Testimonial"
        emptyLabel="No testimonials yet."
        renderItem={(item, _, update, remove) => (
          <div className="space-y-3">
            <div className="flex justify-between items-start">
              <div className="flex items-center gap-3 flex-1">
                <ImageField
                  value={item.profileImage}
                  onChange={v => update({ profileImage: v })}
                  label=""
                  placeholder="Profile photo URL"
                />
                <div className="flex-1 space-y-2">
                  <FormInput value={item.name} onChange={e => update({ name: e.target.value })} placeholder="Client Name" />
                  <div className="grid grid-cols-2 gap-2">
                    <FormInput value={item.company} onChange={e => update({ company: e.target.value })} placeholder="Company" />
                    <FormInput value={item.position} onChange={e => update({ position: e.target.value })} placeholder="Position" />
                  </div>
                </div>
              </div>
              <button type="button" onClick={remove} className="text-red-400 hover:text-red-300 ml-2">
                <X className="size-4" />
              </button>
            </div>
            <FormTextarea value={item.review} onChange={e => update({ review: e.target.value })} rows={3} placeholder="Testimonial text..." />
            <div>
              <Label className="text-slate-400 text-xs mb-1.5 block">Rating</Label>
              <RatingInput value={item.rating} onChange={v => update({ rating: v })} />
            </div>
          </div>
        )}
      />
    </FieldGroup>
  );
}

// ── Step 10: FAQ ──────────────────────────────────────────────────────────────

function Step10FAQ({ data, onChange }: { data: ServiceFormData; onChange: (d: Partial<ServiceFormData>) => void }) {
  return (
    <FieldGroup title="Frequently Asked Questions" description="Questions and answers shown as an accordion on the service page.">
      <ListEditor<ServiceFAQ>
        items={data.faqs}
        onChange={items => onChange({ faqs: items })}
        onAdd={() => ({ id: uid(), question: '', answer: '' })}
        addLabel="Add FAQ"
        emptyLabel="No FAQs yet."
        renderItem={(item, index, update, remove) => (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-500 font-medium">Q{index + 1}</span>
              <button type="button" onClick={remove} className="text-red-400 hover:text-red-300">
                <X className="size-4" />
              </button>
            </div>
            <FormInput value={item.question} onChange={e => update({ question: e.target.value })} placeholder="Question..." />
            <FormTextarea value={item.answer} onChange={e => update({ answer: e.target.value })} rows={3} placeholder="Answer..." />
          </div>
        )}
      />
    </FieldGroup>
  );
}

// ── Step 11: CTA ──────────────────────────────────────────────────────────────

function Step11CTA({ data, onChange }: { data: ServiceFormData; onChange: (d: Partial<ServiceFormData>) => void }) {
  const cta = data.ctaData;
  const update = (updates: any) => onChange({ ctaData: { ...cta, ...updates } });
  const updateBtn = (key: string, updates: Partial<ServiceCTAButton>) =>
    update({ [key]: { ...(cta as any)[key], ...updates } });

  const buttons = [
    { key: 'primaryButton', label: 'Primary Button', color: 'violet' },
    { key: 'secondaryButton', label: 'Secondary Button', color: 'slate' },
    { key: 'whatsappButton', label: 'WhatsApp Button', color: 'green' },
    { key: 'calendlyButton', label: 'Calendly / Schedule Button', color: 'blue' },
  ];

  return (
    <div className="space-y-6">
      <FieldGroup title="CTA Section Content">
        <FormField label="Heading" maxLength={80} currentLength={cta.heading.length}>
          <FormInput value={cta.heading} onChange={e => update({ heading: e.target.value })} placeholder="Ready to Get Started?" />
        </FormField>
        <FormField label="Description" maxLength={200} currentLength={cta.description.length}>
          <FormTextarea value={cta.description} onChange={e => update({ description: e.target.value })} rows={3} placeholder="Let's build something amazing together." />
        </FormField>
      </FieldGroup>

      <FieldGroup title="Buttons">
        {buttons.map(({ key, label }) => {
          const btn = (cta as any)[key] as ServiceCTAButton;
          return (
            <div key={key} className="rounded-xl border border-white/10 bg-white/3 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-300">{label}</p>
                <div className="flex items-center gap-2">
                  <Switch checked={btn.enabled} onCheckedChange={v => updateBtn(key, { enabled: v })} />
                  <Label className="text-slate-400 text-xs">Enabled</Label>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <FormField label="Button Text">
                  <FormInput value={btn.text} onChange={e => updateBtn(key, { text: e.target.value })} placeholder="Get Started" />
                </FormField>
                <FormField label="URL / Phone">
                  <FormInput value={btn.url} onChange={e => updateBtn(key, { url: e.target.value })} placeholder="/contact or tel:+1234" />
                </FormField>
              </div>
            </div>
          );
        })}
      </FieldGroup>
    </div>
  );
}

// ── Step 12: SEO ──────────────────────────────────────────────────────────────

function Step12SEO({ data, onChange }: { data: ServiceFormData; onChange: (d: Partial<ServiceFormData>) => void }) {
  return (
    <div className="space-y-6">
      <SEOScore
        title={data.seoTitle}
        description={data.seoDescription}
        keywords={data.seoKeywords}
        slug={data.slug}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div className="space-y-4">
          <FormField label="SEO Title" maxLength={70} currentLength={data.seoTitle.length} idealRange={{ min: 40, max: 60 }}>
            <FormInput
              value={data.seoTitle}
              onChange={e => onChange({ seoTitle: e.target.value })}
              placeholder="Service Name | Your Name"
            />
          </FormField>
          <FormField label="SEO Description" maxLength={200} currentLength={data.seoDescription.length} idealRange={{ min: 120, max: 160 }}>
            <FormTextarea
              value={data.seoDescription}
              onChange={e => onChange({ seoDescription: e.target.value })}
              rows={4}
              placeholder="Compelling meta description..."
            />
          </FormField>
          <TagsInput
            label="Keywords"
            value={data.seoKeywords.split(',').filter(Boolean).map(k => k.trim())}
            onChange={tags => onChange({ seoKeywords: tags.join(', ') })}
            placeholder="Add keyword..."
          />
        </div>

        <div className="space-y-4">
          <FormField label="Canonical URL">
            <FormInput
              value={data.seoCanonical}
              onChange={e => onChange({ seoCanonical: e.target.value })}
              placeholder="/services/my-service"
            />
          </FormField>
          <ImageField
            value={data.seoOgImage}
            onChange={v => onChange({ seoOgImage: v })}
            label="OG Image URL"
            placeholder="https://..."
          />
          <FormField label="Twitter Card Type">
            <select
              value={data.seoTwitterCard}
              onChange={e => onChange({ seoTwitterCard: e.target.value })}
              className="w-full bg-white/5 border border-white/10 rounded-md px-3 py-2 text-white text-sm focus:outline-none focus:border-violet-500/50"
            >
              <option value="summary_large_image">summary_large_image</option>
              <option value="summary">summary</option>
            </select>
          </FormField>
          <FormField label="Robots">
            <select
              value={data.seoRobots}
              onChange={e => onChange({ seoRobots: e.target.value })}
              className="w-full bg-white/5 border border-white/10 rounded-md px-3 py-2 text-white text-sm focus:outline-none focus:border-violet-500/50"
            >
              <option value="index,follow">index, follow</option>
              <option value="noindex,follow">noindex, follow</option>
              <option value="index,nofollow">index, nofollow</option>
              <option value="noindex,nofollow">noindex, nofollow</option>
            </select>
          </FormField>
        </div>
      </div>

      {/* SERP Preview */}
      <div className="rounded-xl border border-white/10 bg-white/3 p-4">
        <p className="text-xs text-slate-400 mb-3">Google Preview</p>
        <div className="space-y-1">
          <p className="text-blue-400 text-lg leading-tight">{data.seoTitle || data.title || 'Page Title'}</p>
          <p className="text-emerald-600 text-xs">ganeshraut.vercel.app/services/{data.slug || 'service-slug'}</p>
          <p className="text-slate-300 text-sm line-clamp-2">{data.seoDescription || data.shortDescription || 'Meta description will appear here...'}</p>
        </div>
      </div>
    </div>
  );
}

// ── Step 13: Preview & Publish ────────────────────────────────────────────────

function Step13Preview({ data, onPublish, onSaveDraft, saving }: {
  data: ServiceFormData;
  onPublish: () => void;
  onSaveDraft: () => void;
  saving: boolean;
}) {
  const stats = [
    { label: 'Features', value: data.features.length },
    { label: 'Benefits', value: data.benefits.length },
    { label: 'Process Steps', value: data.process.length },
    { label: 'Pricing Plans', value: data.pricingPlans.length },
    { label: 'Technologies', value: data.techStack.length },
    { label: 'Testimonials', value: data.serviceTestimonials.length },
    { label: 'FAQs', value: data.faqs.length },
    { label: 'Related Projects', value: data.relatedProjects.length },
  ];

  return (
    <div className="space-y-6">
      {/* Service card preview */}
      <div className="rounded-2xl border border-white/10 overflow-hidden">
        {data.featuredImage && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={data.featuredImage} alt={data.title} className="w-full h-48 object-cover" />
        )}
        <div className="p-6">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-3xl">{data.icon}</span>
            {data.badge && (
              <Badge className="bg-violet-600/30 text-violet-300 border-violet-500/30">{data.badge}</Badge>
            )}
            {data.isPopular && (
              <Badge className="bg-gradient-to-r from-violet-600 to-cyan-500 text-white border-0">Most Popular</Badge>
            )}
          </div>
          <h3 className="text-xl font-bold text-white mb-2">{data.title || '(No title)'}</h3>
          <p className="text-slate-400 text-sm mb-4">{data.shortDescription || '(No description)'}</p>
          <div className="flex items-center gap-4 text-sm text-slate-400">
            {data.startingPrice && <span className="font-semibold text-violet-400">{data.startingPrice}</span>}
            {data.deliveryTime && <span>⏱ {data.deliveryTime}</span>}
            {data.category && <span>📁 {data.category}</span>}
          </div>
        </div>
      </div>

      {/* Content summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {stats.map(({ label, value }) => (
          <div key={label} className="rounded-xl border border-white/10 bg-white/3 p-3 text-center">
            <p className={`text-2xl font-bold ${value > 0 ? 'text-white' : 'text-slate-600'}`}>{value}</p>
            <p className="text-xs text-slate-500">{label}</p>
          </div>
        ))}
      </div>

      {/* SEO preview */}
      {(data.seoTitle || data.seoDescription) && (
        <div className="rounded-xl border border-white/10 bg-white/3 p-4">
          <p className="text-xs text-slate-400 mb-2">SEO Meta</p>
          <p className="text-blue-400 font-medium">{data.seoTitle}</p>
          <p className="text-slate-400 text-sm mt-1">{data.seoDescription}</p>
        </div>
      )}

      {/* Publish actions */}
      <div className="flex flex-col sm:flex-row gap-3 pt-2">
        <Button
          type="button"
          onClick={onPublish}
          disabled={saving}
          className="flex-1 bg-gradient-to-r from-violet-600 to-cyan-500 text-white hover:shadow-lg hover:shadow-violet-500/25 transition-all h-12 text-base font-semibold"
        >
          {saving ? <Loader2 className="size-5 mr-2 animate-spin" /> : <Globe className="size-5 mr-2" />}
          Publish Service
        </Button>
        <Button
          type="button"
          onClick={onSaveDraft}
          disabled={saving}
          variant="outline"
          className="flex-1 border-white/10 bg-white/5 hover:bg-white/10 text-slate-300 h-12 text-base"
        >
          <Save className="size-5 mr-2" /> Save as Draft
        </Button>
      </div>
    </div>
  );
}

// ── Main ServiceWizard ────────────────────────────────────────────────────────

interface ServiceWizardProps {
  serviceId?: string; // if provided, we're editing
  onComplete: () => void;
  onCancel: () => void;
}

export default function ServiceWizard({ serviceId, onComplete, onCancel }: ServiceWizardProps) {
  const [step, setStep] = useState(1);
  const [data, setData] = useState<ServiceFormData>(defaultServiceFormData);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(!!serviceId);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const autosaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Load existing service for edit
  useEffect(() => {
    if (!serviceId) return;
    setLoading(true);
    fetch(`/api/services/${serviceId}`)
      .then(r => r.json())
      .then(service => {
        setData({
          title: service.title || '',
          slug: service.slug || '',
          shortDescription: service.shortDescription || service.description || '',
          longDescription: service.longDescription || '',
          category: service.category || '',
          icon: service.icon || '🚀',
          badge: service.badge || '',
          status: service.status || 'draft',
          order: service.order || 0,
          isPopular: service.isPopular || service.popular || false,
          startingPrice: service.startingPrice || service.price || '',
          currency: service.currency || 'USD',
          deliveryTime: service.deliveryTime || '',
          featuredImage: service.featuredImage || service.posterImage || '',
          video: service.video || '',
          galleryImages: service.galleryImages || [],
          heroData: service.heroData?.title ? service.heroData : defaultServiceFormData.heroData,
          features: service.features || [],
          benefits: service.benefits || [],
          process: service.process || [],
          pricingPlans: service.pricingPlans || [],
          techStack: service.techStack || [],
          relatedProjects: service.relatedProjects || [],
          serviceTestimonials: service.serviceTestimonials || [],
          faqs: service.faqs || [],
          ctaData: service.ctaData?.heading ? service.ctaData : defaultServiceFormData.ctaData,
          seoTitle: service.seoTitle || '',
          seoDescription: service.seoDescription || '',
          seoKeywords: service.seoKeywords || '',
          seoCanonical: service.seoCanonical || '',
          seoOgImage: service.seoOgImage || '',
          seoTwitterCard: service.seoTwitterCard || 'summary_large_image',
          seoRobots: service.seoRobots || 'index,follow',
          seoJsonLd: service.seoJsonLd || {},
        });
      })
      .finally(() => setLoading(false));
  }, [serviceId]);

  const updateData = useCallback((updates: Partial<ServiceFormData>) => {
    setData(prev => ({ ...prev, ...updates }));
    // Debounced autosave
    if (serviceId) {
      if (autosaveTimer.current) clearTimeout(autosaveTimer.current);
      autosaveTimer.current = setTimeout(() => {
        setSaveStatus('saving');
        fetch(`/api/services/${serviceId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...data, ...updates }),
        }).then(() => setSaveStatus('saved')).catch(() => setSaveStatus('error'));
      }, 2000);
    }
  }, [serviceId, data]);

  const save = async (publish = false) => {
    setSaving(true);
    try {
      const payload = {
        ...data,
        status: publish ? 'published' : 'draft',
      };

      let res: Response;
      if (serviceId) {
        res = await fetch(`/api/services/${serviceId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      } else {
        res = await fetch('/api/services', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      }

      if (!res.ok) {
        const err = await res.json();
        alert(err.error || 'Failed to save service');
        return;
      }

      onComplete();
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="size-8 animate-spin text-violet-400" />
        <span className="ml-3 text-slate-400">Loading service...</span>
      </div>
    );
  }

  const stepContent: Record<number, React.ReactNode> = {
    1: <Step1General data={data} onChange={updateData} />,
    2: <Step2Hero data={data} onChange={updateData} />,
    3: <Step3Features data={data} onChange={updateData} />,
    4: <Step4Benefits data={data} onChange={updateData} />,
    5: <Step5Process data={data} onChange={updateData} />,
    6: <Step6Pricing data={data} onChange={updateData} />,
    7: <Step7TechStack data={data} onChange={updateData} />,
    8: <Step8Projects data={data} onChange={updateData} />,
    9: <Step9Testimonials data={data} onChange={updateData} />,
    10: <Step10FAQ data={data} onChange={updateData} />,
    11: <Step11CTA data={data} onChange={updateData} />,
    12: <Step12SEO data={data} onChange={updateData} />,
    13: (
      <Step13Preview
        data={data}
        onPublish={() => save(true)}
        onSaveDraft={() => save(false)}
        saving={saving}
      />
    ),
  };

  const progress = ((step - 1) / (STEPS.length - 1)) * 100;

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 pb-6 border-b border-white/10">
        <div>
          <h2 className="text-xl font-bold text-white">
            {serviceId ? 'Edit Service' : 'New Service'}
          </h2>
          <p className="text-sm text-slate-400 mt-0.5">
            {STEPS[step - 1].icon} Step {step} of {STEPS.length}: {STEPS[step - 1].label}
            {saveStatus === 'saving' && <span className="ml-2 text-amber-400 text-xs">● Saving...</span>}
            {saveStatus === 'saved' && <span className="ml-2 text-emerald-400 text-xs">✓ Saved</span>}
          </p>
        </div>
        <Button variant="ghost" onClick={onCancel} className="text-slate-400 hover:text-white">
          ✕ Cancel
        </Button>
      </div>

      {/* Progress bar */}
      <div className="mb-6">
        <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-violet-600 to-cyan-500 rounded-full"
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.4 }}
          />
        </div>
        {/* Step pills */}
        <div className="flex gap-1 mt-3 flex-wrap">
          {STEPS.map(s => (
            <button
              key={s.id}
              type="button"
              onClick={() => setStep(s.id)}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs transition-all ${
                s.id === step
                  ? 'bg-violet-600/30 text-violet-300 border border-violet-500/40'
                  : s.id < step
                  ? 'bg-emerald-600/20 text-emerald-400 border border-emerald-500/30'
                  : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              {s.id < step ? <Check className="size-3" /> : s.icon}
              <span className="hidden sm:inline">{s.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Step Content */}
      <div className="flex-1 overflow-y-auto pr-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.25 }}
          >
            {stepContent[step]}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between pt-6 mt-6 border-t border-white/10">
        <Button
          type="button"
          variant="outline"
          onClick={() => setStep(s => Math.max(1, s - 1))}
          disabled={step === 1}
          className="border-white/10 bg-white/5 hover:bg-white/10 text-slate-300 disabled:opacity-30"
        >
          <ChevronLeft className="size-4 mr-1" /> Previous
        </Button>

        <div className="flex gap-2">
          {step < STEPS.length && (
            <Button
              type="button"
              variant="ghost"
              onClick={() => save(false)}
              disabled={saving}
              className="text-slate-400 hover:text-white text-sm"
            >
              {saving ? <Loader2 className="size-4 mr-1.5 animate-spin" /> : <Save className="size-4 mr-1.5" />}
              Save Draft
            </Button>
          )}

          {step < STEPS.length ? (
            <Button
              type="button"
              onClick={() => setStep(s => Math.min(STEPS.length, s + 1))}
              className="bg-violet-600 hover:bg-violet-700 text-white"
            >
              Next <ChevronRight className="size-4 ml-1" />
            </Button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
