'use client';

import React, { useState } from 'react';
import { ChevronDown, ChevronUp, BrainCircuit } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export interface ThinkingStep {
  title: string;
  description: string;
  status: 'pending' | 'in_progress' | 'complete';
  thoughts?: string[];
}

interface ThinkingDisplayProps {
  steps: ThinkingStep[];
  isComplete?: boolean;
  className?: string;
}

export default function ThinkingDisplay({
  steps,
  isComplete = false,
  className = '',
}: ThinkingDisplayProps) {
  // Collapsed by default as per the user's specific request ("by default close")
  const [isExpanded, setIsExpanded] = useState(false);

  if (!steps || steps.length === 0) {
    return null;
  }

  const completedSteps = steps.filter((s) => s.status === 'complete').length;
  const totalSteps = steps.length;

  return (
    <div
      className={`bg-slate-100/75 dark:bg-slate-950/65 border border-slate-200 dark:border-slate-800/80 rounded-2xl p-2.5 sm:p-3 mb-2.5 transition-all shadow-sm ${className}`}
    >
      {/* Header - Always visible */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between hover:bg-slate-200/50 dark:hover:bg-slate-900/50 rounded-xl px-2 py-1 transition-colors cursor-pointer text-left"
      >
        <div className="flex items-center gap-2">
          <BrainCircuit className="w-4.5 h-4.5 text-indigo-500 dark:text-indigo-400" />
          <span className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
            AI Thinking Process
            {isComplete ? (
              <span className="text-[10px] font-medium text-slate-400 dark:text-slate-500">
                ({completedSteps}/{totalSteps} complete)
              </span>
            ) : (
              <span className="text-[10px] font-semibold text-amber-500 dark:text-amber-400 animate-pulse">
                (thinking...)
              </span>
            )}
          </span>
        </div>

        {isExpanded ? (
          <ChevronUp className="w-4 h-4 text-slate-400 dark:text-slate-500" />
        ) : (
          <ChevronDown className="w-4 h-4 text-slate-400 dark:text-slate-500" />
        )}
      </button>

      {/* Expandable Content */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
            className="overflow-hidden"
          >
            <div className="mt-3 pl-2.5 pr-1 pb-1 space-y-3.5 border-t border-slate-200/50 dark:border-slate-800/50 pt-2.5">
              {steps.map((step, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="text-xs"
                >
                  {/* Step Header */}
                  <div className="flex items-start gap-2.5">
                    {step.status === 'complete' && (
                      <span className="text-emerald-500 font-bold select-none">✓</span>
                    )}
                    {step.status === 'in_progress' && (
                      <span className="text-indigo-500 font-bold animate-spin select-none">
                        ⚙
                      </span>
                    )}
                    {step.status === 'pending' && (
                      <span className="text-slate-300 dark:text-slate-700 font-bold select-none">○</span>
                    )}

                    <div className="flex-1 min-w-0">
                      <span
                        className={`font-semibold tracking-wide ${
                          step.status === 'complete'
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : step.status === 'in_progress'
                              ? 'text-indigo-600 dark:text-indigo-400'
                              : 'text-slate-400 dark:text-slate-600'
                        }`}
                      >
                        {step.title}
                      </span>
                      {step.description && (
                        <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                          {step.description}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Nested Thoughts */}
                  {step.thoughts && step.thoughts.length > 0 && (
                    <div className="ml-5 mt-1.5 pl-2.5 border-l border-indigo-500/20 dark:border-indigo-400/25 space-y-1">
                      {step.thoughts.map((thought, tIndex) => (
                        <p key={tIndex} className="text-[10px] text-slate-500 dark:text-slate-400/90 italic leading-relaxed">
                          ↳ {thought}
                        </p>
                      ))}
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
