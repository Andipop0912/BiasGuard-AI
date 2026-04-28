import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Cpu, Zap, Target, FlaskConical, Info } from 'lucide-react';

export interface ModelOption {
  id: string;
  name: string;
  tag: string;
  icon: typeof Cpu;
  color: string;
}

export const MODELS: ModelOption[] = [
  { id: 'gpt-4o-mini', name: 'GPT-4o-mini', tag: 'Fast', icon: Zap, color: 'text-emerald-400' },
  { id: 'claude-3.5-sonnet', name: 'Claude 3.5 Sonnet', tag: 'Balanced', icon: Cpu, color: 'text-orange-400' },
  { id: 'gemini-1.5-pro', name: 'Gemini 1.5 Pro', tag: 'Accurate', icon: Target, color: 'text-blue-400' },
  { id: 'qwen-2.5', name: 'Qwen 2.5', tag: 'Working', icon: FlaskConical, color: 'text-purple-400' },
];

// The backend only supports Qwen 2.5
const ACTIVE_BACKEND_MODEL = 'qwen-2.5';

interface ModelDropdownProps {
  selectedModel: ModelOption;
  onSelect: (model: ModelOption) => void;
}

export default function ModelDropdown({ selectedModel, onSelect }: ModelDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const isUsingFallback = selectedModel.id !== ACTIVE_BACKEND_MODEL;

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const SelectedIcon = selectedModel.icon;

  return (
    <div ref={dropdownRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800/60 border border-slate-700/50 hover:border-slate-600 hover:bg-slate-700/60 transition-all text-xs font-medium text-slate-300 group"
      >
        <SelectedIcon className={`w-3.5 h-3.5 ${selectedModel.color} transition-transform group-hover:scale-110`} />
        <span className="hidden sm:inline">{selectedModel.name}</span>
        <ChevronDown className={`w-3 h-3 text-slate-500 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {/* Backend notice when non-Qwen model selected */}
      {isUsingFallback && (
        <div className="absolute top-full left-0 mt-1.5 flex items-center gap-1 px-2 py-1 rounded-md bg-purple-500/10 border border-purple-500/20 whitespace-nowrap z-40">
          <Info className="w-3 h-3 text-purple-400 shrink-0" />
          <span className="text-[10px] text-purple-300 font-medium">Currently using Qwen 2.5 backend</span>
        </div>
      )}

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.95 }}
            transition={{ duration: 0.15, ease: 'easeOut' }}
            className="absolute bottom-full left-0 mb-2 w-60 bg-slate-900/95 backdrop-blur-xl border border-slate-700/60 rounded-xl shadow-2xl shadow-black/40 overflow-hidden z-50"
          >
            <div className="p-1.5">
              <div className="px-3 py-2 text-[10px] font-semibold uppercase tracking-widest text-slate-500">
                Select Model
              </div>
              {MODELS.map((model) => {
                const Icon = model.icon;
                const isSelected = model.id === selectedModel.id;
                const isActive = model.id === ACTIVE_BACKEND_MODEL;
                return (
                  <button
                    key={model.id}
                    onClick={() => { onSelect(model); setIsOpen(false); }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all text-left group/item ${
                      isSelected
                        ? 'bg-teal-500/10 border border-teal-500/20'
                        : 'hover:bg-slate-800/80 border border-transparent'
                    }`}
                  >
                    <div className={`p-1.5 rounded-md ${isSelected ? 'bg-teal-500/15' : 'bg-slate-800'} transition-colors`}>
                      <Icon className={`w-4 h-4 ${model.color}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className={`text-sm font-medium ${isSelected ? 'text-teal-300' : 'text-slate-200'}`}>
                        {model.name}
                      </div>
                      <div className="text-[10px] text-slate-500 flex items-center gap-1">
                        {model.tag}
                        {isActive && (
                          <span className="ml-1 px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-400 text-[9px] font-semibold uppercase">
                            Active
                          </span>
                        )}
                      </div>
                    </div>
                    {isSelected && (
                      <div className="w-1.5 h-1.5 rounded-full bg-teal-400 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
