
import React, { useState, useRef, useEffect } from 'react';
import { gemini } from '../services/geminiService';
import { ChatMessage } from '../types';
import { Send, Bot, Loader2, Sparkles } from 'lucide-react';

interface AIAssistantProps {
  theme?: 'light' | 'dark';
}

const AIAssistant: React.FC<AIAssistantProps> = ({ theme = 'light' }) => {
  const isDark = theme === 'dark';
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'assistant', text: "Analyzing Beta-Type Stirling Cycle... I'm ready to explain the thermodynamic stages of the animation. What would you like to know?" }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setIsLoading(true);

    try {
      const response = await gemini.getExplanation(userMsg);
      setMessages(prev => [...prev, { role: 'assistant', text: response }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'assistant', text: "Communication error. Check your network or API settings." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={`absolute left-8 top-32 w-80 md:w-96 border rounded-[2rem] shadow-2xl flex flex-col overflow-hidden z-20 h-[500px] transition-colors duration-300 ${isDark ? 'bg-slate-900 border-white/10' : 'bg-white border-slate-200'}`}>
      {/* Header */}
      <div className={`p-6 border-b flex items-center justify-between transition-colors ${isDark ? 'bg-white/5 border-white/10' : 'bg-slate-50/50 border-slate-100'}`}>
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${isDark ? 'bg-orange-500' : 'bg-slate-900'}`}>
            <Bot size={20} className="text-white" />
          </div>
          <div>
            <h3 className={`font-bold text-sm tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>ENGINEER AI</h3>
            <span className="text-[10px] text-orange-600 font-bold uppercase tracking-widest">Live Analysis</span>
          </div>
        </div>
        <Sparkles size={16} className={isDark ? 'text-slate-600' : 'text-slate-300'} />
      </div>

      {/* Messages */}
      <div ref={scrollRef} className={`flex-1 overflow-y-auto p-6 space-y-6 scroll-smooth ${isDark ? 'bg-slate-900' : 'bg-white'}`}>
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
            <div className={`max-w-[90%] p-4 rounded-3xl text-sm leading-relaxed transition-colors ${
              msg.role === 'user' 
                ? (isDark ? 'bg-orange-600 text-white rounded-tr-none shadow-md' : 'bg-slate-900 text-white rounded-tr-none shadow-md')
                : (isDark ? 'bg-white/5 text-slate-200 rounded-tl-none border border-white/10' : 'bg-slate-50 text-slate-700 rounded-tl-none border border-slate-200')
            }`}>
              <p className="whitespace-pre-wrap">{msg.text}</p>
            </div>
            <span className="text-[9px] font-bold text-slate-500 uppercase mt-2 mx-2">
              {msg.role === 'user' ? 'Scientist' : 'Assistant'}
            </span>
          </div>
        ))}
        {isLoading && (
          <div className="flex flex-col items-start">
            <div className={`p-4 rounded-3xl rounded-tl-none border flex items-center gap-3 transition-colors ${isDark ? 'bg-white/5 border-white/10' : 'bg-slate-50 border-slate-200'}`}>
              <Loader2 size={16} className="animate-spin text-slate-400" />
              <span className="text-xs text-slate-400 font-medium">Computing kinetics...</span>
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      <div className={`p-6 border-t transition-colors ${isDark ? 'bg-white/5 border-white/10' : 'bg-slate-50/80 border-slate-100'}`}>
        <form 
          onSubmit={(e) => { e.preventDefault(); handleSend(); }}
          className="relative"
        >
          <input 
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Query engine specs..."
            className={`w-full border rounded-2xl py-4 pl-5 pr-14 text-sm transition-all shadow-sm focus:outline-none focus:ring-2 ${isDark ? 'bg-slate-800 border-white/10 text-white focus:ring-orange-500/20' : 'bg-white border-slate-200 text-slate-900 focus:ring-slate-900/5'}`}
          />
          <button 
            type="submit"
            disabled={isLoading}
            className={`absolute right-2 top-1/2 -translate-y-1/2 p-3 text-white rounded-xl disabled:opacity-50 transition-all shadow-md ${isDark ? 'bg-orange-600 hover:bg-orange-500' : 'bg-slate-900 hover:bg-slate-800'}`}
          >
            <Send size={18} />
          </button>
        </form>
      </div>
    </div>
  );
};

export default AIAssistant;
