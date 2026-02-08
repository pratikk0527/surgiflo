
import React, { useState, useEffect, useRef } from 'react';
import { Mic, X, Sparkles, Send, BrainCircuit, MicOff, Volume2, RefreshCcw } from 'lucide-react';
import { parseVoiceCommand } from '../geminiService';

interface Props {
  onClose: () => void;
  onCommand: (item: string, qty: number, price?: number, margin?: number) => void;
  onDispatch: (item: string, qty: number, target: string) => void;
  onLocate: (item: string) => void;
}

const VoiceAssistant: React.FC<Props> = ({ onClose, onCommand, onDispatch, onLocate }) => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = 'en-US';

      recognitionRef.current.onresult = (event: any) => {
        const current = event.results[event.results.length - 1][0].transcript;
        setTranscript(current);
      };

      recognitionRef.current.onend = () => setIsListening(false);
    }
    
    // Auto-start listening on mount
    toggleListening();

    return () => {
      if (recognitionRef.current) recognitionRef.current.stop();
    };
  }, []);

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      setTranscript('');
      recognitionRef.current.start();
      setIsListening(true);
    }
  };

  const handleProcess = async () => {
    if (!transcript) return;
    setIsProcessing(true);
    try {
      const res = await parseVoiceCommand(transcript);
      if (res.action === 'DISPATCH' && res.target) {
        onDispatch(res.item, res.quantity || 1, res.target);
      } else if (res.action === 'LOCATE') {
        onLocate(res.item);
      } else {
        onCommand(res.item, res.action === 'REMOVE' ? -(res.quantity || 1) : (res.quantity || 1), res.price, res.margin);
      }
      onClose();
    } catch (e) {
      console.error(e);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xl animate-in fade-in duration-300">
      <div className="bg-white w-full max-w-xl rounded-[3rem] shadow-2xl overflow-hidden flex flex-col border border-white/20">
        <header className="p-8 bg-slate-950 text-white flex items-center justify-between border-b border-white/5">
          <div className="flex items-center gap-3">
             <div className="bg-emerald-500 p-2.5 rounded-xl shadow-lg shadow-emerald-500/20"><BrainCircuit className="w-6 h-6" /></div>
             <div>
                <h3 className="text-xl font-black tracking-tighter italic">Voice SME Interface</h3>
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Gemini-3-Flash Realtime Parser</p>
             </div>
          </div>
          <button onClick={onClose} className="p-3 bg-white/5 rounded-2xl hover:bg-white/10 transition-colors"><X className="w-6 h-6" /></button>
        </header>

        <div className="flex-1 p-10 flex flex-col items-center justify-center text-center space-y-12">
           <div className="h-24 flex items-center justify-center">
             {transcript ? (
               <p className="text-2xl font-black italic text-slate-900 tracking-tight leading-tight animate-in slide-in-from-bottom-2">"{transcript}"</p>
             ) : (
               <div className="space-y-2 opacity-40">
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Try saying</p>
                  <p className="text-xl font-medium text-slate-600">"Where is the Adson Forceps located?"</p>
               </div>
             )}
           </div>

           {/* SME Waveform Animation */}
           <div className="flex items-center justify-center gap-2 h-16 w-full">
              {[...Array(20)].map((_, i) => (
                <div 
                  key={i} 
                  className={`w-1.5 bg-emerald-500 rounded-full transition-all duration-300 ${isListening ? 'animate-pulse' : 'opacity-20'}`}
                  style={{ 
                    height: isListening ? `${20 + Math.random() * 80}%` : '15%',
                    animationDelay: `${i * 0.1}s`
                  }}
                />
              ))}
           </div>

           <div className="w-full space-y-4">
              <button 
                onClick={toggleListening}
                className={`w-24 h-24 rounded-full flex items-center justify-center transition-all shadow-2xl active:scale-90 mx-auto ${
                  isListening ? 'bg-rose-500 text-white ring-8 ring-rose-500/10' : 'bg-emerald-500 text-white ring-8 ring-emerald-500/10'
                }`}
              >
                {isListening ? <MicOff className="w-10 h-10" /> : <Mic className="w-10 h-10" />}
              </button>
              
              <button 
                disabled={!transcript || isProcessing}
                onClick={handleProcess}
                className={`w-full py-5 rounded-3xl font-black text-sm uppercase tracking-widest flex items-center justify-center gap-3 transition-all ${
                  !transcript || isProcessing 
                  ? 'bg-slate-100 text-slate-400' 
                  : 'bg-slate-950 text-white shadow-xl hover:bg-slate-900'
                }`}
              >
                {isProcessing ? <RefreshCcw className="w-5 h-5 animate-spin" /> : <><Sparkles className="w-5 h-5" /> Execute Command</>}
              </button>
           </div>
        </div>
      </div>
    </div>
  );
};

export default VoiceAssistant;
