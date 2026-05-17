'use client';

/**
 * FormattedName Component
 * Displays user name with optional formatting and styling
 * Automatically strips HTML tags and provides safe rendering
 */

import React from 'react';
import { Code2 } from 'lucide-react';

interface FormattedNameProps {
  name?: string;
  showIcon?: boolean;
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  variant?: 'gradient' | 'plain' | 'glowing';
  as?: 'span' | 'div' | 'h1' | 'h2' | 'h3';
}

// Escape HTML special characters to display them as text (not tags)
function escapeName(name?: string): string {
  if (!name) return '';
  return name
    .replace(/&/g, '&amp;')   // Must be first!
    .replace(/</g, '&lt;')    // Convert < to &lt; so it displays as <
    .replace(/>/g, '&gt;')    // Convert > to &gt; so it displays as >
    .trim();
}

// Parse name into parts (e.g., "Ganesha Raut" -> ["Ganesha", "Raut"])
function parseNameParts(name: string): { first: string; last: string } {
  const parts = escapeName(name).split(/\s+/);
  return {
    first: parts[0] || '',
    last: parts.slice(1).join(' ') || '',
  };
}

// Get initials from name
function getInitials(name?: string): string {
  const escaped = escapeName(name);
  const parts = escaped.split(/\s+/);
  return parts.slice(0, 2).map(p => p.charAt(0).toUpperCase()).join('');
}

export function FormattedName({
  name,
  showIcon = false,
  className = '',
  size = 'md',
  variant = 'gradient',
  as: Component = 'span',
}: FormattedNameProps) {
  const escaped = escapeName(name);
  
  if (!escaped) {
    return <Component className={className}>Portfolio</Component>;
  }

  const sizeClasses = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg',
    xl: 'text-xl',
    '2xl': 'text-2xl',
  };

  const variantClasses = {
    gradient: 'bg-gradient-to-r from-violet-600 via-cyan-600 to-pink-600 dark:from-violet-400 dark:via-cyan-400 dark:to-pink-400 bg-clip-text text-transparent font-bold',
    plain: 'text-foreground font-semibold',
    glowing: 'dark:text-white text-foreground dark:glow-text font-bold',
  };

  const icon = showIcon ? (
    <Code2 className="w-4 h-4 inline-block mr-1.5" />
  ) : null;

  return (
    <Component className={`${sizeClasses[size]} ${variantClasses[variant]} ${className}`.trim()}>
      {icon}
      {escaped}
    </Component>
  );
}

/**
 * Split formatted name component - displays first and last name separately
 */
export function FormattedNameSplit({
  name,
  showIcon = false,
  className = '',
  firstNameClassName = '',
  lastNameClassName = '',
}: Omit<FormattedNameProps, 'as' | 'size'> & {
  firstNameClassName?: string;
  lastNameClassName?: string;
}) {
  const escaped = escapeName(name);
  
  if (!escaped) {
    return <span className={className}>Portfolio</span>;
  }

  const { first, last } = parseNameParts(escaped);

  return (
    <span className={className}>
      {showIcon && <Code2 className="w-4 h-4 inline-block mr-1.5" />}
      {first && (
        <span className={`bg-gradient-to-r from-violet-600 to-cyan-600 dark:from-violet-400 dark:to-cyan-400 bg-clip-text text-transparent font-bold ${firstNameClassName}`.trim()}>
          {first}
        </span>
      )}
      {last && (
        <>
          {' '}
          <span className={`text-foreground font-semibold ${lastNameClassName}`.trim()}>
            {last}
          </span>
        </>
      )}
    </span>
  );
}

/**
 * Mini badge with initials
 */
export function NameInitialsBadge({
  name,
  className = '',
  size = 'md',
}: Omit<FormattedNameProps, 'showIcon' | 'variant' | 'as'> & {
  size?: 'sm' | 'md' | 'lg';
}) {
  const initials = getInitials(name);
  
  const sizeClasses = {
    sm: 'w-6 h-6 text-xs',
    md: 'w-8 h-8 text-sm',
    lg: 'w-10 h-10 text-base',
  };

  return (
    <div
      className={`flex items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-cyan-500 text-white font-bold ${sizeClasses[size]} ${className}`.trim()}
      title={cleanName(name)}
    >
      {initials}
    </div>
  );
}
