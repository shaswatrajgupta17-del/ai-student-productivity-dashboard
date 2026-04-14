import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, 
  Send, 
  Sparkles, 
  Bot, 
  User, 
  Trash2, 
  Check, 
  PlusCircle,
  Edit2,
  Calendar,
  Zap,
  LayoutDashboard
} from 'lucide-react';
import { useTaskStore } from '../store/useTaskStore';
import { processAIChat } from '../utils/gemini';
import type { ChatMessage, AIActionProposal } from '../utils/gemini';
import { toast } from 'sonner';

interface AIAssistantDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

/**
 * Refined AIAssistantDrawer.
 * Features persistent memory, quick-start tiles, and premium bubble aesthetics.
 */
export const AIAssistantDrawer: React.FC<AIAssistantDrawerProps> = ({ isOpen, onClose }) => {
  const { tasks, apiKey, addTask, editTask, chatHistory, addChatMessage, clearChatHistory } = useTaskStore();
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [currentProposal, setCurrentProposal] = useState<AIActionProposal | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [chatHistory, isTyping]);

  const handleSendMessage = async (customMsg?: string) => {
    const textToSend = customMsg || input;
    if (!textToSend.trim() || isTyping) return;

    const userMessage: ChatMessage = { role: 'user', content: textToSend };
    addChatMessage(userMessage);
    setInput('');
    setIsTyping(true);
    setCurrentProposal(null);

    // Send full history for context
    const result = await processAIChat([...chatHistory, userMessage], tasks, apiKey);
    
    setIsTyping(false);
    if (result.success && result.data) {
      addChatMessage({ role: 'model', content: result.data.response });
      if (result.data.proposal && result.data.proposal.type !== 'NONE') {
        setCurrentProposal(result.data.proposal);
      }
    } else {
      toast.error(result.error || "Assistant unavailable.");
    }
  };

  const handleApplyProposal = () => {
    if (!currentProposal || !currentProposal.taskData) return;

    try {
      if (currentProposal.type === 'CREATE_TASK') {
        addTask({
          title: currentProposal.taskData.title || 'New Task',
          description: currentProposal.taskData.description || '',
          priority: currentProposal.taskData.priority || 'Medium',
          category: currentProposal.taskData.category || 'Assignment',
          subject: currentProposal.taskData.subject || 'General',
          columnId: 'todo'
        });
      } else if (currentProposal.type === 'EDIT_TASK' && currentProposal.taskData.id) {
        const { id, ...updates } = currentProposal.taskData;
        editTask(id, updates);
      }
      
      setCurrentProposal(null);
      addChatMessage({ role: 'model', content: "Task updated! I'm ready for your next request." });
      toast.success("Applied AI changes");
    } catch (err) {
      toast.error("Failed to apply changes.");
    }
  };

  const QuickAction = ({ icon: Icon, label, prompt }: { icon: any, label: string, prompt: string }) => (
    <button 
      onClick={() => handleSendMessage(prompt)}
      className="flex w-full items-center gap-3 rounded-2xl bg-slate-50 p-4 text-left transition-all hover:bg-blue-50 dark:bg-white/5 dark:hover:bg-blue-500/10 group border border-transparent hover:border-blue-500/20"
    >
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white shadow-sm dark:bg-slate-800 group-hover:scale-110 transition-transform">
        <Icon size={18} className="text-blue-600" />
      </div>
      <div>
        <div className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 group-hover:text-blue-500">Quick Start</div>
        <div className="text-xs font-bold text-slate-700 dark:text-slate-200">{label}</div>
      </div>
    </button>
  );

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-[60] bg-slate-900/40 backdrop-blur-sm"
          />

          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 200 }}
            className="fixed inset-y-0 right-0 z-[70] flex w-full max-w-md flex-col bg-white shadow-2xl dark:bg-slate-950 border-l border-white/5"
          >
            {/* Header */}
            <div className="flex h-16 items-center justify-between border-b border-white/5 px-6 bg-white/50 dark:bg-slate-950/50 backdrop-blur-md">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-lg">
                    <Sparkles size={20} />
                  </div>
                  <div className="absolute -right-0.5 -bottom-0.5 h-3 w-3 rounded-full border-2 border-white bg-emerald-500 dark:border-slate-950" />
                </div>
                <div>
                  <h2 className="text-sm font-bold tracking-tight">Academic Assistant</h2>
                  <p className="text-[10px] font-medium text-slate-500">History Persisted</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => { clearChatHistory(); toast.info("Chat history cleared"); }}
                  className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-rose-500 dark:hover:bg-white/5"
                  title="Clear Chat"
                >
                  <Trash2 size={18} />
                </button>
                <button 
                  onClick={onClose}
                  className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5"
                >
                   <X size={20} />
                </button>
              </div>
            </div>

            {/* Chat Messages */}
            <div 
              ref={scrollRef}
              className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-hide"
            >
              <AnimatePresence>
                {chatHistory.map((msg, i) => (
                  <motion.div 
                    key={i}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
                  >
                    <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl shadow-md ${
                      msg.role === 'user' ? 'bg-blue-600 text-white' : 'bg-white dark:bg-slate-800 text-blue-600'
                    }`}>
                      {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
                    </div>
                    <div className={`max-w-[85%] rounded-[1.25rem] p-4 text-sm leading-relaxed shadow-sm ${
                      msg.role === 'user' 
                        ? 'bg-blue-600 text-white rounded-tr-none' 
                        : 'bg-slate-50 dark:bg-white/5 text-slate-800 dark:text-slate-200 rounded-tl-none border border-slate-100 dark:border-white/5'
                    }`}>
                       {msg.content}
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>

              {isTyping && (
                <div className="flex gap-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white dark:bg-slate-800 text-blue-600 shadow-md">
                    <Bot size={16} className="animate-pulse" />
                  </div>
                  <div className="flex gap-1.5 items-center p-4 bg-slate-50 dark:bg-white/5 rounded-2xl rounded-tl-none border border-slate-100 dark:border-white/5">
                     <motion.div animate={{ opacity: [0.2, 1, 0.2] }} transition={{ repeat: Infinity, duration: 1 }} className="h-1.5 w-1.5 rounded-full bg-blue-500" />
                     <motion.div animate={{ opacity: [0.2, 1, 0.2] }} transition={{ repeat: Infinity, duration: 1, delay: 0.2 }} className="h-1.5 w-1.5 rounded-full bg-blue-500" />
                     <motion.div animate={{ opacity: [0.2, 1, 0.2] }} transition={{ repeat: Infinity, duration: 1, delay: 0.4 }} className="h-1.5 w-1.5 rounded-full bg-blue-500" />
                  </div>
                </div>
              )}

              {/* Proposal Card */}
              <AnimatePresence>
                {currentProposal && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="glass-card mt-2 border-2 border-blue-500/30 p-6 overflow-hidden relative shadow-2xl"
                  >
                    <div className="flex justify-between items-start mb-4">
                       <div className="flex items-center gap-2">
                          <div className="p-2 rounded-xl bg-blue-600/10 text-blue-600">
                             {currentProposal.type === 'CREATE_TASK' ? <PlusCircle size={20} /> : <Edit2 size={20} />}
                          </div>
                          <h3 className="text-sm font-bold tracking-tight">AI Proposal</h3>
                       </div>
                       <div className="text-[10px] font-black uppercase text-blue-600 dark:text-blue-400 bg-blue-500/10 px-2 py-1 rounded-md">Action Ready</div>
                    </div>

                    <p className="mb-4 text-xs text-slate-500 font-medium leading-relaxed italic">
                      "{currentProposal.explanation}"
                    </p>

                    <div className="mb-6 rounded-2xl bg-white dark:bg-slate-900 p-4 border border-slate-100 dark:border-white/5 shadow-inner">
                       <div className="text-[10px] font-black uppercase tracking-[0.1em] text-slate-400 mb-2">Change Preview</div>
                       <div className="text-sm font-bold mb-1 text-slate-800 dark:text-white">{currentProposal.taskData?.title}</div>
                       <div className="text-[10px] text-slate-500 line-clamp-2">
                         {currentProposal.taskData?.description}
                       </div>
                    </div>

                    <div className="flex gap-3">
                       <button 
                         onClick={handleApplyProposal}
                         className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-xs font-bold text-white shadow-xl shadow-blue-500/30 hover:bg-blue-700 hover:scale-[1.02] active:scale-95 transition-all"
                       >
                          <Check size={16} />
                          Apply Changes
                       </button>
                       <button 
                         onClick={() => setCurrentProposal(null)}
                         className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 dark:bg-white/5 text-slate-400 hover:text-rose-500 transition-colors"
                       >
                          <Trash2 size={18} />
                       </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {chatHistory.length === 1 && !isTyping && (
                <div className="mt-4 grid grid-cols-1 gap-3">
                  <QuickAction 
                     icon={Calendar} 
                     label="Summarize My Week" 
                     prompt="Analyze my task list and give me a brief summary of my week, including how many tasks I have left and if anything looks urgent." 
                  />
                  <QuickAction 
                     icon={Zap} 
                     label="High Intensity Plan" 
                     prompt="Create a high intensity 2-hour study plan for my most urgent task right now." 
                  />
                  <QuickAction 
                     icon={LayoutDashboard} 
                     label="Workload Audit" 
                     prompt="Audit my current workload. Do I have too many high-priority tasks? How can I re-organize them?" 
                  />
                </div>
              )}
            </div>

            {/* Input Area */}
            <div className="border-t border-white/5 p-6 bg-white/50 dark:bg-slate-950/50 backdrop-blur-md">
              <div className="relative group">
                <input 
                  type="text" 
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                  placeholder="Message StudentOS..."
                  className="w-full rounded-[1.25rem] border border-slate-200 bg-white px-5 py-4 pr-14 text-sm font-medium outline-none transition-all focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 dark:border-white/10 dark:bg-slate-900"
                />
                <button 
                  onClick={() => handleSendMessage()}
                  disabled={!input.trim() || isTyping}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-[1rem] bg-blue-600 text-white shadow-lg shadow-blue-500/30 transition-all hover:bg-blue-700 active:scale-95 disabled:opacity-30"
                >
                  <Send size={18} />
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
