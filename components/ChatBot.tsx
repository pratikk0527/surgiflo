
import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Sparkles, Bot, Trash2, BrainCircuit, ToggleLeft, ToggleRight } from 'lucide-react';
import { getAdvisorResponse } from '../geminiService';
import { ChatMessage, Product, Transaction } from '../types';

interface Props {
  products: Product[];
  transactions: Transaction[];
}

const ChatBot: React.FC<Props> = ({ products, transactions }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [deepThinking, setDeepThinking] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'model', text: "Welcome to SurgiFlow Advisor. Ask me for 'Top products' or 'Recommendations for Dr. Patel'.", timestamp: new Date().toISOString() }
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isTyping) return;
    const userMsg: ChatMessage = { role: 'user', text: input, timestamp: new Date().toISOString() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    try {
      const response = await getAdvisorResponse(input, { products, transactions }, deepThinking);
      setMessages(prev => [...prev, { role: 'model', text: response, timestamp: new Date().toISOString() }]);
    } catch (e) {
      console.error(e);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <>
      <button 
        onClick={() => setIsOpen(true)} 
        className={`fixed bottom-10 right-10 z-40 p-5 rounded-[2rem] bg-slate-950 text-white shadow-2xl transition-all hover:scale-110 active:scale-90 ${isOpen ? 'scale-0' : 'scale-100'}`}
      >
        <div className="absolute inset-0 bg-emerald-500 rounded-[2rem] blur-xl opacity-20 animate-pulse" />
        <MessageSquare className="w-8 h-8 relative z-10" />
      </button>

      {isOpen && (
        <div className={`fixed bottom-10 right-10 z-[110] w-[450px] max-w-[calc(100vw-2rem)] h-[650px] max-h-[85vh] bg-white rounded-[3rem] shadow-2xl border flex flex-col overflow-hidden animate-in zoom-in-95 duration-300 ${deepThinking ? 'border-indigo-500 ring-2 ring-indigo-500/20' : 'border-slate-100'}`}>
          <header className={`${deepThinking ? 'bg-indigo-950' : 'bg-slate-950'} p-6 text-white flex items-center justify-between transition-colors duration-500`}>
            <div className="flex items-center gap-3">
              <div className={`${deepThinking ? 'bg-indigo-500' : 'bg-emerald-500'} p-2.5 rounded-2xl shadow-lg transition-colors duration-500`}><Bot className="w-6 h-6" /></div>
              <div>
                 <h3 className="text-lg font-black tracking-tight italic">Advisor <span className={deepThinking ? 'text-indigo-400' : 'text-emerald-500'}>AI</span></h3>
                 <p className="text-[9px] font-black uppercase text-slate-500 tracking-widest">{deepThinking ? 'Neural Core Active' : 'Consultative SME Engine'}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
               <button 
                 onClick={() => setDeepThinking(!deepThinking)}
                 className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-[8px] font-black uppercase tracking-widest transition-all ${deepThinking ? 'bg-indigo-500 text-white' : 'bg-white/10 text-slate-400 hover:bg-white/20'}`}
                 title="Toggle Deep Reasoning"
               >
                 <BrainCircuit className="w-3.5 h-3.5" />
                 Deep Reason
               </button>
               <button onClick={() => setIsOpen(false)} className="p-2 hover:bg-white/10 rounded-xl"><X className="w-6 h-6" /></button>
            </div>
          </header>

          <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50/50 custom-scrollbar">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] p-5 rounded-[2rem] text-sm leading-relaxed shadow-sm ${
                  m.role === 'user' ? 'bg-slate-950 text-white rounded-tr-none' : 'bg-white text-slate-800 rounded-tl-none border border-slate-100'
                }`}>
                  {m.text}
                </div>
              </div>
            ))}
            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-white px-6 py-4 rounded-[2rem] border border-indigo-100 animate-pulse flex items-center gap-3">
                   <div className="flex gap-1">
                      <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                      <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                      <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce"></div>
                   </div>
                   <span className="text-[10px] font-black uppercase tracking-widest text-indigo-500">
                     {deepThinking ? 'Neural Processing...' : 'Thinking...'}
                   </span>
                </div>
              </div>
            )}
            <div ref={scrollRef} />
          </div>

          <div className="p-6 bg-white border-t border-slate-100 flex items-center gap-3">
             <input 
               type="text" 
               value={input}
               onChange={(e) => setInput(e.target.value)}
               onKeyDown={(e) => e.key === 'Enter' && handleSend()}
               placeholder={deepThinking ? "Ask for complex strategic analysis..." : "Analyze Dr. Patel's preferences..."}
               className={`flex-1 bg-slate-50 border py-4 px-6 rounded-[2rem] outline-none transition-all text-sm font-medium ${deepThinking ? 'border-indigo-200 focus:border-indigo-500' : 'border-slate-200 focus:border-emerald-500'}`}
             />
             <button onClick={handleSend} className={`${deepThinking ? 'bg-indigo-600' : 'bg-emerald-500'} p-4 rounded-2xl text-white shadow-lg active:scale-95 transition-all`}>
                <Send className="w-5 h-5" />
             </button>
          </div>
        </div>
      )}
    </>
  );
};

export default ChatBot;
