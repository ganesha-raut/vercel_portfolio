'use client';

import { Bot } from 'lucide-react';

interface ChatHeaderProps {
  onClose: () => void;
  ownerName?: string;
}

export default function ChatHeader({
  onClose,
  ownerName = 'Ganesh',
}: ChatHeaderProps) {
  return (
    <div className="bg-gradient-to-r from-indigo-900/90 to-purple-900/90 dark:from-indigo-950/95 dark:to-purple-950/95 px-4 py-3 sm:px-6 sm:py-4 border-b border-white/10">
      <div className="flex items-center justify-between">
        {/* Left section: Avatar and Status */}
        <div className="flex items-center gap-3">
          {/* Robot avatar icon */}
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 shadow-inner">
            <Bot className="h-5 w-5 text-indigo-300 animate-pulse" />
          </div>

          {/* Status info */}
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              <span className="inline-block h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="text-sm font-semibold text-white tracking-wide">
                AI Secretary
              </span>
            </div>
            {ownerName && (
              <span className="text-[10px] text-indigo-200/80">
                Representative for {ownerName}
              </span>
            )}
          </div>
        </div>

        {/* Right section: Close button */}
        <button
          onClick={onClose}
          className="ml-auto flex h-7 w-7 items-center justify-center rounded-full bg-white/10 transition-all duration-200 hover:bg-white/20 focus:outline-none focus:ring-1 focus:ring-purple-300 focus:ring-offset-1 focus:ring-offset-purple-900 active:scale-95 cursor-pointer text-white"
          aria-label="Minimize chat"
        >
          <span className="text-lg font-light">×</span>
        </button>
      </div>
    </div>
  );
}
