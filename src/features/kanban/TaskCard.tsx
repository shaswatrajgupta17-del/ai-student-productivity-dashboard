import React, { useState, useEffect } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { motion, AnimatePresence } from 'framer-motion';
import { Clock, Tag, MoreVertical, Sparkles, Hash } from 'lucide-react';
import type { Task } from '../../types';

interface TaskCardProps {
  /** The assignment data to display. */
  task: Task;
  /** Callback triggered when the card is clicked. */
  onClick: (task: Task) => void;
  /** Optional flag to highlight this task as an AI suggestion. */
  isSuggested?: boolean;
}

/**
 * Premium TaskCardComponent.
 * Featuring interactive hover effects, glassmorphism, and urgent-state pulses.
 */
export const TaskCard = React.memo(({ task, onClick, isSuggested }: TaskCardProps) => {
  const [timeRemaining, setTimeRemaining] = useState<string>('');
  const [isOverdue, setIsOverdue] = useState(false);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: task.id,
    data: {
      type: 'Task',
      task,
    },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  /** Real-time timer logic for deadlines */
  useEffect(() => {
    if (!task.dueDate) {
      setTimeRemaining('');
      setIsOverdue(false);
      return;
    }

    const updateTimer = () => {
      const now = Date.now();
      const diff = task.dueDate! - now;
      
      if (diff <= 0) {
        setIsOverdue(true);
        setTimeRemaining('Overdue');
      } else {
        setIsOverdue(false);
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const days = Math.floor(hours / 24);
        
        if (days > 0) setTimeRemaining(`${days}d left`);
        else if (hours > 0) setTimeRemaining(`${hours}h left`);
        else setTimeRemaining(`${Math.floor(diff / (1000 * 60))}m left`);
      }
    };

    updateTimer();
    const interval = setInterval(updateTimer, 60000);
    return () => clearInterval(interval);
  }, [task.dueDate]);

  const priorityMeta = {
    High: { color: 'text-rose-600 dark:text-rose-400', bg: 'bg-rose-500/10' },
    Medium: { color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-500/10' },
    Low: { color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-500/10' },
  };

  const categoryStyles = {
    Assignment: 'text-blue-600 dark:text-blue-400 bg-blue-500/10',
    Study: 'text-indigo-600 dark:text-indigo-400 bg-indigo-500/10',
    Chore: 'text-slate-600 dark:text-slate-400 bg-slate-500/10',
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ y: -4 }}
      layout
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      role="listitem"
      className={`group relative glass-card p-5 cursor-grab active:cursor-grabbing transition-all ${
        isDragging ? 'z-50 opacity-0' : 'opacity-100'
      } ${
        isSuggested 
          ? 'ring-2 ring-blue-500 shadow-[0_0_30px_rgba(59,130,246,0.3)]' 
          : 'hover:shadow-premium'
      } ${
        isOverdue ? 'border-rose-500/20' : ''
      }`}
      onClick={() => onClick(task)}
    >
      <AnimatePresence>
        {isSuggested && (
          <motion.div
            initial={{ scale: 0, rotate: -20 }}
            animate={{ scale: 1, rotate: 0 }}
            className="absolute -right-2 -top-2 z-20 flex h-7 w-7 items-center justify-center rounded-full bg-blue-600 text-white shadow-xl"
          >
            <Sparkles size={14} className="animate-pulse" />
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mb-4 flex items-center justify-between">
        <div className="flex flex-wrap gap-2">
          <span className={`rounded-lg px-2.5 py-1 text-[10px] font-black uppercase tracking-widest ${categoryStyles[task.category]}`}>
            {task.category}
          </span>
          {task.subject && (
            <span className="flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-[10px] font-black uppercase tracking-widest text-slate-500 dark:bg-white/5 dark:text-slate-400">
              <Hash size={10} />
              {task.subject}
            </span>
          )}
        </div>
        <button className="text-slate-300 hover:text-slate-600 dark:text-slate-600 dark:hover:text-slate-300 transition-colors">
          <MoreVertical size={16} />
        </button>
      </div>

      <h3 className="mb-2 line-clamp-2 text-sm font-bold leading-tight tracking-tight text-slate-800 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors font-outfit">
        {task.title}
      </h3>
      
      {task.description && (
        <p className="mb-5 line-clamp-2 text-xs font-medium leading-relaxed text-slate-500 dark:text-slate-400">
          {task.description}
        </p>
      )}

      {task.columnId === 'in-progress' && task.progress > 0 && (
         <div className="mb-5 space-y-2">
           <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-slate-400">
             <span>Engagement</span>
             <span className="text-slate-800 dark:text-white">{task.progress}%</span>
           </div>
           <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-white/5 overflow-hidden">
             <motion.div 
               initial={{ width: 0 }}
               animate={{ width: `${task.progress}%` }}
               transition={{ duration: 1, ease: "easeOut" }}
               className="h-full rounded-full bg-gradient-to-r from-blue-600 to-indigo-500" 
             />
           </div>
         </div>
      )}
      
      <div className="flex items-center justify-between mt-auto">
        <div className="flex items-center gap-3">
          <div className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-black uppercase tracking-widest ${priorityMeta[task.priority].bg} ${priorityMeta[task.priority].color}`}>
            <div className={`h-1.5 w-1.5 rounded-full bg-current`} />
            {task.priority}
          </div>
          
          {task.columnId !== 'done' && timeRemaining && (
            <div className={`flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest ${
              isOverdue ? 'animate-pulse text-rose-500' : 'text-slate-400'
            }`}>
              <Clock size={12} />
              {timeRemaining}
            </div>
          )}
        </div>

        {task.tags?.length > 0 && (
          <div className="flex -space-x-1.5">
             {task.tags.slice(0, 3).map((tag, i) => (
                <div key={i} className="flex h-6 w-6 items-center justify-center rounded-xl border-2 border-white bg-slate-200 text-[10px] dark:border-slate-800 dark:bg-slate-700 shadow-sm" title={tag}>
                  <Tag size={10} className="text-slate-500 dark:text-slate-200" />
                </div>
             ))}
          </div>
        )}
      </div>

    </motion.div>
  );
});
