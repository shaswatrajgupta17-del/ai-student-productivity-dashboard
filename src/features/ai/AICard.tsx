import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles, ArrowRight, Lightbulb, Target } from 'lucide-react';
import type { NextTaskSuggestion } from '../../utils/gemini';

interface AICardProps {
  suggestion: NextTaskSuggestion;
  onAction: (taskId: string) => void;
  isLoading?: boolean;
}

/**
 * A premium, glassmorphic card for displaying AI-generated task recommendations.
 * Features a glowing border effect and high-vibrancy typography.
 */
export const AICard: React.FC<AICardProps> = ({ suggestion, onAction }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      className="relative group overflow-hidden rounded-[2.5rem] bg-white p-1 shadow-2xl dark:bg-slate-900"
    >
      {/* Animated Glowing Border */}
      <div className="absolute inset-0 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 opacity-20 blur-xl group-hover:opacity-40 transition-opacity duration-500" />
      
      <div className="relative rounded-[2.25rem] bg-white/90 p-8 backdrop-blur-xl dark:bg-slate-900/90 h-full">
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white shadow-lg shadow-blue-500/30">
              <Sparkles size={20} />
            </div>
            <div>
              <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-blue-600 dark:text-blue-400">Smart Recommendation</h3>
              <p className="text-sm font-medium text-slate-500">Pick of the day</p>
            </div>
          </div>
        </div>

        <div className="mb-8">
          <div className="mb-2 flex items-center gap-2 text-slate-400">
             <Target size={14} />
             <span className="text-[10px] font-bold uppercase">Target Focus</span>
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white mb-4">
            {suggestion.taskTitle}
          </h2>
          
          <div className="space-y-4">
            <div className="flex gap-4 p-4 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/5">
              <div className="mt-1 h-5 w-5 shrink-0 text-blue-500">
                <Lightbulb size={18} />
              </div>
              <div>
                <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {suggestion.reason}
                </p>
              </div>
            </div>
            
            <p className="text-xs italic text-slate-500 pl-4 border-l-2 border-slate-200 dark:border-white/10">
               "{suggestion.motivation}"
            </p>
          </div>
        </div>

        <button
          onClick={() => onAction(suggestion.taskId)}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-900 py-4 text-sm font-bold text-white shadow-xl transition-all hover:bg-slate-800 hover:scale-[1.02] active:scale-[0.98] dark:bg-white dark:text-slate-900"
        >
          View Task
          <ArrowRight size={18} />
        </button>
      </div>
    </motion.div>
  );
};
