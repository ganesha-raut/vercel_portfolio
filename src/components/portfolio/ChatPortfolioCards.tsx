'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Check, ExternalLink, Github, Globe } from 'lucide-react';
import type { CardData } from '@/hooks/useStreamingChat';
import { CHAT_COPY, type ChatLanguage } from '@/lib/chat-language';
import { isPortfolioImageSource, PROJECT_SHOWCASE_COPY } from '@/lib/project-showcase';

const ACTION = 'inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary';

function CardImage({ src, title, contain, compact }: { src: string; title: string; contain: boolean; compact: boolean }) {
  const [failed, setFailed] = useState(false);
  if (failed) return null;

  return (
    <div className={compact ? 'relative size-16 shrink-0 overflow-hidden rounded-xl bg-muted sm:size-20' : 'relative aspect-video overflow-hidden border-b border-border bg-muted'}>
      <Image
        src={src}
        alt={title}
        fill
        sizes={compact ? '80px' : '(max-width: 640px) 90vw, 420px'}
        unoptimized
        onError={() => setFailed(true)}
        className={contain ? 'object-contain p-2' : 'object-cover object-top'}
      />
    </div>
  );
}

function PortfolioCard({ card, language, compact, onContact }: { card: CardData; language: ChatLanguage; compact: boolean; onContact?: () => void }) {
  const copy = CHAT_COPY[language];
  const isCertificate = card.type === 'certificate';
  const isService = card.type === 'service';
  const hasServicePage = isService && card.link?.startsWith('/services/');
  const detailsLink = !isService || hasServicePage ? card.link : undefined;
  const contactLink = isService ? (hasServicePage ? '#contact' : card.link || '#contact') : undefined;
  const image = card.image?.trim();
  const meta = isCertificate ? card.date : card.price;
  const preview = isPortfolioImageSource(image)
    && <CardImage key={image} src={image} title={card.title} contain={isCertificate} compact={compact} />;

  return (
    <article className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-sm">
      {!compact && preview}
      <div className={compact ? 'flex items-start gap-3 p-3' : 'flex flex-1 flex-col gap-3 p-4'}>
        {compact && preview}
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs">
          <span className="font-semibold text-primary">{copy[card.type]}</span>
          {meta && <span className="font-medium text-muted-foreground">{meta}</span>}
        </div>
        <h3 className="break-words text-base font-semibold leading-snug">{card.title}</h3>
        {isCertificate && card.issuer && <p className="text-sm text-muted-foreground">{card.issuer}</p>}
        {(card.explanation || (card.description && (!compact || copy === CHAT_COPY.english))) && (
          <p className="break-words text-sm leading-relaxed text-muted-foreground">{card.explanation || card.description}</p>
        )}
        {!compact && card.explanation && card.description && card.explanation !== card.description && (
          <details className="text-sm text-muted-foreground">
            <summary className="cursor-pointer font-medium">{copy.sourceDetails}</summary>
            <p className="mt-1 break-words leading-relaxed">{card.description}</p>
          </details>
        )}
        {!compact && !isCertificate && !!card.tags?.length && (
          <ul className="flex flex-wrap gap-1.5">
            {card.tags.slice(0, 5).map((tag, index) => (
              <li key={index} className="max-w-full break-words rounded-md bg-muted px-2 py-1 text-xs text-muted-foreground">{tag}</li>
            ))}
          </ul>
        )}
        {!compact && isService && !!card.features?.length && (
          <ul className="space-y-1 text-sm text-muted-foreground">
            {card.features.slice(0, 3).map((feature, index) => (
              <li key={index} className="flex items-start gap-2">
                <Check aria-hidden="true" className="mt-1 size-3 shrink-0 text-primary" />
                <span className="min-w-0 break-words">{feature}</span>
              </li>
            ))}
          </ul>
        )}
        </div>
      </div>
      {(detailsLink || contactLink || card.externalLink || card.githubLink || (!compact && card.documentationUrl)) && (
        <div className="flex flex-wrap items-center gap-1 border-t border-border px-2.5 py-2">
          {detailsLink && (
            <a href={detailsLink} target="_blank" rel="noopener noreferrer" className={ACTION}>
              <ExternalLink aria-hidden="true" className="size-3.5" /> {copy.details}
            </a>
          )}
          {!compact && card.documentationUrl && (
            <a href={card.documentationUrl} target="_blank" rel="noopener noreferrer" className={ACTION}>
              <ExternalLink aria-hidden="true" className="size-3.5" /> {PROJECT_SHOWCASE_COPY[language].readme}
            </a>
          )}
          {card.externalLink && (
            <a href={card.externalLink} target="_blank" rel="noopener noreferrer" className={ACTION}>
              <Globe aria-hidden="true" className="size-3.5" /> {isCertificate ? copy.verify : copy.live}
            </a>
          )}
          {card.githubLink && (
            <a href={card.githubLink} target="_blank" rel="noopener noreferrer" className={ACTION}>
              <Github aria-hidden="true" className="size-3.5" /> GitHub
            </a>
          )}
          {contactLink && (
            <a href={contactLink} onClick={contactLink === '#contact' ? onContact : undefined}
              className={`${ACTION} bg-primary/10 text-primary hover:bg-primary/15 hover:text-primary`}>
              {copy.contact}
            </a>
          )}
        </div>
      )}
    </article>
  );
}

export default function ChatPortfolioCards({ cards, language, compact = false, onContact }: {
  cards: CardData[];
  language: ChatLanguage;
  compact?: boolean;
  onContact?: () => void;
}) {
  return (
    <div className="@container mt-2 w-full min-w-0">
      <div className={`grid grid-cols-1 gap-3 ${compact ? '' : '@xl:grid-cols-2'}`}>
        {cards.map((card) => (
          <PortfolioCard key={`${card.type}-${card.id}`} card={card} language={language} compact={compact} onContact={onContact} />
        ))}
      </div>
    </div>
  );
}
