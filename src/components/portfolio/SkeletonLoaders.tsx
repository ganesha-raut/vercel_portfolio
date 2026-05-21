'use client';

import React from 'react';

// ─── Base shimmer animation ───────────────────────────────────────────────────
function Shimmer({ className = '' }: { className?: string }) {
  return (
    <div
      className={`relative overflow-hidden bg-muted/30 dark:bg-slate-800/40 rounded-lg ${className}`}
    >
      <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.6s_infinite] bg-gradient-to-r from-transparent via-white/10 dark:via-white/5 to-transparent" />
    </div>
  );
}

// ─── Hero Skeleton ────────────────────────────────────────────────────────────
export function HeroSkeleton() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-24">
      <div className="flex flex-col lg:flex-row items-center gap-12 w-full max-w-6xl mx-auto">
        <div className="flex-1 space-y-6">
          <Shimmer className="h-6 w-36 rounded-full" />
          <div className="space-y-3">
            <Shimmer className="h-14 w-4/5 rounded-xl" />
            <Shimmer className="h-14 w-3/5 rounded-xl" />
          </div>
          <Shimmer className="h-10 w-72 rounded-xl" />
          <Shimmer className="h-16 w-full max-w-lg rounded-xl" />
          <div className="flex gap-4">
            <Shimmer className="h-12 w-40 rounded-xl" />
            <Shimmer className="h-12 w-40 rounded-xl" />
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-5 gap-3 pt-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <Shimmer key={i} className="h-16 rounded-xl" />
            ))}
          </div>
        </div>
        <div className="flex-1 flex justify-center">
          <Shimmer className="w-80 h-80 lg:w-[420px] lg:h-[420px] rounded-2xl" />
        </div>
      </div>
    </div>
  );
}

// ─── Project Card Skeleton ────────────────────────────────────────────────────
export function ProjectCardSkeleton() {
  return (
    <div className="rounded-2xl overflow-hidden border border-border/50 bg-card/50">
      <Shimmer className="w-full h-48 rounded-none rounded-t-2xl" />
      <div className="p-5 space-y-3">
        <Shimmer className="h-5 w-4/5 rounded-lg" />
        <Shimmer className="h-4 w-full rounded-lg" />
        <Shimmer className="h-4 w-3/4 rounded-lg" />
        <div className="flex gap-2 pt-2">
          <Shimmer className="h-6 w-16 rounded-full" />
          <Shimmer className="h-6 w-20 rounded-full" />
          <Shimmer className="h-6 w-14 rounded-full" />
        </div>
        <div className="flex justify-between pt-2">
          <div className="flex gap-3">
            <Shimmer className="h-8 w-20 rounded-lg" />
            <Shimmer className="h-8 w-20 rounded-lg" />
          </div>
          <Shimmer className="h-8 w-16 rounded-full" />
        </div>
      </div>
    </div>
  );
}

// ─── Projects Section Skeleton ────────────────────────────────────────────────
export function ProjectsSkeleton() {
  return (
    <section className="section-padding">
      <div className="container mx-auto max-w-7xl">
        {/* Header */}
        <div className="text-center mb-12 space-y-3">
          <Shimmer className="h-4 w-24 rounded-full mx-auto" />
          <Shimmer className="h-10 w-72 rounded-xl mx-auto" />
          <Shimmer className="h-4 w-96 rounded-lg mx-auto" />
        </div>
        {/* Filter tabs */}
        <div className="flex gap-3 justify-center mb-10">
          {Array.from({ length: 5 }).map((_, i) => (
            <Shimmer key={i} className="h-9 w-20 rounded-full" />
          ))}
        </div>
        {/* Cards grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <ProjectCardSkeleton key={i} />
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Skill Card Skeleton ──────────────────────────────────────────────────────
export function SkillsSkeleton() {
  return (
    <section className="section-padding">
      <div className="container mx-auto max-w-6xl">
        <div className="text-center mb-12 space-y-3">
          <Shimmer className="h-4 w-24 rounded-full mx-auto" />
          <Shimmer className="h-10 w-64 rounded-xl mx-auto" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="rounded-2xl border border-border/50 p-6 space-y-4 bg-card/30">
              <div className="flex items-center gap-3">
                <Shimmer className="h-10 w-10 rounded-xl" />
                <Shimmer className="h-5 w-32 rounded-lg" />
              </div>
              {Array.from({ length: 4 }).map((_, j) => (
                <div key={j} className="space-y-2">
                  <div className="flex justify-between">
                    <Shimmer className="h-4 w-28 rounded" />
                    <Shimmer className="h-4 w-10 rounded" />
                  </div>
                  <Shimmer className="h-2.5 w-full rounded-full" />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Service Card Skeleton ────────────────────────────────────────────────────
export function ServiceCardSkeleton() {
  return (
    <div className="rounded-2xl border border-border/50 p-6 space-y-4 bg-card/30">
      <div className="flex justify-between items-start">
        <Shimmer className="h-12 w-12 rounded-xl" />
        <Shimmer className="h-6 w-20 rounded-full" />
      </div>
      <Shimmer className="h-6 w-3/4 rounded-lg" />
      <Shimmer className="h-4 w-full rounded-lg" />
      <Shimmer className="h-4 w-5/6 rounded-lg" />
      <div className="space-y-2 pt-2">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="flex gap-2 items-center">
            <Shimmer className="h-4 w-4 rounded-full flex-shrink-0" />
            <Shimmer className="h-4 flex-1 rounded" />
          </div>
        ))}
      </div>
      <Shimmer className="h-10 w-full rounded-xl mt-4" />
    </div>
  );
}

export function ServicesSkeleton() {
  return (
    <section className="section-padding">
      <div className="container mx-auto max-w-6xl">
        <div className="text-center mb-12 space-y-3">
          <Shimmer className="h-4 w-24 rounded-full mx-auto" />
          <Shimmer className="h-10 w-64 rounded-xl mx-auto" />
          <Shimmer className="h-4 w-80 rounded-lg mx-auto" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 3 }).map((_, i) => (
            <ServiceCardSkeleton key={i} />
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Certificate Card Skeleton ────────────────────────────────────────────────
export function CertificatesSkeleton() {
  return (
    <section className="section-padding">
      <div className="container mx-auto max-w-6xl">
        <div className="text-center mb-12 space-y-3">
          <Shimmer className="h-4 w-32 rounded-full mx-auto" />
          <Shimmer className="h-10 w-72 rounded-xl mx-auto" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="rounded-2xl border border-border/50 overflow-hidden bg-card/30">
              <Shimmer className="w-full h-44 rounded-none" />
              <div className="p-5 space-y-3">
                <Shimmer className="h-5 w-4/5 rounded-lg" />
                <Shimmer className="h-4 w-2/3 rounded-lg" />
                <Shimmer className="h-4 w-1/2 rounded-lg" />
                <Shimmer className="h-9 w-32 rounded-lg mt-2" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── About Section Skeleton ───────────────────────────────────────────────────
export function AboutSkeleton() {
  return (
    <section className="section-padding">
      <div className="container mx-auto max-w-6xl">
        <div className="text-center mb-12 space-y-3">
          <Shimmer className="h-4 w-20 rounded-full mx-auto" />
          <Shimmer className="h-10 w-56 rounded-xl mx-auto" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="flex justify-center">
            <Shimmer className="w-64 h-64 lg:w-80 lg:h-80 rounded-full" />
          </div>
          <div className="space-y-5">
            <Shimmer className="h-6 w-3/4 rounded-lg" />
            <Shimmer className="h-4 w-full rounded-lg" />
            <Shimmer className="h-4 w-full rounded-lg" />
            <Shimmer className="h-4 w-5/6 rounded-lg" />
            <div className="grid grid-cols-2 gap-4 pt-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="rounded-xl border border-border/40 p-4 space-y-2 bg-card/30">
                  <Shimmer className="h-6 w-6 rounded-lg" />
                  <Shimmer className="h-5 w-20 rounded" />
                  <Shimmer className="h-4 w-full rounded" />
                </div>
              ))}
            </div>
            <div className="flex gap-3 pt-2">
              <Shimmer className="h-11 w-36 rounded-xl" />
              <Shimmer className="h-11 w-32 rounded-xl" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── Generic inline skeleton (for cards/single items) ────────────────────────
export function InlineCardSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div className="rounded-xl border border-border/50 p-5 space-y-3 bg-card/30">
      {Array.from({ length: rows }).map((_, i) => (
        <Shimmer key={i} className={`h-4 rounded ${i === 0 ? 'w-3/4' : i % 2 === 0 ? 'w-full' : 'w-5/6'}`} />
      ))}
    </div>
  );
}
