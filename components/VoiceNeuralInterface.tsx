import React, { useState, useEffect, useRef } from 'react';
import { Mic, X, RefreshCcw, Sparkles, AlertCircle } from 'lucide-react';
import { parseVoiceCommand } from '../geminiService';
import { Product } from '../types';

interface Props {
    onClose: () => void;
    onExecute: (action: string, item: string, qty: number, price?: number) => void;
    onLocate: (productId: string) => void;
    products: Product[];
}

const VoiceNeuralInterface: React.FC<Props> = ({ onClose, onExecute, onLocate, products }) => {
    const [isListening, setIsListening] = useState(false);
    const [transcript, setTranscript] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);
    const [result, setResult] = useState<{ text: string; action: string } | null>(null);
    const [error, setError] = useState('');
    const recognitionRef = useRef<any>(null);

    useEffect(() => {
        // Initialize Speech Recognition
        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

        if (!SpeechRecognition) {
            setError('Speech recognition not supported in this browser');
            return;
        }

        recognitionRef.current = new SpeechRecognition();
        recognitionRef.current.continuous = false;
        recognitionRef.current.interimResults = true;
        recognitionRef.current.lang = 'en-US';

        recognitionRef.current.onresult = (event: any) => {
            const current = event.results[event.results.length - 1];
            const transcriptText = current[0].transcript;
            setTranscript(transcriptText);

            // Auto-process when final result
            if (current.isFinal) {
                handleProcess(transcriptText);
            }
        };

        recognitionRef.current.onerror = (event: any) => {
            console.error('Speech recognition error:', event.error);
            setError(`Recognition error: ${event.error}`);
            setIsListening(false);
        };

        recognitionRef.current.onend = () => {
            setIsListening(false);
        };

        // Auto-start listening on mount
        startListening();

        return () => {
            if (recognitionRef.current) {
                recognitionRef.current.stop();
            }
        };
    }, []);

    const startListening = () => {
        if (recognitionRef.current && !isListening) {
            setTranscript('');
            setResult(null);
            setError('');
            try {
                recognitionRef.current.start();
                setIsListening(true);
            } catch (e) {
                console.error('Failed to start recognition:', e);
            }
        }
    };

    const stopListening = () => {
        if (recognitionRef.current && isListening) {
            recognitionRef.current.stop();
            setIsListening(false);
        }
    };

    const handleProcess = async (text: string) => {
        if (!text.trim()) return;

        setIsProcessing(true);
        setError('');

        try {
            // Try Gemini API first
            const parsed = await parseVoiceCommand(text);

            // Find matching product (fuzzy match)
            const matchedProduct = products.find(p =>
                p.name.toLowerCase().includes(parsed.item.toLowerCase()) ||
                parsed.item.toLowerCase().includes(p.name.toLowerCase())
            );

            if (!matchedProduct && parsed.action !== 'UNKNOWN') {
                setError(`Product "${parsed.item}" not found in inventory`);
                setIsProcessing(false);
                return;
            }

            // Execute action
            if (parsed.action === 'LOCATE' && matchedProduct) {
                setResult({
                    text: `Located: ${matchedProduct.name}`,
                    action: 'LOCATE'
                });
                setTimeout(() => {
                    onLocate(matchedProduct.id);
                    onClose();
                }, 1500);
            } else if (parsed.action === 'ADD' && matchedProduct) {
                const qty = parsed.quantity || 1;
                setResult({
                    text: `Added ${qty} units to ${matchedProduct.name}`,
                    action: 'ADD'
                });
                setTimeout(() => {
                    onExecute('ADD', matchedProduct.id, qty);
                    onClose();
                }, 1500);
            } else if (parsed.action === 'REMOVE' && matchedProduct) {
                const qty = parsed.quantity || 1;
                setResult({
                    text: `Removed ${qty} units from ${matchedProduct.name}`,
                    action: 'REMOVE'
                });
                setTimeout(() => {
                    onExecute('REMOVE', matchedProduct.id, qty);
                    onClose();
                }, 1500);
            } else if (parsed.action === 'UPDATE_PRICE' && matchedProduct && parsed.price) {
                setResult({
                    text: `Updated price of ${matchedProduct.name} to ₹${parsed.price}`,
                    action: 'UPDATE_PRICE'
                });
                setTimeout(() => {
                    onExecute('UPDATE_PRICE', matchedProduct.id, 0, parsed.price);
                    onClose();
                }, 1500);
            } else {
                setError('Could not understand command. Try: "Add 50 forceps" or "Locate scalpel"');
            }
        } catch (e: any) {
            console.error('Gemini API error, using fallback parser:', e);
            // Fallback regex parser
            const fallbackResult = fallbackParser(text);
            if (fallbackResult) {
                const matchedProduct = products.find(p =>
                    p.name.toLowerCase().includes(fallbackResult.item.toLowerCase())
                );

                if (matchedProduct) {
                    setResult({
                        text: `${fallbackResult.action} ${fallbackResult.qty} units - ${matchedProduct.name}`,
                        action: fallbackResult.action
                    });
                    setTimeout(() => {
                        onExecute(fallbackResult.action, matchedProduct.id, fallbackResult.qty);
                        onClose();
                    }, 1500);
                } else {
                    setError(`Product "${fallbackResult.item}" not found`);
                }
            } else {
                setError('Could not parse command. Try: "Add 50 forceps"');
            }
        } finally {
            setIsProcessing(false);
        }
    };

    // Fallback parser using regex
    const fallbackParser = (text: string): { action: string; item: string; qty: number } | null => {
        const addMatch = text.match(/(?:add|produce|manufactured?)\s+(\d+)\s+(.+)/i);
        const removeMatch = text.match(/(?:remove|sell|sold|bill)\s+(\d+)\s+(.+)/i);
        const locateMatch = text.match(/(?:find|locate|where\s+is)\s+(.+)/i);

        if (addMatch) {
            return { action: 'ADD', item: addMatch[2].trim(), qty: parseInt(addMatch[1]) };
        } else if (removeMatch) {
            return { action: 'REMOVE', item: removeMatch[2].trim(), qty: parseInt(removeMatch[1]) };
        } else if (locateMatch) {
            return { action: 'LOCATE', item: locateMatch[1].trim(), qty: 0 };
        }
        return null;
    };

    return (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-xl animate-in fade-in duration-300">
            <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-900 w-full max-w-2xl rounded-[3rem] shadow-2xl overflow-hidden flex flex-col border border-emerald-500/20">

                {/* Header */}
                <header className="p-6 md:p-8 bg-black/30 backdrop-blur-sm text-white flex items-center justify-between border-b border-white/10">
                    <div className="flex items-center gap-3">
                        <div className="bg-gradient-to-br from-emerald-400 to-teal-500 p-3 rounded-2xl shadow-lg shadow-emerald-500/30 animate-pulse">
                            <Sparkles className="w-6 h-6 text-white" />
                        </div>
                        <div>
                            <h3 className="text-xl md:text-2xl font-black tracking-tight">Neural Voice Interface</h3>
                            <p className="text-[10px] font-bold uppercase tracking-widest text-emerald-400">Gemini-Powered NLU Engine</p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-3 bg-white/5 rounded-2xl hover:bg-white/10 transition-all active:scale-90"
                    >
                        <X className="w-6 h-6" />
                    </button>
                </header>

                {/* Content */}
                <div className="flex-1 p-8 md:p-12 flex flex-col items-center justify-center text-center space-y-8">

                    {/* Transcript Display */}
                    <div className="h-20 md:h-24 flex items-center justify-center w-full">
                        {result ? (
                            <div className="space-y-2 animate-in slide-in-from-bottom-4">
                                <div className="text-emerald-400 text-sm font-bold uppercase tracking-widest">✓ Executed</div>
                                <p className="text-xl md:text-2xl font-black text-white tracking-tight">{result.text}</p>
                            </div>
                        ) : transcript ? (
                            <p className="text-2xl md:text-3xl font-black italic text-white tracking-tight leading-tight animate-in slide-in-from-bottom-2">
                                "{transcript}"
                            </p>
                        ) : error ? (
                            <div className="space-y-2">
                                <AlertCircle className="w-8 h-8 text-rose-400 mx-auto" />
                                <p className="text-sm text-rose-300">{error}</p>
                            </div>
                        ) : (
                            <div className="space-y-3 opacity-60">
                                <p className="text-[10px] font-black uppercase tracking-widest text-emerald-400">Try Saying</p>
                                <p className="text-lg md:text-xl font-medium text-white/80">"Add 50 Forceps"</p>
                                <p className="text-sm text-white/60">or "Locate Scalpel"</p>
                            </div>
                        )}
                    </div>

                    {/* Waveform Animation */}
                    <div className="flex items-end justify-center gap-1.5 h-24 w-full max-w-md">
                        {[...Array(5)].map((_, i) => (
                            <div
                                key={i}
                                className={`w-8 md:w-12 rounded-full transition-all duration-300 ${isListening
                                        ? 'bg-gradient-to-t from-emerald-500 to-teal-400 shadow-lg shadow-emerald-500/50'
                                        : 'bg-slate-700/30'
                                    }`}
                                style={{
                                    height: isListening
                                        ? `${30 + Math.sin((Date.now() / 200) + i) * 40}%`
                                        : '20%',
                                    animation: isListening ? `pulse 0.${5 + i}s ease-in-out infinite` : 'none'
                                }}
                            />
                        ))}
                    </div>

                    {/* Controls */}
                    <div className="w-full space-y-4">
                        <button
                            onClick={isListening ? stopListening : startListening}
                            disabled={isProcessing || !!result}
                            className={`w-28 h-28 md:w-32 md:h-32 rounded-full flex items-center justify-center transition-all shadow-2xl active:scale-90 mx-auto ${isListening
                                    ? 'bg-gradient-to-br from-rose-500 to-pink-600 text-white ring-8 ring-rose-500/20 animate-pulse'
                                    : 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white ring-8 ring-emerald-500/20'
                                } ${(isProcessing || result) ? 'opacity-50 cursor-not-allowed' : ''}`}
                        >
                            {isProcessing ? (
                                <RefreshCcw className="w-12 h-12 animate-spin" />
                            ) : isListening ? (
                                <Mic className="w-12 h-12" />
                            ) : (
                                <Mic className="w-12 h-12" />
                            )}
                        </button>

                        <p className="text-xs font-bold uppercase tracking-widest text-white/60">
                            {isProcessing ? 'Processing...' : isListening ? 'Listening...' : 'Tap to Speak'}
                        </p>
                    </div>
                </div>

                {/* Footer Hint */}
                <div className="p-4 bg-black/20 border-t border-white/5 text-center">
                    <p className="text-[10px] text-white/40 font-medium">
                        Supports: ADD • REMOVE • LOCATE • UPDATE PRICE
                    </p>
                </div>
            </div>

            <style>{`
        @keyframes pulse {
          0%, 100% { transform: scaleY(1); }
          50% { transform: scaleY(1.5); }
        }
      `}</style>
        </div>
    );
};

export default VoiceNeuralInterface;
