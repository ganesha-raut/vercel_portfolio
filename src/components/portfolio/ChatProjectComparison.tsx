'use client';

import { useState, type ReactNode } from 'react';
import { ExternalLink } from 'lucide-react';
import type { CardData } from '@/hooks/useStreamingChat';
import { CHAT_COPY, type ChatLanguage } from '@/lib/chat-language';
import { PROJECT_SHOWCASE_COPY } from '@/lib/project-showcase';

const cellClass = 'min-w-0 break-words border-b border-border px-3 py-3 align-top text-sm leading-relaxed text-foreground md:px-5';

export default function ChatProjectComparison({ projects, language }: {
  projects: CardData[];
  language: ChatLanguage;
}) {
  const copy = PROJECT_SHOWCASE_COPY[language];
  const chatCopy = CHAT_COPY[language];
  const [leftId, setLeftId] = useState(projects[0]?.id);
  const [rightId, setRightId] = useState(projects[1]?.id);
  const left = projects.find((project) => project.id === leftId) ?? projects[0];
  const right = projects.find((project) => project.id === rightId && project.id !== left?.id)
    ?? projects.find((project) => project.id !== left?.id);
  if (!left || !right) return null;

  const pair = [left, right];
  const list = (values?: string[]) => values?.length ? (
    <ul className="list-disc space-y-1 pl-4">{values.map((value, index) => <li key={index}>{value}</li>)}</ul>
  ) : null;
  const rows: Array<{ label: string; value: (project: CardData) => ReactNode }> = [
    { label: copy.purpose, value: (project) => project.description },
    { label: copy.category, value: (project) => project.category },
    { label: copy.stack, value: (project) => list(project.tags) },
    { label: copy.features, value: (project) => list(project.features) },
    {
      label: copy.sources,
      value: (project) => {
        const links = [
          { href: project.link, label: chatCopy.details },
          { href: project.documentationUrl, label: copy.readme },
          { href: project.externalLink, label: chatCopy.live },
          { href: project.githubLink, label: 'GitHub' },
        ].filter(({ href }) => href && (/^https?:\/\//i.test(href) || /^\/project\/[\w-]+(?:#project-documentation)?$/.test(href)));
        return links.length ? (
          <ul className="space-y-2">
            {links.map(({ href, label }) => (
              <li key={label}>
                <a href={href} target="_blank" rel="noopener noreferrer"
                  className="inline-flex items-start gap-1.5 font-medium text-primary hover:underline">
                  <ExternalLink aria-hidden="true" className="mt-1 size-3.5 shrink-0" /> {label}
                </a>
              </li>
            ))}
          </ul>
        ) : null;
      },
    },
  ];

  return (
    <section aria-label={copy.compare} className="mx-auto max-w-4xl space-y-4">
      {projects.length > 2 && (
        <fieldset>
          <legend className="mb-2 text-sm font-medium">{copy.choose}</legend>
          <div className="grid grid-cols-2 gap-2">
            {pair.map((project, index) => (
              <select key={index} aria-label={`${copy.project} ${index + 1}`} value={project.id}
                onChange={(event) => (index === 0 ? setLeftId : setRightId)(event.target.value)}
                className="min-h-11 w-full min-w-0 rounded-xl border border-border bg-card px-2 text-sm">
                {projects.filter((option) => option.id !== pair[1 - index].id).map((option) => (
                  <option key={option.id} value={option.id}>{option.title}</option>
                ))}
              </select>
            ))}
          </div>
        </fieldset>
      )}
      <div className="overflow-hidden rounded-2xl border border-border bg-card">
        <table className="w-full table-fixed text-left">
          <caption className="sr-only">{copy.compare}</caption>
          <thead className="bg-primary/10">
            <tr>
              {pair.map((project) => (
                <th key={project.id} scope="col" className={`${cellClass} font-semibold ${project === left ? 'border-r' : ''}`}>{project.title}</th>
              ))}
            </tr>
          </thead>
          {rows.map(({ label, value }) => {
            const values = pair.map(value);
            if (values.every((item) => !item)) return null;
            return (
              <tbody key={label}>
                <tr><th colSpan={2} scope="rowgroup" className="bg-muted/60 px-3 py-2 text-xs font-semibold md:px-5">{label}</th></tr>
                <tr>
                  {pair.map((project, index) => (
                    <td key={project.id} className={`${cellClass} ${index === 0 ? 'border-r' : ''}`}>
                      {values[index] || <span className="text-muted-foreground">{copy.unavailable}</span>}
                    </td>
                  ))}
                </tr>
              </tbody>
            );
          })}
        </table>
      </div>
    </section>
  );
}
