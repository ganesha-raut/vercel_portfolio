'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';

interface StreamingIndicatorProps {
  isActive: boolean;
  message?: string;
}

export default function StreamingIndicator({
  isActive,
  message = 'AI is writing...',
}: StreamingIndicatorProps) {
  if (!isActive) {
    return null;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="flex items-center gap-2 text-xs font-medium text-indigo-600 dark:text-indigo-400 pl-3 py-1.5"
    >
      <Loader2 className="w-3.5 h-3.5 animate-spin" />
      <span>{message}</span>

      {/* Animated dots */}
      <div className="flex gap-0.5 items-center select-none">
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            className="w-1 h-1 bg-indigo-600 dark:bg-indigo-400 rounded-full"
            animate={{ opacity: [0.3, 1, 0.3] }}
            transition={{
              duration: 1.4,
              repeat: Infinity,
              delay: i * 0.2,
            }}
          />
        ))}
      </div>
    </motion.div>
  );
}
