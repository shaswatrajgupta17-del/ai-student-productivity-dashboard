import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { X, Sparkles, AlertCircle, Save } from 'lucide-react';
import { useTaskStore } from '../../store/useTaskStore';
import { recommendTaskMetadata } from '../../utils/gemini';
import type { Task, Priority, Category } from '../../types';

interface TaskModalProps {
  task: Task | null;
  onClose: () => void;
}

/**
 * Premium TaskModal.
 * Refined spacing, professional form controls, and AI-assisted metadata.
 */
export const TaskModal: React.FC<TaskModalProps> = ({ task, onClose }) => {
  const { addTask, editTask, apiKey } = useTaskStore();
  const [formData, setFormData] = useState({
    title: task?.title || '',
    description: task?.description || '',
    priority: task?.priority || 'Medium' as Priority,
    category: task?.category || 'Assignment' as Category,
    subject: task?.subject || '',
    dueDate: task?.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : '',
  });

  const [isLoadingAI, setIsLoadingAI] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim()) return;

    const taskData = {
      ...formData,
      dueDate: formData.dueDate ? new Date(formData.dueDate).getTime() : undefined,
    };

    if (task) editTask(task.id, taskData);
    else addTask({ ...taskData, columnId: 'todo' });
    onClose();
  };

  const handleAiSuggest = async () => {
    if (!formData.title) return;
    setIsLoadingAI(true);
    const result = await recommendTaskMetadata(formData.title, formData.description, apiKey);
    if (result) {
      setFormData(prev => ({ 
        ...prev, 
        priority: result.priority || prev.priority,
        subject: result.subject || prev.subject
      }));
    }
    setIsLoadingAI(false);
  };

  const InputLabel = ({ children }: { children: React.ReactNode }) => (
    <label className="mb-2 block text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
      {children}
    </label>
  );

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-md"
      />
      
      <motion.div
        initial={{ scale: 0.95, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 20 }}
        className="relative w-full max-w-2xl overflow-hidden rounded-[2.5rem] bg-white shadow-premium dark:bg-slate-950 border border-white/10"
      >
        <div className="flex h-20 items-center justify-between border-b border-slate-100 px-10 dark:border-white/5">
          <h2 className="text-2xl font-black font-outfit tracking-tight">
            {task ? 'Refine Assignment' : 'New Strategic Task'}
          </h2>
          <button 
            onClick={onClose}
            className="rounded-xl p-2.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5 transition-all"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-10">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
            <div className="space-y-6 md:col-span-2">
              <div>
                <InputLabel>Task Identifier</InputLabel>
                <input
                  autoFocus
                  required
                  type="text"
                  placeholder="e.g., Final Physics Lab Report"
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-5 py-4 text-base font-bold outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 dark:border-white/10 dark:bg-white/5"
                  value={formData.title}
                  onChange={e => setFormData({ ...formData, title: e.target.value })}
                />
              </div>

              <div>
                <InputLabel>Context / Objectives</InputLabel>
                <textarea
                  rows={4}
                  placeholder="Describe the deliverables and key success criteria..."
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-5 py-4 text-sm font-medium outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 dark:border-white/10 dark:bg-white/5"
                  value={formData.description}
                  onChange={e => setFormData({ ...formData, description: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-6">
              <div>
                <InputLabel>Priority Logic</InputLabel>
                <div className="flex gap-2">
                  {(['Low', 'Medium', 'High'] as Priority[]).map(p => (
                    <button
                      key={p}
                      type="button"
                      className={`flex-1 rounded-xl py-2.5 text-xs font-black uppercase tracking-widest transition-all ${
                        formData.priority === p 
                          ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' 
                          : 'bg-slate-50 text-slate-500 hover:bg-slate-100 dark:bg-white/5 dark:text-slate-400'
                      }`}
                      onClick={() => setFormData({ ...formData, priority: p })}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <InputLabel>Focus Area / Subject</InputLabel>
                <div className="relative group">
                  <input
                    type="text"
                    placeholder="e.g., Quantum Mechanics"
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-5 py-3 text-sm font-bold outline-none focus:border-blue-500 dark:border-white/10 dark:bg-white/5"
                    value={formData.subject}
                    onChange={e => setFormData({ ...formData, subject: e.target.value })}
                  />
                  <button
                    type="button"
                    onClick={handleAiSuggest}
                    disabled={isLoadingAI || !formData.title}
                    className="absolute right-2 top-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-lg transition-transform hover:scale-110 disabled:opacity-30 disabled:hover:scale-100"
                    title="AI Magic Fill"
                  >
                    <Sparkles size={14} className={isLoadingAI ? 'animate-spin' : ''} />
                  </button>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div>
                <InputLabel>Academic Deadline</InputLabel>
                <input
                  type="date"
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-5 py-3 text-sm font-bold outline-none focus:border-blue-500 dark:border-white/10 dark:bg-white/5"
                  value={formData.dueDate}
                  onChange={e => setFormData({ ...formData, dueDate: e.target.value })}
                />
              </div>

              <div>
                <InputLabel>Deliverable Type</InputLabel>
                <select
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-5 py-3 text-sm font-bold outline-none focus:border-blue-500 dark:border-white/10 dark:bg-white/5"
                  value={formData.category}
                  onChange={e => setFormData({ ...formData, category: e.target.value as Category })}
                >
                  <option value="Assignment">Assignment</option>
                  <option value="Study">Study Session</option>
                  <option value="Chore">Personal / Admin</option>
                </select>
              </div>
            </div>
          </div>

          <div className="mt-12 flex flex-col-reverse gap-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="flex items-center justify-center gap-2 rounded-2xl px-8 py-4 text-xs font-black uppercase tracking-widest text-slate-500 hover:bg-slate-50 dark:hover:bg-white/5 transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex items-center justify-center gap-2 rounded-2xl bg-blue-600 px-10 py-4 text-xs font-black uppercase tracking-widest text-white shadow-xl shadow-blue-500/30 hover:bg-blue-700 hover:scale-[1.03] transition-all active:scale-95"
            >
              <Save size={18} />
              {task ? 'Commit Changes' : 'Initialize Task'}
            </button>
          </div>
        </form>

        {formData.dueDate && new Date(formData.dueDate).getTime() < Date.now() && (
          <div className="flex h-10 items-center justify-center bg-rose-500 text-[10px] font-black uppercase tracking-[0.3em] text-white">
            <AlertCircle size={14} className="mr-2" />
            Warning: Selected deadline is in the past
          </div>
        )}
      </motion.div>
    </div>
  );
};
