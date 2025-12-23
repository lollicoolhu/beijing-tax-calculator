import React, { useState } from 'react';
import { getTaxAdvice } from '../services/geminiService';
import { AnnualResult } from '../types';
import { Sparkles, Send, Loader2 } from 'lucide-react';

interface Props {
  taxResult: AnnualResult;
}

const AIAdvisor: React.FC<Props> = ({ taxResult }) => {
  const [question, setQuestion] = useState('');
  const [advice, setAdvice] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleAsk = async () => {
    if (loading) return;
    setLoading(true);
    setAdvice(null);
    const result = await getTaxAdvice(taxResult, question);
    setAdvice(result);
    setLoading(false);
  };

  return (
    <div className="bg-gradient-to-br from-indigo-50 to-purple-50 p-6 rounded-xl border border-indigo-100 shadow-sm mt-8">
      <div className="flex items-center gap-2 mb-4">
        <Sparkles className="w-5 h-5 text-indigo-600" />
        <h3 className="text-lg font-bold text-indigo-900">AI 税务顾问 (AI Tax Advisor)</h3>
      </div>
      
      <p className="text-sm text-indigo-700 mb-4">
        基于您的计算结果，我可以为您提供分析或优化建议。Ask me anything about your Beijing tax breakdown!
      </p>

      <div className="flex gap-2 mb-4">
        <input 
          type="text" 
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="例如：如何通过专项附加扣除少交税？"
          className="flex-1 px-4 py-2 rounded-lg border border-indigo-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          onKeyDown={(e) => e.key === 'Enter' && handleAsk()}
        />
        <button 
          onClick={handleAsk}
          disabled={loading}
          className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 flex items-center gap-2 transition-colors"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          Ask
        </button>
      </div>

      {advice && (
        <div className="bg-white p-4 rounded-lg border border-indigo-100 text-sm text-gray-700 leading-relaxed whitespace-pre-wrap animate-in fade-in duration-300">
            {advice}
        </div>
      )}
    </div>
  );
};

export default AIAdvisor;