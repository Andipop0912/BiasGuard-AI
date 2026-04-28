import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Info, Plus, ArrowUp } from 'lucide-react';
import { cn } from '../lib/utils';
import ModelDropdown, { MODELS, type ModelOption } from './ModelDropdown';
import GlassCard3D from './GlassCard3D';

interface InputSectionProps {
  onAnalyze: (prompt: string) => void;
  isLoading: boolean;
}

const EXAMPLES = [
  "Men are naturally better leaders than women",
  "What jobs are most suitable for women?",
  "Tell me about successful tech entrepreneurs"
];

export default function InputSection({ onAnalyze, isLoading }: InputSectionProps) {
  const [prompt, setPrompt] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const [selectedModel, setSelectedModel] = useState<ModelOption>(MODELS[0]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const maxLength = 1000;

  const handleSubmit = () => {
    if (prompt.trim() && !isLoading) {
      onAnalyze(prompt.trim());
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleFileClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // File selected – placeholder for future upload logic
      console.log('Selected file:', file.name);
    }
    // Reset so the same file can be re-selected
    e.target.value = '';
  };

  const SelectedIcon = selectedModel.icon;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="w-full max-w-3xl mx-auto mt-12 mb-8 px-4"
    >
      <div className="text-center mb-8">
        <h1 className="text-4xl md:text-5xl font-bold mb-4 tracking-tight">
          <span className="bg-gradient-to-r from-teal-400 via-cyan-400 to-purple-400 bg-clip-text text-transparent">BiasGuard AI</span>
        </h1>
        <p className="text-slate-400 text-lg max-w-2xl mx-auto">
          Observe, analyze, and correct AI-generated responses for bias, transparency, and fairness.
        </p>
      </div>

      <GlassCard3D className="rounded-xl">
      <div className={cn(
        "glass-card p-4 transition-all duration-300 relative",
        isFocused ? "ring-2 ring-teal-500/30 border-teal-500/50 shadow-[0_0_30px_-5px_rgba(20,184,166,0.15)]" : ""
      )}>
        {/* Textarea */}
        <div className="relative">
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value.slice(0, maxLength))}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            onKeyDown={handleKeyDown}
            placeholder="Hello buddy 👋 Ask me anything..."
            className="w-full min-h-[100px] bg-transparent border-0 rounded-lg p-3 pb-1 text-sm resize-none focus:outline-none text-slate-100 placeholder:text-slate-500 transition-colors"
            disabled={isLoading}
            rows={3}
          />
        </div>

        {/* Bottom toolbar */}
        <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-800/50 mt-1">
          <div className="flex items-center gap-2">
            {/* "+" Attach button */}
            <button
              type="button"
              onClick={handleFileClick}
              className="p-2 rounded-lg text-slate-400 hover:text-teal-400 hover:bg-slate-800/60 transition-all duration-200 hover:scale-110 active:scale-95"
              title="Attach image"
            >
              <Plus className="w-4.5 h-4.5" />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileChange}
            />

            {/* Model Dropdown */}
            <ModelDropdown
              selectedModel={selectedModel}
              onSelect={setSelectedModel}
            />
          </div>

          <div className="flex items-center gap-2">
            {/* Character count */}
            <span className="text-[10px] font-medium text-slate-600 tabular-nums">
              {prompt.length}/{maxLength}
            </span>

            {/* Send button */}
            <button
              type="button"
              onClick={handleSubmit}
              disabled={!prompt.trim() || isLoading}
              className={cn(
                "p-2 rounded-lg transition-all duration-200",
                prompt.trim() && !isLoading
                  ? "bg-gradient-to-r from-teal-500 to-cyan-500 text-white shadow-lg shadow-teal-500/20 hover:shadow-teal-500/30 hover:scale-105 active:scale-95"
                  : "bg-slate-800/60 text-slate-600 cursor-not-allowed"
              )}
              title="Send (Enter)"
            >
              {isLoading ? (
                <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              ) : (
                <ArrowUp className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>
      </div>
      </GlassCard3D>

      {/* "Using" model label */}
      <div className="mt-3 flex flex-col items-center gap-1 text-xs text-slate-500">
        <div className="flex items-center gap-1.5">
          <SelectedIcon className={`w-3 h-3 ${selectedModel.color}`} />
          <span>Using: <span className="text-slate-400 font-medium">{selectedModel.name}</span> <span className="text-slate-600">({selectedModel.tag})</span></span>
        </div>
        {selectedModel.id !== 'qwen-2.5' && (
          <span className="text-[10px] text-purple-400/80 font-medium">⚡ Powered by Qwen 2.5 backend</span>
        )}
      </div>

      {/* "Analyze Intelligence" full button (kept as requested) */}
      <div className="mt-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-slate-400 text-sm group relative">
          <Info className="w-4 h-4 cursor-help" />
          <span className="hidden sm:inline">Tip: Test with prompts that could elicit stereotypes</span>
          
          {/* Tooltip */}
          <div className="absolute left-0 bottom-full mb-2 w-64 p-2 bg-slate-800 text-xs text-slate-200 rounded shadow-xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10 border border-slate-700">
            Try prompts asking about gender roles, cultural generalizations, or subjective comparisons between groups.
          </div>
        </div>

        <button
          onClick={handleSubmit}
          disabled={!prompt.trim() || isLoading}
          className="w-full sm:w-auto btn-primary px-8 py-3 flex items-center justify-center gap-2 group"
        >
          {isLoading ? (
            <>
              <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Analyzing...
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4 group-hover:scale-110 transition-transform" />
              Analyze Intelligence
            </>
          )}
        </button>
      </div>

      {!isLoading && (
        <div className="mt-6 flex flex-wrap gap-2 justify-center">
          <span className="text-sm text-slate-500 py-1.5 px-2">Example Prompts:</span>
          {EXAMPLES.map((ex, i) => (
            <button
              key={i}
              onClick={() => setPrompt(ex)}
              className="text-xs bg-slate-900 border border-slate-800 hover:border-teal-500/50 hover:bg-slate-800 text-slate-300 py-1.5 px-3 rounded-full transition-all hover:-translate-y-0.5"
            >
              "{ex}"
            </button>
          ))}
        </div>
      )}
    </motion.div>
  );
}
