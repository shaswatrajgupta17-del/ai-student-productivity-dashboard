import React from 'react';
import { motion } from 'framer-motion';
import { Coffee, BookOpen, CheckCircle2 } from 'lucide-react';
import type { StudySession } from '../../utils/gemini';

interface StudyTimelineProps {
  sessions: StudySession[];
}

/**
 * A beautiful vertical timeline for visualizing AI-generated study plans.
 * Distinguishes between study blocks and breaks with distinct styling.
 */
export const StudyTimeline: React.FC<StudyTimelineProps> = ({ sessions }) => {
  return (
    <div className="space-y-4">
      {sessions.map((session, index) => (
        <motion.div
          key={index}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: index * 0.1 }}
          className="relative pl-8"
        >
          {/* Connector Line */}
          {index !== sessions.length - 1 && (
            <div className="absolute left-[15px] top-6 bottom-[-16px] w-0.5 bg-slate-100 dark:bg-white/5" />
          )}

          {/* Timeline Node */}
          <div className={`absolute left-0 top-1.5 flex h-8 w-8 items-center justify-center rounded-full border-4 border-white dark:border-slate-900 shadow-sm ${
            session.isBreak 
              ? 'bg-amber-500 text-white' 
              : 'bg-blue-600 text-white'
          }`}>
            {session.isBreak ? <Coffee size={14} /> : <BookOpen size={14} />}
          </div>

          {/* Content Card */}
          <div className={`rounded-2xl border p-5 transition-all hover:shadow-md ${
            session.isBreak 
              ? 'bg-amber-50/30 border-amber-100 dark:bg-amber-500/5 dark:border-amber-500/20' 
              : 'bg-white border-slate-100 dark:bg-slate-800/50 dark:border-white/5'
          }`}>
            <div className="mb-1 flex items-center justify-between">
              <span className={`text-[10px] font-bold uppercase tracking-widest ${
                session.isBreak ? 'text-amber-600' : 'text-blue-600'
              }`}>
                {session.time} • {session.duration}
              </span>
              {index === 0 && !session.isBreak && (
                 <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-500">
                    <CheckCircle2 size={12} />
                    Up Next
                 </span>
              )}
            </div>
            <h4 className="text-sm font-bold text-slate-900 dark:text-white">
              {session.activity}
            </h4>
          </div>
        </motion.div>
      ))}
    </div>
  );
};
