import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Play, Clock, CheckCircle2, BookOpen, Brain, Hash } from 'lucide-react';
import { useTaskStore } from '../../store/useTaskStore';
import { generateStudyPlanStructured } from '../../utils/gemini';
import { StudyTimeline } from '../ai/StudyTimeline';
import { AISkeleton } from '../ai/AISkeleton';
import { toast } from 'sonner';
import type { StudySession } from '../../utils/gemini';

/**
 * Premium PlannerView component.
 * Optimized for layout balance, professional typography, and high-fidelity AI components.
 */
export const PlannerView: React.FC = () => {
  const { tasks, apiKey } = useTaskStore();
  const [aiPlan, setAiPlan] = useState<StudySession[] | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleGeneratePlan = async () => {
    setIsLoading(true);
    const result = await generateStudyPlanStructured(tasks.filter(t => t.columnId !== 'done'), apiKey);
    if (result.success && result.data) {
      setAiPlan(result.data);
    } else {
      toast.error(result.error || "Failed to generate roadmap");
    }
    setIsLoading(false);
  };

  const tasksForToday = tasks.filter(t => t.columnId !== 'done').slice(0, 5);

  return (
    <div className="flex-1 p-8">
      <div className="mb-10 flex flex-col gap-1.5">
        <h1 className="text-4xl font-black tracking-tight text-slate-900 dark:text-white font-outfit">Study Orchestrator</h1>
        <p className="text-slate-500 font-semibold tracking-tight">AI-optimized sessions to maximize learning efficiency.</p>
      </div>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-3">
        {/* Main Planner Area */}
        <div className="lg:col-span-2 space-y-10">
          <div className="glass-card overflow-hidden shadow-premium border-none relative bg-white/[0.03]">
            <div className="bg-gradient-to-br from-blue-700 via-indigo-700 to-violet-800 p-12 text-white relative">
              <div className="absolute top-0 right-0 p-12 opacity-10">
                 <Brain size={140} />
              </div>
              <div className="relative z-10">
                <div className="flex items-center gap-4 mb-8">
                  <div className="rounded-2xl bg-white/10 p-4 backdrop-blur-2xl">
                    <Sparkles size={32} />
                  </div>
                  <h2 className="text-4xl font-black font-outfit tracking-tighter">AI Planning Engine</h2>
                </div>
                <p className="mb-12 max-w-lg text-blue-100 text-xl leading-relaxed font-bold tracking-tight">
                  Let Gemini analyze your Roadmap and generate a high-intensity study schedule tailored to your focus areas.
                </p>
                <button 
                  onClick={handleGeneratePlan}
                  disabled={isLoading || tasks.filter(t => t.columnId !== 'done').length === 0}
                  className="group flex items-center gap-4 rounded-3xl bg-white px-10 py-5 text-lg font-black text-blue-700 shadow-2xl transition-all hover:bg-blue-50 active:scale-95 disabled:opacity-50"
                >
                  {isLoading ? (
                    <div className="h-6 w-6 animate-spin rounded-full border-[3px] border-blue-600 border-t-transparent" />
                  ) : (
                    <Brain size={26} className="transition-transform group-hover:rotate-12" />
                  )}
                  {isLoading ? 'Processing Roadmap...' : 'Generate Roadmap'}
                </button>
              </div>
            </div>

            <div className="p-12">
              <AnimatePresence mode="wait">
                {isLoading ? (
                  <AISkeleton key="skeleton" type="timeline" />
                ) : aiPlan ? (
                  <motion.div
                    key="ai-result"
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="max-w-none"
                  >
                    <StudyTimeline sessions={aiPlan} />
                  </motion.div>
                ) : (
                  <motion.div 
                    key="empty-state"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex flex-col items-center justify-center py-24 text-center"
                  >
                    <div className="mb-8 rounded-[2rem] bg-slate-100 p-10 dark:bg-white/[0.03] shadow-inner">
                      <BookOpen size={64} className="text-slate-300" />
                    </div>
                    <h3 className="text-2xl font-black text-slate-900 dark:text-white font-outfit">System Standby</h3>
                    <p className="text-sm font-semibold text-slate-500 max-w-xs mx-auto mt-3 tracking-tight">
                       Initialize the Planning Engine above to generate your specialized Roadmap for the current session.
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Sidebar Intelligence */}
        <div className="space-y-10">
          <div className="glass-card p-8 shadow-premium">
            <h3 className="mb-8 flex items-center gap-2 text-xs font-black uppercase tracking-[0.2em] text-slate-400">
              <CheckCircle2 size={16} className="text-blue-500" />
              Focus Priority
            </h3>
            <div className="space-y-5">
              {tasksForToday.length > 0 ? tasksForToday.map((task) => (
                <div key={task.id} className="group relative rounded-[1.5rem] border border-slate-100 bg-white p-6 transition-all hover:bg-slate-50 hover:shadow-xl dark:border-white/[0.05] dark:bg-white/[0.02] dark:hover:bg-white/[0.05]">
                   <div className="mb-2 flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-blue-600">
                     <Hash size={10} />
                     {task.subject || 'General'}
                   </div>
                   <h4 className="text-lg font-black text-slate-800 dark:text-white line-clamp-1 font-outfit">{task.title}</h4>
                   <button className="absolute right-6 top-1/2 -translate-y-1/2 rounded-xl bg-blue-600 p-3 text-white opacity-0 shadow-xl shadow-blue-500/20 transition-all group-hover:opacity-100 hover:scale-110">
                      <Play size={20} className="fill-current" />
                   </button>
                </div>
              )) : (
                <div className="py-16 text-center text-[10px] font-black uppercase tracking-widest text-slate-400 border-2 border-dashed border-slate-100 rounded-[2rem] dark:border-white/5">
                  Roadmap Complete
                </div>
              )}
            </div>
          </div>

          <div className="glass-card p-8 bg-gradient-to-br from-blue-600/5 to-indigo-600/5 shadow-premium overflow-hidden relative">
            <div className="absolute -bottom-10 -right-10 h-40 w-40 bg-blue-500/10 blur-3xl rounded-full" />
            <div className="flex items-center gap-4 mb-8 relative z-10">
              <div className="flex h-14 w-14 items-center justify-center rounded-[1.25rem] bg-blue-600 text-white shadow-xl shadow-blue-500/30">
                <Clock size={28} />
              </div>
              <div className="flex-1">
                <h4 className="text-xl font-black font-outfit">Focus Goal</h4>
                <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest">Target Met</p>
              </div>
            </div>
            <div className="h-3 w-full rounded-full bg-slate-100 dark:bg-white/10 overflow-hidden relative z-10">
               <motion.div 
                 initial={{ width: 0 }}
                 animate={{ width: '68%' }}
                 transition={{ duration: 1.5, ease: 'easeOut' }}
                 className="h-full rounded-full bg-gradient-to-r from-blue-500 to-indigo-600 shadow-[0_0_10px_rgba(59,130,246,0.3)]" 
               />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
