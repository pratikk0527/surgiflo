import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, X, Volume2, VolumeX } from 'lucide-react';
import { universalNLUService, speak, stopSpeaking, NLUResult } from '../services/universalNLUService';
import { Product, ViewState } from '../types';

interface Props {
    isOpen: boolean;
    onClose: () => void;
    onNavigate: (view: ViewState) => void;
    onInventoryUpdate: (item: string, quantity: number, action: 'ADD' | 'REMOVE') => void;
    onCartAction: (action: string, item?: string) => void;
    products: Product[];
    isMuted: boolean;
    onToggleMute: () => void;
}

const UniversalVoiceController: React.FC<Props> = ({
    isOpen,
    onClose,
    onNavigate,
    onInventoryUpdate,
    onCartAction,
    products,
    isMuted,
    onToggleMute
}) => {
    const [isListening, setIsListening] = useState(false);
    const [transcript, setTranscript] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);
    const [feedback, setFeedback] = useState('');
    const [intent, setIntent] = useState<string>('');
    const recognitionRef = useRef<any>(null);

    useEffect(() => {
        if (!isOpen) return;

        // Initialize Speech Recognition
        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

        if (!SpeechRecognition) {
            setFeedback('Speech recognition not supported in this browser');
            if (!isMuted) speak('Speech recognition not supported');
            return;
        }

        recognitionRef.current = new SpeechRecognition();
        recognitionRef.current.continuous = true;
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
            setFeedback(`Error: ${event.error}`);
            setIsListening(false);
        };

        recognitionRef.current.onend = () => {
            setIsListening(false);
        };

        // Auto-start listening
        startListening();

        return () => {
            if (recognitionRef.current) {
                recognitionRef.current.stop();
            }
            stopSpeaking();
        };
    }, [isOpen]);

    const startListening = () => {
        if (recognitionRef.current && !isListening) {
            setTranscript('');
            setFeedback('');
            setIntent('');
            try {
                recognitionRef.current.start();
                setIsListening(true);
                if (!isMuted) speak('Listening', 1.2);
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
        stopListening();

        try {
            const result: NLUResult = await universalNLUService(text);
            setIntent(result.intent);

            // Route to appropriate handler
            await routeIntent(result);

        } catch (e: any) {
            console.error('NLU processing error:', e);
            setFeedback('Could not understand command');
            if (!isMuted) speak('Could not understand command');
        } finally {
            setIsProcessing(false);
        }
    };

    const routeIntent = async (result: NLUResult) => {
        const { intent, action, target, item, quantity } = result;

        switch (intent) {
            case 'NAVIGATION':
                await handleNavigation(action, target);
                break;

            case 'INVENTORY_UPDATE':
                await handleInventoryUpdate(action, item, quantity);
                break;

            case 'CART':
                await handleCart(action, item);
                break;

            case 'SYSTEM':
                await handleSystem(action);
                break;

            default:
                setFeedback('Command not recognized');
                if (!isMuted) speak('Command not recognized. Try saying Go to Billing or Add 50 Scissors');
        }
    };

    const handleNavigation = async (action: string, target?: string) => {
        const viewMap: Record<string, ViewState> = {
            'GO_TO_BILLING': 'BILLING',
            'GO_TO_INVENTORY': 'INVENTORY',
            'GO_TO_DASHBOARD': 'DASHBOARD',
            'GO_TO_PRODUCTION': 'PRODUCTION',
            'GO_TO_DELIVERY': 'DELIVERY',
            'GO_TO_ADMIN': 'ADMIN',
            'GO_TO_QUOTATIONS': 'QUOTATIONS',
            'GO_TO_INVOICES': 'INVOICES',
            'GO_TO_RECALL': 'RECALL'
        };

        const view = viewMap[action] || (target as ViewState);

        if (view) {
            setFeedback(`Navigating to ${view}`);
            if (!isMuted) await speak(`Opening ${view.toLowerCase().replace('_', ' ')}`);

            setTimeout(() => {
                onNavigate(view);
                onClose();
            }, 1000);
        } else {
            setFeedback('Unknown navigation target');
            if (!isMuted) speak('Unknown navigation target');
        }
    };

    const handleInventoryUpdate = async (action: string, item?: string, quantity?: number) => {
        if (!item) {
            setFeedback('No item specified');
            if (!isMuted) speak('Please specify an item');
            return;
        }

        // Fuzzy match product
        const matchedProduct = products.find(p =>
            p.name.toLowerCase().includes(item.toLowerCase()) ||
            item.toLowerCase().includes(p.name.toLowerCase()) ||
            (p.sku && p.sku.toLowerCase().includes(item.toLowerCase()))
        );

        const qty = quantity || 1;

        if (action === 'ADD_STOCK' || action === 'CREATE_PRODUCT') {
            if (matchedProduct) {
                setFeedback(`Adding ${qty} units to ${matchedProduct.name}`);
                if (!isMuted) await speak(`Added ${qty} units to ${matchedProduct.name}`);
                onInventoryUpdate(matchedProduct.id, qty, 'ADD');
            } else {
                setFeedback(`Creating new product: ${item} with ${qty} units`);
                if (!isMuted) await speak(`Creating ${item} with ${qty} units`);
                onInventoryUpdate(item, qty, 'ADD');
            }

            setTimeout(() => onClose(), 1500);
        } else if (action === 'REMOVE_STOCK') {
            if (matchedProduct) {
                setFeedback(`Removing ${qty} units from ${matchedProduct.name}`);
                if (!isMuted) await speak(`Removed ${qty} units from ${matchedProduct.name}`);
                onInventoryUpdate(matchedProduct.id, qty, 'REMOVE');
                setTimeout(() => onClose(), 1500);
            } else {
                setFeedback(`Product ${item} not found`);
                if (!isMuted) speak(`Product ${item} not found in inventory`);
            }
        }
    };

    const handleCart = async (action: string, item?: string) => {
        const actionMessages: Record<string, string> = {
            'ADD_TO_CART': item ? `Adding ${item} to cart` : 'Adding item to cart',
            'REMOVE_FROM_CART': item ? `Removing ${item} from cart` : 'Removing item from cart',
            'CHECKOUT': 'Processing checkout',
            'CLEAR_CART': 'Clearing cart',
            'GENERATE_BILL': 'Generating bill'
        };

        const message = actionMessages[action] || 'Processing cart action';
        setFeedback(message);
        if (!isMuted) await speak(message);

        onCartAction(action, item);

        if (action === 'CHECKOUT' || action === 'GENERATE_BILL') {
            setTimeout(() => onClose(), 2000);
        } else {
            setTimeout(() => onClose(), 1500);
        }
    };

    const handleSystem = async (action: string) => {
        switch (action) {
            case 'STOP_LISTENING':
                setFeedback('Stopping voice control');
                if (!isMuted) await speak('Stopping voice control');
                setTimeout(() => onClose(), 1000);
                break;

            case 'CLOSE_MODAL':
                setFeedback('Closing');
                if (!isMuted) await speak('Closing');
                setTimeout(() => onClose(), 500);
                break;

            case 'MUTE_AUDIO':
                onToggleMute();
                setFeedback(isMuted ? 'Audio enabled' : 'Audio muted');
                break;

            case 'CANCEL':
                setFeedback('Cancelled');
                setTimeout(() => onClose(), 500);
                break;

            default:
                setFeedback('System command executed');
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-black/70 backdrop-blur-2xl animate-in fade-in duration-300">
            {/* Ripple Animation Background */}
            <div className="absolute inset-0 flex items-center justify-center overflow-hidden">
                {isListening && (
                    <>
                        <div className="absolute w-64 h-64 bg-emerald-500/20 rounded-full animate-ping" style={{ animationDuration: '2s' }} />
                        <div className="absolute w-96 h-96 bg-emerald-500/10 rounded-full animate-ping" style={{ animationDuration: '3s' }} />
                        <div className="absolute w-[32rem] h-[32rem] bg-emerald-500/5 rounded-full animate-ping" style={{ animationDuration: '4s' }} />
                    </>
                )}
            </div>

            {/* Neural Overlay Card */}
            <div className="relative bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-900 w-full max-w-2xl rounded-[3rem] shadow-2xl overflow-hidden flex flex-col border border-emerald-500/30">

                {/* Header */}
                <header className="p-6 md:p-8 bg-black/40 backdrop-blur-sm text-white flex items-center justify-between border-b border-white/10">
                    <div className="flex items-center gap-3">
                        <div className="bg-gradient-to-br from-emerald-400 to-teal-500 p-3 rounded-2xl shadow-lg shadow-emerald-500/30 animate-pulse">
                            <Volume2 className="w-6 h-6 text-white" />
                        </div>
                        <div>
                            <h3 className="text-xl md:text-2xl font-black tracking-tight">Universal Voice Control</h3>
                            <p className="text-[10px] font-bold uppercase tracking-widest text-emerald-400">
                                {intent || 'Hands-Free Navigation'}
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={onToggleMute}
                            className="p-3 bg-white/5 rounded-xl hover:bg-white/10 transition-all"
                            title={isMuted ? 'Unmute' : 'Mute'}
                        >
                            {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
                        </button>
                        <button
                            onClick={onClose}
                            className="p-3 bg-white/5 rounded-xl hover:bg-white/10 transition-all active:scale-90"
                        >
                            <X className="w-6 h-6" />
                        </button>
                    </div>
                </header>

                {/* Content */}
                <div className="flex-1 p-8 md:p-12 flex flex-col items-center justify-center text-center space-y-8">

                    {/* Transcript/Feedback Display */}
                    <div className="h-24 md:h-28 flex items-center justify-center w-full">
                        {feedback ? (
                            <div className="space-y-2 animate-in slide-in-from-bottom-4">
                                <div className="text-emerald-400 text-sm font-bold uppercase tracking-widest">✓ {intent}</div>
                                <p className="text-xl md:text-2xl font-black text-white tracking-tight">{feedback}</p>
                            </div>
                        ) : transcript ? (
                            <p className="text-2xl md:text-3xl font-black italic text-white tracking-tight leading-tight animate-in slide-in-from-bottom-2">
                                "{transcript}"
                            </p>
                        ) : (
                            <div className="space-y-3 opacity-60">
                                <p className="text-[10px] font-black uppercase tracking-widest text-emerald-400">Try Saying</p>
                                <p className="text-lg md:text-xl font-medium text-white/80">"Go to Billing"</p>
                                <p className="text-sm text-white/60">or "Add 50 Scissors"</p>
                            </div>
                        )}
                    </div>

                    {/* Waveform Visualization */}
                    <div className="flex items-end justify-center gap-2 h-32 w-full max-w-md">
                        {[...Array(7)].map((_, i) => (
                            <div
                                key={i}
                                className={`w-8 md:w-12 rounded-full transition-all duration-300 ${isListening
                                        ? 'bg-gradient-to-t from-emerald-500 via-teal-400 to-emerald-300 shadow-lg shadow-emerald-500/50'
                                        : 'bg-slate-700/30'
                                    }`}
                                style={{
                                    height: isListening
                                        ? `${30 + Math.sin((Date.now() / 150) + i * 0.8) * 50}%`
                                        : '15%',
                                    animation: isListening ? `wave 0.${6 + i}s ease-in-out infinite` : 'none'
                                }}
                            />
                        ))}
                    </div>

                    {/* Microphone Control */}
                    <div className="w-full space-y-4">
                        <button
                            onClick={isListening ? stopListening : startListening}
                            disabled={isProcessing}
                            className={`w-32 h-32 md:w-40 md:h-40 rounded-full flex items-center justify-center transition-all shadow-2xl active:scale-90 mx-auto ${isListening
                                    ? 'bg-gradient-to-br from-rose-500 to-pink-600 text-white ring-8 ring-rose-500/30 animate-pulse'
                                    : 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white ring-8 ring-emerald-500/30'
                                } ${isProcessing ? 'opacity-50 cursor-not-allowed' : ''}`}
                        >
                            {isListening ? (
                                <MicOff className="w-16 h-16 md:w-20 md:h-20" />
                            ) : (
                                <Mic className="w-16 h-16 md:w-20 md:h-20" />
                            )}
                        </button>

                        <p className="text-xs md:text-sm font-bold uppercase tracking-widest text-white/60">
                            {isProcessing ? 'Processing...' : isListening ? 'Listening...' : 'Tap to Speak'}
                        </p>
                    </div>
                </div>

                {/* Footer Hints */}
                <div className="p-4 bg-black/30 border-t border-white/5">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-center">
                        <div className="text-[9px] md:text-[10px] text-white/40 font-medium">
                            <span className="text-emerald-400">NAV:</span> "Go to..."
                        </div>
                        <div className="text-[9px] md:text-[10px] text-white/40 font-medium">
                            <span className="text-blue-400">STOCK:</span> "Add 50..."
                        </div>
                        <div className="text-[9px] md:text-[10px] text-white/40 font-medium">
                            <span className="text-purple-400">CART:</span> "Checkout"
                        </div>
                        <div className="text-[9px] md:text-[10px] text-white/40 font-medium">
                            <span className="text-rose-400">SYS:</span> "Stop"
                        </div>
                    </div>
                </div>
            </div>

            <style>{`
        @keyframes wave {
          0%, 100% { transform: scaleY(1); }
          50% { transform: scaleY(1.8); }
        }
      `}</style>
        </div>
    );
};

export default UniversalVoiceController;
