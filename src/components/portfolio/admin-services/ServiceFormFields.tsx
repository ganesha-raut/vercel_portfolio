'use client';

import { useState, useRef, useCallback } from 'react';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { X, Star, AlertCircle, CheckCircle2, Info } from 'lucide-react';

// ── CharacterCounter ──────────────────────────────────────────────────────────

interface CharacterCounterProps {
  current: number;
  max: number;
  ideal?: { min: number; max: number };
}

export function CharacterCounter({ current, max, ideal }: CharacterCounterProps) {
  const pct = Math.min((current / max) * 100, 100);
  const inIdeal = ideal ? current >= ideal.min && current <= ideal.max : true;
  const overLimit = current > max;

  return (
    <div className="flex items-center gap-2 mt-1">
      <div className="flex-1 h-1 bg-white/10 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-300 ${
            overLimit ? 'bg-red-500' : inIdeal ? 'bg-emerald-500' : 'bg-amber-500'
          }`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className={`text-xs tabular-nums ${overLimit ? 'text-red-400' : 'text-slate-400'}`}>
        {current}/{max}
      </span>
    </div>
  );
}

// ── SEOScore ──────────────────────────────────────────────────────────────────

interface SEOScoreProps {
  title: string;
  description: string;
  keywords: string;
  slug: string;
}

export function SEOScore({ title, description, keywords, slug }: SEOScoreProps) {
  const checks = [
    { label: 'Title 40-60 chars', pass: title.length >= 40 && title.length <= 60 },
    { label: 'Description 120-160 chars', pass: description.length >= 120 && description.length <= 160 },
    { label: 'Has keywords', pass: keywords.trim().length > 0 },
    { label: 'Slug is set', pass: slug.length > 0 },
    { label: 'Title has content', pass: title.length > 10 },
  ];

  const score = Math.round((checks.filter(c => c.pass).length / checks.length) * 100);

  return (
    <div className="rounded-xl border border-white/10 bg-white/5 p-4 space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-slate-300">SEO Score</span>
        <div className={`text-2xl font-bold ${score >= 80 ? 'text-emerald-400' : score >= 60 ? 'text-amber-400' : 'text-red-400'}`}>
          {score}%
        </div>
      </div>
      <div className="h-2 bg-white/10 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${score >= 80 ? 'bg-emerald-500' : score >= 60 ? 'bg-amber-500' : 'bg-red-500'}`}
          style={{ width: `${score}%` }}
        />
      </div>
      <div className="space-y-1.5">
        {checks.map((c) => (
          <div key={c.label} className="flex items-center gap-2 text-xs">
            {c.pass
              ? <CheckCircle2 className="size-3.5 text-emerald-400 shrink-0" />
              : <AlertCircle className="size-3.5 text-amber-400 shrink-0" />}
            <span className={c.pass ? 'text-slate-300' : 'text-slate-500'}>{c.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── SlugField ─────────────────────────────────────────────────────────────────

interface SlugFieldProps {
  value: string;
  onChange: (v: string) => void;
  title?: string;
  disabled?: boolean;
}

export function SlugField({ value, onChange, title, disabled }: SlugFieldProps) {
  const slugify = (text: string) =>
    text.toLowerCase().trim()
      .replace(/\s+/g, '-').replace(/[^\w\-]+/g, '')
      .replace(/\-\-+/g, '-').replace(/^-+/, '').replace(/-+$/, '');

  return (
    <div>
      <Label className="text-slate-300 text-sm mb-1.5 block">
        URL Slug <span className="text-slate-500 font-normal">(auto-generated)</span>
      </Label>
      <div className="flex gap-2">
        <div className="flex-1 relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 text-sm">/services/</span>
          <Input
            value={value}
            onChange={(e) => onChange(slugify(e.target.value))}
            disabled={disabled}
            className="pl-[5.5rem] bg-white/5 border-white/10 text-white placeholder:text-slate-600 focus:border-violet-500/50 focus:ring-violet-500/20"
            placeholder="service-slug"
          />
        </div>
        {title && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="shrink-0 border-white/10 bg-white/5 hover:bg-white/10 text-slate-300"
            onClick={() => onChange(slugify(title))}
          >
            Auto
          </Button>
        )}
      </div>
    </div>
  );
}

// ── TagsInput ─────────────────────────────────────────────────────────────────

interface TagsInputProps {
  value: string[];
  onChange: (v: string[]) => void;
  placeholder?: string;
  label?: string;
  maxTags?: number;
}

export function TagsInput({ value, onChange, placeholder = 'Add tag...', label, maxTags }: TagsInputProps) {
  const [input, setInput] = useState('');

  const add = useCallback(() => {
    const tag = input.trim();
    if (tag && !value.includes(tag) && (!maxTags || value.length < maxTags)) {
      onChange([...value, tag]);
      setInput('');
    }
  }, [input, value, onChange, maxTags]);

  const remove = (tag: string) => onChange(value.filter(t => t !== tag));

  return (
    <div>
      {label && <Label className="text-slate-300 text-sm mb-1.5 block">{label}</Label>}
      <div className="flex flex-wrap gap-2 mb-2">
        {value.map(tag => (
          <Badge key={tag} className="bg-violet-600/30 text-violet-300 border border-violet-500/30 gap-1.5 py-1">
            {tag}
            <button type="button" onClick={() => remove(tag)} className="hover:text-white">
              <X className="size-3" />
            </button>
          </Badge>
        ))}
      </div>
      <div className="flex gap-2">
        <Input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); add(); } }}
          placeholder={placeholder}
          className="bg-white/5 border-white/10 text-white placeholder:text-slate-600 focus:border-violet-500/50"
        />
        <Button type="button" variant="outline" size="sm" onClick={add}
          className="shrink-0 border-white/10 bg-white/5 hover:bg-white/10 text-slate-300">
          Add
        </Button>
      </div>
    </div>
  );
}

// ── RatingInput ───────────────────────────────────────────────────────────────

interface RatingInputProps {
  value: number;
  onChange: (v: number) => void;
}

export function RatingInput({ value, onChange }: RatingInputProps) {
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map(star => (
        <button
          key={star}
          type="button"
          onClick={() => onChange(star)}
          className="transition-transform hover:scale-110"
        >
          <Star
            className={`size-5 ${star <= value ? 'fill-amber-400 text-amber-400' : 'text-slate-600'}`}
          />
        </button>
      ))}
    </div>
  );
}

// ── FieldGroup ────────────────────────────────────────────────────────────────

export function FieldGroup({ title, description, children }: {
  title?: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-4">
      {(title || description) && (
        <div>
          {title && <h4 className="text-sm font-semibold text-slate-200">{title}</h4>}
          {description && (
            <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1">
              <Info className="size-3" /> {description}
            </p>
          )}
        </div>
      )}
      {children}
    </div>
  );
}

// ── FormField ─────────────────────────────────────────────────────────────────

export function FormField({
  label,
  required,
  error,
  children,
  maxLength,
  currentLength,
  idealRange,
}: {
  label: string;
  required?: boolean;
  error?: string;
  children: React.ReactNode;
  maxLength?: number;
  currentLength?: number;
  idealRange?: { min: number; max: number };
}) {
  return (
    <div className="space-y-1.5">
      <Label className="text-slate-300 text-sm">
        {label}
        {required && <span className="text-red-400 ml-0.5">*</span>}
      </Label>
      {children}
      {maxLength !== undefined && currentLength !== undefined && (
        <CharacterCounter current={currentLength} max={maxLength} ideal={idealRange} />
      )}
      {error && (
        <p className="text-xs text-red-400 flex items-center gap-1">
          <AlertCircle className="size-3" /> {error}
        </p>
      )}
    </div>
  );
}

// ── FormInput ─────────────────────────────────────────────────────────────────

export const FormInput = ({
  placeholder,
  ...props
}: React.ComponentProps<typeof Input> & { placeholder?: string }) => (
  <Input
    {...props}
    placeholder={placeholder}
    className="bg-white/5 border-white/10 text-white placeholder:text-slate-600 focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/20 transition-colors"
  />
);

// ── FormTextarea ──────────────────────────────────────────────────────────────

export const FormTextarea = ({
  placeholder,
  rows = 4,
  ...props
}: React.ComponentProps<typeof Textarea> & { placeholder?: string; rows?: number }) => (
  <Textarea
    {...props}
    placeholder={placeholder}
    rows={rows}
    className="bg-white/5 border-white/10 text-white placeholder:text-slate-600 focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/20 resize-y transition-colors"
  />
);

// ── ImageField ────────────────────────────────────────────────────────────────

interface ImageFieldProps {
  value: string;
  onChange: (v: string) => void;
  label?: string;
  placeholder?: string;
}

export function ImageField({ value, onChange, label = 'Image URL', placeholder = 'https://...' }: ImageFieldProps) {
  const [preview, setPreview] = useState(value);
  const [error, setError] = useState(false);

  const handleChange = (url: string) => {
    onChange(url);
    setPreview(url);
    setError(false);
  };

  return (
    <div className="space-y-2">
      <Label className="text-slate-300 text-sm">{label}</Label>
      <FormInput
        value={value}
        onChange={e => handleChange(e.target.value)}
        placeholder={placeholder}
      />
      {preview && (
        <div className="relative rounded-lg overflow-hidden border border-white/10 h-32 bg-white/5">
          {!error ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={preview}
              alt="Preview"
              className="w-full h-full object-cover"
              onError={() => setError(true)}
            />
          ) : (
            <div className="flex items-center justify-center h-full text-slate-500 text-sm">
              ⚠️ Invalid image URL
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ── EmojiPicker ───────────────────────────────────────────────────────────────

const COMMON_ICONS = [
  '🚀', '💻', '🤖', '🎨', '📊', '⚡', '🔗', '🛡️', '🌐', '📱',
  '🧠', '🔒', '☁️', '🔧', '🎯', '✨', '💡', '🏆', '🔍', '📈',
  '🛒', '🎵', '🎬', '📝', '💰', '🌍', '🏗️', '⚙️', '🔌', '💎',
];

interface EmojiPickerProps {
  value: string;
  onChange: (v: string) => void;
}

export function EmojiPicker({ value, onChange }: EmojiPickerProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-14 h-14 text-3xl flex items-center justify-center rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 transition-colors"
      >
        {value || '🚀'}
      </button>
      {open && (
        <div className="absolute top-16 left-0 z-50 bg-slate-900 border border-white/10 rounded-xl p-3 grid grid-cols-8 gap-1.5 shadow-2xl w-64">
          {COMMON_ICONS.map(icon => (
            <button
              key={icon}
              type="button"
              onClick={() => { onChange(icon); setOpen(false); }}
              className={`text-xl p-1.5 rounded-lg hover:bg-white/10 transition-colors ${value === icon ? 'bg-violet-600/30 ring-1 ring-violet-500' : ''}`}
            >
              {icon}
            </button>
          ))}
          <Input
            placeholder="✏️ custom"
            className="col-span-4 h-8 text-xs bg-white/5 border-white/10 text-white placeholder:text-slate-600"
            onChange={e => { if (e.target.value) { onChange(e.target.value); setOpen(false); } }}
          />
        </div>
      )}
    </div>
  );
}
