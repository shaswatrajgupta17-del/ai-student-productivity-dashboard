import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Flame, 
  CheckCircle, 
  Award, 
  Sparkles, 
  RefreshCcw, 
  AlertCircle, 
  TrendingUp,
  Brain,
  Timer,
  ChevronRight
} from 'lucide-react';
import { toast } from 'sonner';
import { ProductivityChart } from './ProductivityChart';
import { StatusDistribution } from './StatusDistribution';
import { SubjectChart } from './SubjectChart';
import { useTaskStore } from '../../store/useTaskStore';
import { suggestNextBestTaskStructured } from '../../utils/gemini';
import { AICard } from '../ai/AICard';
import { AISkeleton } from '../ai/AISkeleton';
import { getProductivityInsights } from '../../utils/analytics/analyticsUtils';
import type { NextTaskSuggestion } from '../../utils/gemini';

/**
 * Premium Command Center Dashboard.
 * Optimized for layout balance, professional typography, and high-fidelity insights.
 */
export const Overview: React.FC = () => {
  const { stats, tasks, apiKey } = useTaskStore();
  const [aiSuggestion, setAiSuggestion] = useState<NextTaskSuggestion | null>(null);
  const [isAiLoading, setIsAiLoading] = useState(false);

  const insights = useMemo(() => getProductivityInsights(tasks), [tasks]);

  const handleGetAiSuggestion = async () => {
    setIsAiLoading(true);
    const result = await suggestNextBestTaskStructured(tasks.filter(t => t.columnId !== 'done'), apiKey);
    if (result.success && result.data) {
      setAiSuggestion(result.data);
    } else {
      toast.error(result.error || "Failed to get AI recommendation");
    }
    setIsAiLoading(false);
  };

  const StatCard = ({ icon: Icon, label, value, color, delay, subValue }: { icon: any, label: string, value: string | number, color: string, delay: number, subValue?: string }) => (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay }}
      className="glass-card flex flex-1 min-w-[220px] items-center gap-4 p-6 hover:translate-y-[-4px] hover:bg-white dark:hover:bg-slate-900 shadow-premium"
    >
      <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-${color}-500/10 text-${color}-600 dark:text-${color}-400`}>
        <Icon size={24} />
      </div>
      <div>
        <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">{label}</h4>
        <div className="flex items-baseline gap-1.5">
          <div className="text-2xl font-black text-slate-900 dark:text-white font-outfit uppercase tracking-tighter">{value}</div>
          {subValue && <span className="text-[10px] font-bold text-slate-400">{subValue}</span>}
        </div>
      </div>
    </motion.div>
  );

  return (
    <div className="flex-1 p-8">
      <div className="mb-10 flex flex-col gap-1.5">
        <h1 className="text-4xl font-black tracking-tight text-slate-900 dark:text-white font-outfit">Command Center</h1>
        <p className="text-slate-500 font-semibold tracking-tight">Intelligence and real-time performance metrics.</p>
      </div>

      {/* Quick Stats Grid */}
      <div className="mb-10 flex flex-wrap gap-6">
        <StatCard icon={Flame} label="Daily Streak" value={stats.streak} color="orange" delay={0.1} subValue="Days" />
        <StatCard icon={CheckCircle} label="Solved Today" value={stats.tasksCompletedToday} color="emerald" delay={0.2} />
        <StatCard icon={Award} label="Experience" value={stats.points || 0} color="blue" delay={0.3} subValue="XP" />
        <StatCard icon={AlertCircle} label="Overdue Alert" value={insights.overdueCount} color="rose" delay={0.4} />
      </div>

      <div className="grid grid-cols-1 gap-10 xl:grid-cols-3">
        {/* Main Analytics Area */}
        <div className="xl:col-span-2 space-y-10">
          <ProductivityChart />
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
             <StatusDistribution />
             <SubjectChart />
          </div>
        </div>

        {/* Intelligence Sidebar */}
        <div className="space-y-10">
          {/* Productivity Health Widget */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="glass-card p-8 bg-gradient-to-br from-indigo-700 via-blue-700 to-indigo-800 text-white shadow-premium"
          >
            <div className="flex items-center gap-3 mb-8">
               <div className="bg-white/10 p-2.5 rounded-2xl backdrop-blur-md">
                 <TrendingUp size={22} />
               </div>
               <h3 className="text-xl font-bold font-outfit">Productivity Pulse</h3>
            </div>
            
            <div className="space-y-8">
               <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-blue-100 text-[10px] font-black uppercase tracking-widest">
                     <Brain size={14} />
                     Compliance Score
                  </div>
                  <span className="text-2xl font-black font-outfit">{insights.completionRate}%</span>
               </div>
               <div className="h-2.5 w-full bg-white/10 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }} 
                    animate={{ width: `${insights.completionRate}%` }}
                    transition={{ duration: 1.5, ease: "easeOut" }}
                    className="h-full bg-white shadow-[0_0_10px_rgba(255,255,255,0.5)]" 
                  />
               </div>
               
               <div className="p-5 rounded-[1.5rem] bg-white/10 backdrop-blur-md border border-white/5 relative group overflow-hidden">
                  <div className="absolute top-0 right-0 p-2 opacity-5">
                    <Sparkles size={40} />
                  </div>
                  <p className="text-sm font-bold text-blue-50 italic relative z-10 leading-relaxed">
                    "{insights.highlight}"
                  </p>
               </div>

               <div className="flex items-center gap-4 pt-6 border-t border-white/10">
                  <div className="p-3 rounded-2xl bg-white/10">
                     <Timer size={20} />
                  </div>
                  <div className="flex-1">
                     <div className="text-[10px] font-black uppercase tracking-widest text-blue-100 mb-0.5">Top Focus Area</div>
                     <div className="text-lg font-bold font-outfit">{insights.mostFocusSubject}</div>
                  </div>
                  <ChevronRight size={20} className="text-blue-300 opacity-50" />
               </div>
            </div>
          </motion.div>

          {/* AI Advisor Command */}
          <div className="space-y-5">
            <div className="flex items-center justify-between px-3">
              <h3 className="flex items-center gap-2 text-xs font-black uppercase tracking-[0.2em] text-slate-400">
                 <Sparkles size={14} className="text-blue-500" />
                 AI Advisor
              </h3>
              <button 
                onClick={handleGetAiSuggestion}
                disabled={isAiLoading || tasks.filter(t => t.columnId !== 'done').length === 0}
                className="text-slate-400 hover:text-blue-500 transition-all disabled:opacity-20 active:scale-90"
              >
                <RefreshCcw size={16} className={isAiLoading ? 'animate-spin' : ''} />
              </button>
            </div>

            <AnimatePresence mode="wait">
              {isAiLoading ? (
                <AISkeleton key="skeleton" type="card" />
              ) : aiSuggestion ? (
                <AICard 
                  key="ai-card"
                  suggestion={aiSuggestion} 
                  onAction={() => {}} 
                />
              ) : (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="glass-card p-10 border-dashed border-2 flex flex-col items-center justify-center text-center bg-slate-50/50 dark:bg-white/[0.01] border-slate-200 dark:border-white/5"
                >
                  <div className="h-14 w-14 rounded-[1.5rem] bg-white dark:bg-slate-900 flex items-center justify-center mb-5 shadow-xl">
                     <Brain size={28} className="text-blue-500" />
                  </div>
                  <h4 className="text-lg font-bold mb-2 font-outfit">Consult the Oracle</h4>
                  <p className="text-[11px] font-medium text-slate-500 mb-8 max-w-[180px]">
                    Gemini can analyze your roadmap and prioritize your deep work.
                  </p>
                  <button 
                    onClick={handleGetAiSuggestion}
                    className="w-full py-4 bg-slate-900 text-white dark:bg-white dark:text-slate-900 rounded-[1.25rem] text-xs font-black uppercase tracking-widest hover:scale-[1.03] transition-all shadow-xl"
                  >
                    Analyze My Week
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
};
