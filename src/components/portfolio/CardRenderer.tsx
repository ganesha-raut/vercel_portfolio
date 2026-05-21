'use client';

import React from 'react';
import { ExternalLink, Github, Globe } from 'lucide-react';
import Image from 'next/image';

export interface CardData {
  type: 'project' | 'certificate' | 'service';
  id: string;
  title: string;
  description?: string;
  image?: string;
  tags?: string[];
  link?: string;
  externalLink?: string;
  githubLink?: string;
  issuer?: string;
  date?: string;
  price?: string;
  features?: string[];
  badge?: string;
}

interface CardRendererProps {
  cards: CardData[];
  className?: string;
}

function ProjectCard({ card }: { card: CardData }) {
  return (
    <div className="flex-shrink-0 w-64 bg-white dark:bg-slate-950 rounded-xl shadow-md border border-slate-250 dark:border-slate-800/80 overflow-hidden flex flex-col justify-between">
      <div>
        {/* Image */}
        {card.image ? (
          <div className="relative w-full h-28 bg-slate-100 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
            <Image
              src={card.image}
              alt={card.title}
              fill
              className="object-cover"
            />
          </div>
        ) : (
          <div className="relative w-full h-12 bg-gradient-to-br from-indigo-500/20 to-purple-500/20 dark:from-indigo-950/40 dark:to-purple-950/40" />
        )}

        {/* Content */}
        <div className="p-3">
          <h4 className="font-bold text-xs text-slate-850 dark:text-slate-100 line-clamp-1 mb-1">
            {card.title}
          </h4>

          {card.description && (
            <p className="text-[10px] text-slate-500 dark:text-slate-400/90 line-clamp-2 leading-relaxed mb-2.5">
              {card.description}
            </p>
          )}

          {/* Tags */}
          {card.tags && card.tags.length > 0 && (
            <div className="flex flex-wrap gap-1 mb-2.5">
              {card.tags.slice(0, 3).map((tag, i) => (
                <span
                  key={i}
                  className="text-[9px] font-semibold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-650 dark:text-indigo-450 px-1.5 py-0.5 rounded-md"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Footer Links */}
      <div className="px-3 pb-3 pt-1 border-t border-slate-100 dark:border-slate-900 flex items-center justify-between">
        <div className="flex gap-2.5">
          {card.externalLink && (
            <a
              href={card.externalLink}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-0.5 text-[10px] font-bold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300 transition-colors"
            >
              <Globe className="w-3 h-3" />
              Live
            </a>
          )}
          {card.githubLink && (
            <a
              href={card.githubLink}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-0.5 text-[10px] font-bold text-slate-600 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 transition-colors"
            >
              <Github className="w-3 h-3" />
              Code
            </a>
          )}
          {card.link && (
            <a
              href={card.link}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-0.5 text-[10px] font-bold text-indigo-655 dark:text-indigo-450 hover:underline"
            >
              <ExternalLink className="w-3 h-3" />
              Details
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

function CertificateCard({ card }: { card: CardData }) {
  return (
    <div className="flex-shrink-0 w-64 bg-white dark:bg-slate-950 rounded-xl shadow-md border border-slate-250 dark:border-slate-800/80 overflow-hidden flex flex-col justify-between p-3">
      <div>
        {/* Issuer and Icon */}
        <div className="flex items-center justify-between mb-2">
          <span className="text-[9px] font-bold uppercase tracking-wider text-purple-650 dark:text-purple-400">
            Certificate
          </span>
          {card.date && (
            <span className="text-[9px] text-slate-400 dark:text-slate-500">
              {card.date}
            </span>
          )}
        </div>

        <h4 className="font-bold text-xs text-slate-850 dark:text-slate-100 line-clamp-2 mb-1">
          {card.title}
        </h4>

        {card.issuer && (
          <p className="text-[10px] text-slate-500 dark:text-slate-400 mb-2">
            Issued by <span className="font-semibold text-slate-650 dark:text-slate-300">{card.issuer}</span>
          </p>
        )}

        {card.description && (
          <p className="text-[10px] text-slate-500 dark:text-slate-400/90 line-clamp-2 mb-2 leading-relaxed">
            {card.description}
          </p>
        )}
      </div>

      <div className="pt-2 border-t border-slate-100 dark:border-slate-900 flex items-center justify-between gap-2">
        {card.link && (
          <a
            href={card.link}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-0.5 text-[10px] font-bold text-indigo-650 dark:text-indigo-450 hover:underline"
          >
            <ExternalLink className="w-3 h-3" />
            Details
          </a>
        )}
        {card.externalLink && (
          <a
            href={card.externalLink}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-0.5 text-[10px] font-bold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300 transition-colors ml-auto"
          >
            Verify
          </a>
        )}
      </div>
    </div>
  );
}

function ServiceCard({ card }: { card: CardData }) {
  return (
    <div className="flex-shrink-0 w-64 bg-white dark:bg-slate-950 rounded-xl shadow-md border border-slate-250 dark:border-slate-800/80 overflow-hidden flex flex-col justify-between">
      <div>
        {/* Poster Image or Icon Banner */}
        {card.image ? (
          <div className="relative w-full h-28 bg-slate-100 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
            <Image
              src={card.image}
              alt={card.title}
              fill
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
          </div>
        ) : (
          <div className="relative w-full h-16 bg-gradient-to-br from-violet-500/10 to-emerald-500/10 dark:from-violet-950/30 dark:to-emerald-950/30 flex items-center justify-center border-b border-slate-200 dark:border-slate-800">
            <span className="text-3xl drop-shadow-md">{card.badge || '⚡'}</span>
          </div>
        )}

        {/* Content */}
        <div className="p-3">
          {/* Header */}
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[9px] font-bold uppercase tracking-wider text-emerald-650 dark:text-emerald-400">
              Service
            </span>
            {card.price && (
              <span className="text-xs font-extrabold text-emerald-650 dark:text-emerald-400">
                {card.price}
              </span>
            )}
          </div>

          <h4 className="font-bold text-xs text-slate-850 dark:text-slate-100 line-clamp-1 mb-1">
            {card.title}
          </h4>

          {card.description && (
            <p className="text-[10px] text-slate-500 dark:text-slate-400/90 line-clamp-2 leading-relaxed mb-2.5">
              {card.description}
            </p>
          )}

          {/* Features */}
          {card.features && card.features.length > 0 && (
            <ul className="text-[9px] text-slate-500 dark:text-slate-400 space-y-1 mb-2.5">
              {card.features.slice(0, 3).map((feature, i) => (
                <li key={i} className="flex items-center gap-1.5">
                  <span className="text-emerald-500 font-bold select-none">✓</span>
                  <span className="truncate">{feature}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="px-3 pb-3 pt-1 border-t border-slate-100 dark:border-slate-900 flex items-center justify-between gap-2">
        {card.link && card.link.startsWith('/services/') ? (
          <a
            href={card.link}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-0.5 text-[10px] font-bold text-indigo-655 dark:text-indigo-450 hover:underline"
          >
            <ExternalLink className="w-3 h-3" />
            Details
          </a>
        ) : (
          <span className="text-[9px] text-slate-400 dark:text-slate-500">Fully custom package</span>
        )}

        {card.link && card.link.startsWith('/services/') ? (
          <a
            href="#contact"
            className="flex items-center gap-1 text-[10px] font-bold text-white bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-500 dark:to-purple-500 px-2.5 py-1 rounded-lg hover:shadow-md hover:brightness-105 active:scale-95 transition-all"
          >
            Get In Touch
          </a>
        ) : card.externalLink ? (
          <a
            href={card.externalLink}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 text-[10px] font-bold text-white bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-500 dark:to-purple-500 px-2.5 py-1 rounded-lg hover:shadow-md hover:brightness-105 active:scale-95 transition-all"
          >
            Hire Me
            <ExternalLink className="w-2.5 h-2.5" />
          </a>
        ) : (
          card.link && (
            <a
              href={card.link}
              className="flex items-center gap-1 text-[10px] font-bold text-white bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-500 dark:to-purple-500 px-2.5 py-1 rounded-lg hover:shadow-md hover:brightness-105 active:scale-95 transition-all"
            >
              Get In Touch
            </a>
          )
        )}
      </div>
    </div>
  );
}


export default function CardRenderer({
  cards,
  className = '',
}: CardRendererProps) {
  if (!cards || cards.length === 0) {
    return null;
  }

  return (
    <div className={`w-full ${className}`}>
      {/* Horizontal horizontal-scroller with customized scrollbar */}
      <div className="flex gap-3 overflow-x-auto pb-2 pt-0.5 px-0.5 snap-x scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-slate-800">
        {cards.map((card) => {
          const itemKey = `${card.type}-${card.id}`;
          switch (card.type) {
            case 'project':
              return <div key={itemKey} className="snap-center"><ProjectCard card={card} /></div>;
            case 'certificate':
              return <div key={itemKey} className="snap-center"><CertificateCard card={card} /></div>;
            case 'service':
              return <div key={itemKey} className="snap-center"><ServiceCard card={card} /></div>;
            default:
              return <div key={itemKey} className="snap-center"><ProjectCard card={card} /></div>;
          }
        })}
      </div>
    </div>
  );
}
