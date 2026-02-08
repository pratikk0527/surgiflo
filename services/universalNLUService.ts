/// <reference types="vite/client" />

import { GoogleGenAI, Type } from "@google/genai";

export type VoiceIntent = 'NAVIGATION' | 'INVENTORY_UPDATE' | 'CART' | 'SYSTEM' | 'UNKNOWN';

export interface NLUResult {
    intent: VoiceIntent;
    action: string;
    target?: string;
    item?: string;
    quantity?: number;
    confidence?: number;
    originalText: string;
}

// Lazy initialization to prevent app crash when API key is missing
const getAI = () => {
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
    if (!apiKey || apiKey === 'PLACEHOLDER_API_KEY') {
        throw new Error('Gemini API key not configured');
    }
    return new GoogleGenAI({ apiKey });
};

/**
 * Universal NLU Service - The Brain of Voice Control
 * Routes natural language to specific intents: NAVIGATION, INVENTORY_UPDATE, CART, SYSTEM
 */
export const universalNLUService = async (text: string): Promise<NLUResult> => {
    try {
        const ai = getAI();
        const response = await ai.models.generateContent({
            model: "gemini-3-flash-preview",
            contents: `You are the Universal Voice Router for SurgiFlow - a hands-free surgical inventory system.
      
Parse this voice command: "${text}"

INTENT CLASSIFICATION:
1. NAVIGATION - User wants to switch views/tabs
   Examples: "Go to Billing", "Open Factory", "Show Dashboard", "Navigate to Inventory"
   Actions: GO_TO_BILLING, GO_TO_INVENTORY, GO_TO_DASHBOARD, GO_TO_PRODUCTION, GO_TO_DELIVERY, GO_TO_ADMIN, OPEN_SIDEBAR, CLOSE_SIDEBAR
   
2. INVENTORY_UPDATE - User wants to modify stock
   Examples: "Add 50 Scissors", "Create 20 Clamps", "Stock 5 Forceps", "Remove 10 Scalpels"
   Actions: ADD_STOCK, REMOVE_STOCK, CREATE_PRODUCT, UPDATE_STOCK
   
3. CART - User wants to manage shopping cart/billing
   Examples: "Add scissors to cart", "Checkout", "Clear cart", "Send Bill", "Generate invoice"
   Actions: ADD_TO_CART, REMOVE_FROM_CART, CHECKOUT, CLEAR_CART, GENERATE_BILL
   
4. SYSTEM - User wants to control the app itself
   Examples: "Stop listening", "Close alerts", "Mute", "Cancel", "Go back"
   Actions: STOP_LISTENING, CLOSE_MODAL, MUTE_AUDIO, CANCEL, GO_BACK

Return JSON with intent, action, and extracted entities.`,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        intent: {
                            type: Type.STRING,
                            enum: ['NAVIGATION', 'INVENTORY_UPDATE', 'CART', 'SYSTEM', 'UNKNOWN']
                        },
                        action: { type: Type.STRING },
                        target: { type: Type.STRING },
                        item: { type: Type.STRING },
                        quantity: { type: Type.NUMBER },
                        confidence: { type: Type.NUMBER }
                    },
                    required: ['intent', 'action']
                }
            }
        });

        const result = JSON.parse(response.text || '{}');
        return { ...result, originalText: text };
    } catch (e) {
        console.error('Gemini API error, using fallback parser:', e);
        return fallbackNLUParser(text);
    }
};

/**
 * Fallback NLU Parser - Regex-based for offline/API-free operation
 */
const fallbackNLUParser = (text: string): NLUResult => {
    const lowerText = text.toLowerCase().trim();

    // NAVIGATION Intent
    const navPatterns = [
        { pattern: /(?:go to|open|show|navigate to)\s+(billing|invoice|bill)/i, action: 'GO_TO_BILLING', target: 'BILLING' },
        { pattern: /(?:go to|open|show|navigate to)\s+(inventory|stock|warehouse)/i, action: 'GO_TO_INVENTORY', target: 'INVENTORY' },
        { pattern: /(?:go to|open|show|navigate to)\s+(dashboard|home)/i, action: 'GO_TO_DASHBOARD', target: 'DASHBOARD' },
        { pattern: /(?:go to|open|show|navigate to)\s+(production|factory|manufacturing)/i, action: 'GO_TO_PRODUCTION', target: 'PRODUCTION' },
        { pattern: /(?:go to|open|show|navigate to)\s+(delivery|shipping)/i, action: 'GO_TO_DELIVERY', target: 'DELIVERY' },
        { pattern: /(?:go to|open|show|navigate to)\s+(admin|settings)/i, action: 'GO_TO_ADMIN', target: 'ADMIN' },
        { pattern: /(?:open|show)\s+(?:the\s+)?(?:sidebar|menu)/i, action: 'OPEN_SIDEBAR', target: 'SIDEBAR' },
    ];

    for (const { pattern, action, target } of navPatterns) {
        if (pattern.test(lowerText)) {
            return {
                intent: 'NAVIGATION',
                action,
                target,
                originalText: text,
                confidence: 0.9
            };
        }
    }

    // INVENTORY_UPDATE Intent
    const addMatch = lowerText.match(/(?:add|create|stock|produce|manufactured?)\s+(\d+)\s+(.+)/i);
    const removeMatch = lowerText.match(/(?:remove|sell|sold|bill|subtract)\s+(\d+)\s+(.+)/i);

    if (addMatch) {
        return {
            intent: 'INVENTORY_UPDATE',
            action: 'ADD_STOCK',
            quantity: parseInt(addMatch[1]),
            item: addMatch[2].trim(),
            originalText: text,
            confidence: 0.85
        };
    }

    if (removeMatch) {
        return {
            intent: 'INVENTORY_UPDATE',
            action: 'REMOVE_STOCK',
            quantity: parseInt(removeMatch[1]),
            item: removeMatch[2].trim(),
            originalText: text,
            confidence: 0.85
        };
    }

    // CART Intent
    const cartPatterns = [
        { pattern: /(?:add|put)\s+(.+?)\s+(?:to|in)\s+(?:the\s+)?cart/i, action: 'ADD_TO_CART' },
        { pattern: /(?:checkout|pay|complete|finish)/i, action: 'CHECKOUT' },
        { pattern: /(?:clear|empty|reset)\s+(?:the\s+)?cart/i, action: 'CLEAR_CART' },
        { pattern: /(?:generate|create|send|make)\s+(?:a\s+)?(?:bill|invoice)/i, action: 'GENERATE_BILL' },
        { pattern: /(?:remove|delete)\s+(.+?)\s+from\s+(?:the\s+)?cart/i, action: 'REMOVE_FROM_CART' },
    ];

    for (const { pattern, action } of cartPatterns) {
        const match = lowerText.match(pattern);
        if (match) {
            return {
                intent: 'CART',
                action,
                item: match[1] || undefined,
                originalText: text,
                confidence: 0.8
            };
        }
    }

    // SYSTEM Intent
    const systemPatterns = [
        { pattern: /(?:stop|pause|halt)\s+(?:listening|recording)/i, action: 'STOP_LISTENING' },
        { pattern: /(?:close|dismiss|hide)\s+(?:alert|modal|popup|notification)/i, action: 'CLOSE_MODAL' },
        { pattern: /(?:mute|silence|quiet)/i, action: 'MUTE_AUDIO' },
        { pattern: /(?:cancel|nevermind|forget it)/i, action: 'CANCEL' },
        { pattern: /(?:go\s+)?back/i, action: 'GO_BACK' },
    ];

    for (const { pattern, action } of systemPatterns) {
        if (pattern.test(lowerText)) {
            return {
                intent: 'SYSTEM',
                action,
                originalText: text,
                confidence: 0.9
            };
        }
    }

    // Unknown intent
    return {
        intent: 'UNKNOWN',
        action: 'UNKNOWN',
        originalText: text,
        confidence: 0.0
    };
};

/**
 * Text-to-Speech Service - Audio Feedback
 */
export const speak = (text: string, rate: number = 1.0): Promise<void> => {
    return new Promise((resolve, reject) => {
        if (!window.speechSynthesis) {
            console.warn('Speech synthesis not supported');
            resolve();
            return;
        }

        // Cancel any ongoing speech
        window.speechSynthesis.cancel();

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = rate;
        utterance.pitch = 1.0;
        utterance.volume = 1.0;
        utterance.lang = 'en-US';

        utterance.onend = () => resolve();
        utterance.onerror = (error) => {
            console.error('Speech synthesis error:', error);
            resolve(); // Resolve anyway to not block execution
        };

        window.speechSynthesis.speak(utterance);
    });
};

/**
 * Stop all speech synthesis
 */
export const stopSpeaking = () => {
    if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
    }
};
