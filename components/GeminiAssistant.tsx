
import React, { useState } from 'react';
import { Sparkles, Loader2, X, BrainCircuit, ChevronRight } from 'lucide-react';
import { DataPoint } from '../types';
import { analyzeMarketTrend } from '../services/geminiService';
import { playSound } from '../services/soundService';

interface GeminiAssistantProps {
  symbol: string;
  history: DataPoint[];
}

const GeminiAssistant: React.FC<GeminiAssistantProps> = ({ symbol, history }) => {
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const handleAnalyze = async () => {
    if (!isOpen) {
      setIsOpen(true);
    }

    playSound('AI_START');
    setLoading(true);
    setAnalysis(null);

    const result = await analyzeMarketTrend(symbol, history);

    setAnalysis(result);
    setLoading(false);
    playSound('AI_DONE');
  };

  return (
    <div className="fixed bottom-6 left-24 z-50 flex flex-col items-start gap-2" data-tour="ai-assistant">
      {isOpen && (
        <div className="w-80 bg-trade-panel/95 backdrop-blur-xl border border-trade-accent/30 rounded-xl shadow-2xl overflow-hidden animate-in slide-in-from-bottom-4 fade-in duration-300">
          <div className="bg-gradient-to-r from-trade-accent/20 to-transparent p-3 flex justify-between items-center border-b border-trade-accent/10">
            <h3 className="text-trade-accent font-bold flex items-center gap-2 text-sm uppercase tracking-wide">
              <BrainCircuit className="w-4 h-4" /> Gemini AI Insight
            </h3>
            <button onClick={() => setIsOpen(false)} className="text-slate-500 hover:text-white transition-colors">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-4 min-h-[100px]">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-4 text-slate-400 gap-3">
                <Loader2 className="w-8 h-8 animate-spin text-trade-accent" />
                <span className="text-xs font-medium animate-pulse">Analyzing market volatility...</span>
              </div>
            ) : (
              <div className="text-sm text-slate-300 leading-relaxed">
                {analysis}
              </div>
            )}
          </div>
          {analysis && (
            <div className="bg-slate-900/50 p-2 text-[10px] text-slate-500 text-center border-t border-slate-800">
              AI Technical analysis based on last 20 ticks. Not financial advice.
            </div>
          )}
        </div>
      )}

      {/* Button removed as per user request */}

    </div>
  );
};

export default GeminiAssistant;
