import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Shield, Key, Eye, EyeOff, Save, Trash2, Info } from 'lucide-react';
import { useTaskStore } from '../../store/useTaskStore';

/**
 * Premium SettingsView component.
 * Optimized for security, clarity, and design system consistency.
 */
export const SettingsView: React.FC = () => {
  const { apiKey, setApiKey } = useTaskStore();
  const [keyInput, setKeyInput] = useState(apiKey);
  const [showKey, setShowKey] = useState(false);

  const handleSave = () => {
    setApiKey(keyInput.trim());
  };

  const handleClear = () => {
    setKeyInput('');
    setApiKey('');
  };

  return (
    <div className="flex-1 overflow-y-auto p-10 scrollbar-hide">
      <div className="mb-12 flex flex-col gap-1.5">
        <h1 className="text-4xl font-black tracking-tight text-slate-900 dark:text-white font-outfit">Application Settings</h1>
        <p className="text-slate-500 font-semibold tracking-tight">Configure your intelligence engine and security preferences.</p>
      </div>

      <div className="max-w-2xl space-y-10">
        {/* API Key Section */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass-card p-10 shadow-premium"
        >
          <div className="mb-10 flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-[1.25rem] bg-blue-600 text-white shadow-xl shadow-blue-500/20">
              <Key size={24} />
            </div>
            <div>
              <h3 className="text-xl font-black font-outfit tracking-tight">Gemini AI Engine</h3>
              <p className="text-xs font-medium text-slate-500">Enable automated roadmap generation and smart task analysis.</p>
            </div>
          </div>

          <div className="space-y-6">
            <div className="relative">
              <label className="mb-2.5 block text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Secure API Key</label>
              <div className="relative">
                <input
                  type={showKey ? 'text' : 'password'}
                  className="w-full rounded-[1.25rem] border border-slate-200 bg-slate-50 px-5 py-4 pl-5 pr-14 text-sm font-bold outline-none transition-all focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 dark:border-white/10 dark:bg-white/[0.03]"
                  value={keyInput}
                  onChange={(e) => setKeyInput(e.target.value)}
                  placeholder="Enter your Gemini API key..."
                />
                <button
                  type="button"
                  onClick={() => setShowKey(!showKey)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 rounded-xl p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5 transition-all"
                >
                  {showKey ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            <div className="flex gap-4">
              <button
                onClick={handleSave}
                className="flex flex-1 items-center justify-center gap-3 rounded-[1.25rem] bg-blue-600 py-4 text-xs font-black uppercase tracking-widest text-white shadow-xl shadow-blue-500/30 hover:bg-blue-700 hover:scale-[1.03] transition-all active:scale-95"
              >
                <Save size={18} />
                Deploy Config
              </button>
              <button
                onClick={handleClear}
                className="flex items-center justify-center gap-3 rounded-[1.25rem] border border-rose-200 px-8 py-4 text-xs font-black uppercase tracking-widest text-rose-500 transition-all hover:bg-rose-50 dark:border-rose-500/20 dark:hover:bg-rose-500/10"
              >
                <Trash2 size={18} />
                Reset
              </button>
            </div>
          </div>

          <div className="mt-10 rounded-[1.5rem] bg-slate-50 p-6 dark:bg-white/[0.03] border border-slate-100 dark:border-white/[0.05]">
            <div className="mb-3 flex items-center gap-2 text-xs font-black uppercase tracking-widest text-slate-600 dark:text-slate-200">
               <Shield size={16} className="text-emerald-500" />
               Security Protocol
            </div>
            <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400 font-medium">
              Your API key is stored securely in your browser's local state. 
              We never transmit your key to external servers; requests are made directly from your device to Google Gemini endpoints.
            </p>
          </div>
        </motion.div>

        {/* Documentation Section */}
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-card p-10 border-slate-200 dark:border-white/[0.05] shadow-premium bg-white/[0.01]"
        >
          <div className="flex items-start gap-6">
             <div className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500 dark:bg-white/5 shadow-inner">
                <Info size={16} />
             </div>
             <div>
                <h4 className="mb-2 text-lg font-black font-outfit">Obtain an Authentication Key</h4>
                <p className="text-sm leading-relaxed text-slate-500 dark:text-slate-400 font-medium tracking-tight">
                  You can secure a free Gemini API key from the <a href="https://aistudio.google.com/" target="_blank" rel="noreferrer" className="text-blue-600 font-bold hover:underline">Google AI Studio</a>. 
                  Deploying your key unlocks high-intensity study roadmap generation and premium task intelligence.
                </p>
             </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};
