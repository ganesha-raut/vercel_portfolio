'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, X } from 'lucide-react';

interface ChatBubbleFixedProps {
  isOpen: boolean;
  onToggle: (open: boolean) => void;
  hasUnread?: boolean;
}

export default function ChatBubbleFixed({
  isOpen,
  onToggle,
  hasUnread = false,
}: ChatBubbleFixedProps) {
  return (
    <>
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            key="chat-bubble"
            initial={{ opacity: 0, scale: 0.5, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.5, y: 20 }}
            transition={{
              type: 'spring',
              damping: 25,
              stiffness: 300,
              duration: 0.4,
            }}
            onClick={() => onToggle(true)}
            className="fixed bottom-6 right-6 z-50 flex items-center justify-center cursor-pointer"
            aria-label="Open AI Chat"
          >
            {/* Main Button */}
            <div className="relative">
              <motion.div
                className="w-14 h-14 bg-gradient-to-br from-indigo-600 to-purple-600 dark:from-indigo-500 dark:to-purple-500 rounded-full shadow-lg flex items-center justify-center hover:shadow-xl transition-shadow"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
              >
                <MessageCircle className="w-7 h-7 text-white" />
              </motion.div>

              {/* Pulse Animation */}
              <motion.div
                className="absolute inset-0 bg-indigo-600 rounded-full -z-10"
                initial={{ scale: 1, opacity: 0.6 }}
                animate={{ scale: 1.5, opacity: 0 }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  repeatDelay: 0.5,
                }}
              />

              {/* Unread Badge */}
              {hasUnread && (
                <motion.div
                  className="absolute -top-1 -right-1 w-4 h-4 bg-rose-500 rounded-full flex items-center justify-center text-[10px] text-white font-bold"
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  1
                </motion.div>
              )}
            </div>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Close/Minimize Button - Always visible when chat open */}
      <AnimatePresence>
        {isOpen && (
          <motion.button
            key="close-button"
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0 }}
            transition={{
              type: 'spring',
              damping: 25,
              stiffness: 300,
              duration: 0.3,
            }}
            onClick={() => onToggle(false)}
            className="fixed bottom-6 right-6 z-50 w-10 h-10 bg-slate-800 hover:bg-slate-700 dark:bg-slate-700 dark:hover:bg-slate-600 rounded-full flex items-center justify-center shadow-lg transition-colors cursor-pointer border border-white/10"
            aria-label="Close AI Chat"
            title="Close chat"
          >
            <X className="w-5 h-5 text-white" />
          </motion.button>
        )}
      </AnimatePresence>
    </>
  );
}
