'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Bot, User } from 'lucide-react';
import MarkdownRenderer from './MarkdownRenderer';
import CardRenderer, { CardData } from './CardRenderer';
import ThinkingDisplay, { ThinkingStep } from './ThinkingDisplay';

export interface EnhancedMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string; // Markdown formatted
  cards?: CardData[];
  thinking?: ThinkingStep[];
  timestamp?: Date;
  isError?: boolean;
}

interface EnhancedMessageBubbleProps {
  message: EnhancedMessage;
  index?: number;
}

export default function EnhancedMessageBubble({
  message,
  index = 0,
}: EnhancedMessageBubbleProps) {
  const isUser = message.role === 'user';

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.05, 0.4), duration: 0.3 }}
      className={`flex gap-2.5 ${isUser ? 'justify-end' : 'justify-start'} w-full mb-3.5`}
    >
      {/* Bot Avatar Icon (Left side) */}
      {!isUser && (
        <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500/20 to-purple-500/20 dark:from-indigo-500/10 dark:to-purple-500/10 border border-indigo-500/10 select-none">
          <Bot className="h-4 w-4 text-indigo-650 dark:text-indigo-400" />
        </div>
      )}

      {/* Bubble Container */}
      <div
        className={`max-w-[85%] sm:max-w-[78%] flex flex-col ${
          isUser ? 'items-end' : 'items-start'
        }`}
      >
        <div
          className={`px-3.5 py-2.5 rounded-2xl shadow-sm border ${
            isUser
              ? 'bg-gradient-to-br from-indigo-600 to-purple-600 dark:from-indigo-500 dark:to-purple-500 text-white rounded-tr-sm border-indigo-600/15 dark:border-indigo-500/20'
              : message.isError
              ? 'bg-rose-500/10 border-rose-500/20 text-rose-700 dark:text-rose-450 rounded-tl-sm'
              : 'bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-850/80 rounded-tl-sm'
          }`}
        >
          {/* Thinking Process - Only for assistant */}
          {!isUser && message.thinking && message.thinking.length > 0 && (
            <ThinkingDisplay
              steps={message.thinking}
              isComplete={!message.isError}
              className="mb-2"
            />
          )}

          {/* Main Content - Markdown formatted */}
          <div className={isUser ? 'text-white' : 'text-slate-800 dark:text-slate-100'}>
            <MarkdownRenderer
              content={message.content}
              className={isUser ? 'text-white prose-invert' : 'text-slate-800 dark:text-slate-100'}
            />
          </div>
        </div>

        {/* Cards - Rendered underneath, outside of the bubble for wide carousel display */}
        {!isUser && message.cards && message.cards.length > 0 && (
          <div className="mt-2 w-full max-w-[320px] sm:max-w-[360px]">
            <CardRenderer cards={message.cards} />
          </div>
        )}

        {/* Timestamp */}
        {message.timestamp && (
          <p
            className={`text-[9px] mt-1 tracking-wide select-none ${
              isUser
                ? 'text-indigo-300 dark:text-indigo-400/80 mr-1.5'
                : 'text-slate-400 dark:text-slate-500 ml-1.5'
            }`}
          >
            {new Date(message.timestamp).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </p>
        )}
      </div>

      {/* User Avatar Icon (Right side) */}
      {isUser && (
        <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 select-none">
          <User className="h-4 w-4 text-slate-500 dark:text-slate-400" />
        </div>
      )}
    </motion.div>
  );
}
