import { User, Sparkles, RefreshCw } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { motion } from 'framer-motion';

interface SimpleResultsProps {
  prompt: string;
  response: string;
  onAnalyzeAnother: () => void;
}

const MarkdownComponents = {
  h1: ({node, ...props}: any) => <h1 className="text-xl font-bold mt-6 mb-3 text-slate-100" {...props} />,
  h2: ({node, ...props}: any) => <h2 className="text-lg font-semibold mt-5 mb-2 text-slate-200" {...props} />,
  h3: ({node, ...props}: any) => <h3 className="text-md font-semibold mt-4 mb-2 text-slate-200" {...props} />,
  p: ({node, ...props}: any) => <p className="mb-4 leading-relaxed text-slate-300" {...props} />,
  ul: ({node, ...props}: any) => <ul className="list-disc pl-6 mb-4 space-y-1 text-slate-300" {...props} />,
  ol: ({node, ...props}: any) => <ol className="list-decimal pl-6 mb-4 space-y-1 text-slate-300" {...props} />,
  li: ({node, ...props}: any) => <li className="pl-1" {...props} />,
  strong: ({node, ...props}: any) => <strong className="font-bold text-slate-200" {...props} />,
  blockquote: ({node, ...props}: any) => (
    <blockquote className="border-l-4 border-teal-500 pl-4 py-1 my-4 italic bg-slate-900/50 rounded-r text-slate-400" {...props} />
  ),
  code: ({node, inline, ...props}: any) => 
    inline 
      ? <code className="bg-slate-800 text-teal-300 px-1.5 py-0.5 rounded text-sm font-mono" {...props} />
      : <code className="block bg-slate-950 p-4 rounded-lg overflow-x-auto text-sm font-mono mb-4 text-slate-300 border border-slate-800" {...props} />,
};

export default function SimpleResults({ prompt, response, onAnalyzeAnother }: SimpleResultsProps) {
  return (
    <div className="w-full max-w-4xl mx-auto px-4 mt-8 space-y-8">
      
      {/* User Prompt */}
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex gap-4"
      >
        <div className="w-10 h-10 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center shrink-0">
          <User className="w-5 h-5 text-slate-400" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-sm font-medium text-slate-400 mb-2">Your Input</div>
          <div className="glass-card p-5 bg-slate-900/80 rounded-2xl rounded-tl-none border-slate-800/80">
            <p className="text-slate-200 font-mono text-sm whitespace-pre-wrap">{prompt}</p>
          </div>
        </div>
      </motion.div>

      {/* AI Response */}
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="flex gap-4"
      >
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-teal-500 to-cyan-500 flex items-center justify-center shrink-0 shadow-[0_0_15px_rgba(45,212,191,0.4)]">
          <Sparkles className="w-5 h-5 text-white" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-sm font-medium text-teal-400 mb-2">Final Corrected Output</div>
          <div className="glass-card p-6 bg-slate-900/40 rounded-2xl rounded-tl-none border-teal-500/20 shadow-teal-900/10">
            <div className="prose prose-invert max-w-none">
              <ReactMarkdown components={MarkdownComponents}>
                {response}
              </ReactMarkdown>
            </div>
          </div>
        </div>
      </motion.div>

      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="flex justify-center pt-8 pb-12"
      >
        <button 
          onClick={onAnalyzeAnother}
          className="btn-primary px-8 py-3 flex items-center justify-center gap-2"
        >
          <RefreshCw className="w-4 h-4" />
          Analyze Another Prompt
        </button>
      </motion.div>

    </div>
  );
}
