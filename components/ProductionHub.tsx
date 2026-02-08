
import React, { useState } from 'react';
import { 
  Activity, 
  Layers, 
  ClipboardCheck, 
  FlaskConical, 
  ShieldCheck, 
  Package, 
  Clock, 
  ArrowRight,
  ChevronRight,
  ChevronDown,
  FileText,
  Search,
  Zap,
  TrendingUp,
  AlertTriangle,
  BrainCircuit,
  X,
  Sparkles
} from 'lucide-react';
import { StockBatch, ManufacturingStage, Product, Transaction } from '../types';
import { getDHRSummary, analyzeWIPBottlenecks, getStrategicFactoryReport } from '../geminiService';

interface Props {
  products: Product[];
  wipBatches: StockBatch[];
  transactions: Transaction[];
  onUpdateBatch: (batch: StockBatch) => void;
}

const STAGES: ManufacturingStage[] = ['FORGING', 'MACHINING', 'POLISHING', 'CLEANING', 'QC', 'STERILIZATION', 'PACKED'];

const ProductionHub: React.FC<Props> = ({ products, wipBatches, transactions, onUpdateBatch }) => {
  const [selectedBatch, setSelectedBatch] = useState<StockBatch | null>(null);
  const [dhrLoading, setDhrLoading] = useState(false);
  const [dhrText, setDhrText] = useState<string | null>(null);
  const [insights, setInsights] = useState<string | null>(null);
  const [strategicReport, setStrategicReport] = useState<string | null>(null);
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);

  const batchesByStage = STAGES.reduce((acc, stage) => {
    acc[stage] = wipBatches.filter(b => b.stage === stage);
    return acc;
  }, {} as Record<ManufacturingStage, StockBatch[]>);

  const fetchDHR = async (batch: StockBatch) => {
    setDhrLoading(true);
    setDhrText(null);
    const summary = await getDHRSummary(batch);
    setDhrText(summary);
    setDhrLoading(false);
  };

  const runAnalysis = async () => {
    const res = await analyzeWIPBottlenecks(wipBatches);
    setInsights(res);
  };

  const generateDeepReport = async () => {
    setIsGeneratingReport(true);
    try {
      const res = await getStrategicFactoryReport({ products, wip: wipBatches, txs: transactions });
      setStrategicReport(res);
    } finally {
      setIsGeneratingReport(false);
    }
  };

  return (
    <div className="space-y-8 pb-32">
      <header className="flex flex-col md:flex-row justify-between items-center gap-6">
        <div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tighter">Production Core</h2>
          <p className="text-slate-500 font-medium">Tracking {wipBatches.length} batches from raw steel to sterile vault.</p>
        </div>
        <div className="flex gap-4">
          <button 
            onClick={generateDeepReport}
            className="bg-indigo-600 hover:bg-indigo-500 text-white px-8 py-4 rounded-3xl font-black text-xs uppercase tracking-widest shadow-xl flex items-center gap-3 transition-all active:scale-95"
          >
            <BrainCircuit className="w-5 h-5" />
            Neural Strategy
          </button>
          <button 
            onClick={runAnalysis}
            className="bg-emerald-500 hover:bg-emerald-400 text-white px-8 py-4 rounded-3xl font-black text-xs uppercase tracking-widest shadow-xl flex items-center gap-3 transition-all"
          >
            <Zap className="w-5 h-5" />
            Fast Analysis
          </button>
        </div>
      </header>

      {insights && (
        <div className="bg-slate-950 p-8 rounded-[3rem] text-white animate-in slide-in-from-top-4">
          <div className="flex items-center gap-3 mb-4">
             <TrendingUp className="text-emerald-400 w-6 h-6" />
             <h3 className="text-xl font-black tracking-tight">AI Floor Insights</h3>
          </div>
          <p className="text-slate-400 leading-relaxed text-sm whitespace-pre-wrap">{insights}</p>
          <button onClick={() => setInsights(null)} className="mt-6 text-[10px] font-black uppercase text-slate-600 hover:text-white">Dismiss Analysis</button>
        </div>
      )}

      {/* WIP Kanban Board */}
      <div className="flex gap-6 overflow-x-auto pb-8 no-scrollbar">
        {STAGES.map(stage => (
          <div key={stage} className="min-w-[320px] bg-slate-50 p-6 rounded-[2.5rem] border border-slate-100 flex flex-col gap-6">
             <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                   <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                   <h3 className="font-black text-slate-900 text-xs uppercase tracking-widest">{stage}</h3>
                </div>
                <span className="bg-white px-3 py-1 rounded-full text-[10px] font-black text-slate-400 shadow-sm">{batchesByStage[stage]?.length || 0}</span>
             </div>

             <div className="space-y-4">
                {batchesByStage[stage]?.map(batch => (
                  <div 
                    key={batch.id} 
                    onClick={() => setSelectedBatch(batch)}
                    className="bg-white p-5 rounded-[2rem] shadow-sm border border-slate-200 hover:border-emerald-300 transition-all cursor-pointer group"
                  >
                     <div className="flex justify-between items-start mb-3">
                        <div>
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{batch.id}</p>
                          <h4 className="font-bold text-slate-900">{products.find(p => p.id === batch.productId)?.name || 'Unknown SKU'}</h4>
                        </div>
                        <button className="opacity-0 group-hover:opacity-100 p-2 text-emerald-500"><ChevronRight size={18} /></button>
                     </div>
                     <div className="flex justify-between items-center mt-4 pt-4 border-t border-slate-50">
                        <span className="text-[10px] font-black text-slate-400 uppercase">Qty: {batch.quantity}</span>
                        <select 
                          value={stage}
                          onChange={(e) => onUpdateBatch({ ...batch, stage: e.target.value as ManufacturingStage })}
                          className="bg-slate-50 border-0 rounded-lg text-[10px] font-black uppercase tracking-widest py-1 px-2 text-emerald-600 outline-none"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {STAGES.map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                     </div>
                  </div>
                ))}
                {batchesByStage[stage]?.length === 0 && (
                  <div className="py-12 text-center opacity-20 italic text-xs">Stage Clear</div>
                )}
             </div>
          </div>
        ))}
      </div>

      {/* Neural Strategy Report Modal */}
      {strategicReport && (
        <div className="fixed inset-0 z-[160] flex items-center justify-center p-4 bg-indigo-950/80 backdrop-blur-xl animate-in fade-in duration-500">
           <div className="bg-white w-full max-w-4xl h-[85vh] rounded-[4rem] overflow-hidden flex flex-col shadow-2xl animate-in zoom-in-95 duration-500">
              <header className="p-10 border-b bg-indigo-50 flex items-center justify-between">
                 <div className="flex items-center gap-6">
                    <div className="bg-indigo-600 p-5 rounded-3xl text-white shadow-xl"><BrainCircuit size={32} /></div>
                    <div>
                       <h3 className="text-3xl font-black text-indigo-900 tracking-tighter italic">Neural Operational Audit</h3>
                       <p className="text-[10px] font-black uppercase text-indigo-400 tracking-widest">Powered by Gemini 3 Pro (Deep Thinking Mode)</p>
                    </div>
                 </div>
                 <button onClick={() => setStrategicReport(null)} className="p-4 bg-white border border-indigo-100 rounded-full hover:bg-indigo-100 transition-colors"><X size={24} className="text-indigo-900" /></button>
              </header>
              <div className="flex-1 overflow-y-auto p-12 space-y-8 custom-scrollbar bg-white">
                 <div className="prose prose-indigo max-w-none">
                    <div className="flex items-center gap-3 text-indigo-600 mb-6">
                       <Sparkles className="w-5 h-5" />
                       <span className="text-xs font-black uppercase tracking-widest">Executive Strategy Summary</span>
                    </div>
                    <p className="text-slate-700 leading-relaxed text-lg italic bg-indigo-50/50 p-8 rounded-[2.5rem] border border-indigo-100">
                       {strategicReport}
                    </p>
                 </div>
              </div>
              <footer className="p-10 border-t bg-slate-50 flex justify-end">
                 <button onClick={() => setStrategicReport(null)} className="px-12 py-5 bg-indigo-950 text-white rounded-3xl font-black text-xs uppercase tracking-widest shadow-xl active:scale-95 transition-all">Dismiss Strategy</button>
              </footer>
           </div>
        </div>
      )}

      {/* Strategic Report Generating Overlay */}
      {isGeneratingReport && (
        <div className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-indigo-950/90 backdrop-blur-2xl text-white">
           <div className="relative mb-12">
              <div className="absolute inset-0 bg-indigo-500 rounded-full blur-[100px] opacity-50 animate-pulse" />
              <div className="relative w-32 h-32 border-4 border-indigo-400/20 border-t-indigo-400 rounded-full animate-spin" />
              <BrainCircuit className="absolute inset-0 m-auto w-12 h-12 text-indigo-400 animate-pulse" />
           </div>
           <h3 className="text-4xl font-black tracking-tighter mb-4 italic">Initializing Deep Reasoner...</h3>
           <p className="text-[11px] font-black uppercase tracking-[0.5em] text-indigo-400 animate-pulse">Analyzing Global Supply Chain • Predicting Floor Bottlenecks</p>
           
           <div className="mt-12 flex gap-1">
              {[...Array(20)].map((_, i) => (
                <div key={i} className="w-1 h-8 bg-indigo-500/20 rounded-full relative overflow-hidden">
                   <div className="absolute inset-0 bg-indigo-400 animate-neural-pulse" style={{ animationDelay: `${i * 0.1}s` }} />
                </div>
              ))}
           </div>

           <style>{`
             @keyframes neural-pulse {
               0%, 100% { transform: translateY(100%); }
               50% { transform: translateY(-100%); }
             }
             .animate-neural-pulse { animation: neural-pulse 2s infinite ease-in-out; }
           `}</style>
        </div>
      )}

      {/* Batch Detail & DHR View */}
      {selectedBatch && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-300">
           <div className="bg-white w-full max-w-5xl h-[90vh] rounded-[4rem] overflow-hidden flex flex-col shadow-2xl">
              <header className="p-10 border-b border-slate-100 flex items-center justify-between">
                 <div className="flex items-center gap-6">
                    <div className="bg-slate-950 p-5 rounded-3xl text-white"><FileText size={32} /></div>
                    <div>
                       <h3 className="text-3xl font-black text-slate-900 tracking-tighter">Device History Record</h3>
                       <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Compliance Protocol: ISO-13485 (Digital)</p>
                    </div>
                 </div>
                 <button onClick={() => setSelectedBatch(null)} className="p-4 bg-slate-50 rounded-full hover:bg-slate-100"><Zap size={24} /></button>
              </header>

              <div className="flex-1 overflow-y-auto p-12 space-y-12 custom-scrollbar">
                 <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    <div className="bg-slate-50 p-8 rounded-[2.5rem] border border-slate-100">
                       <p className="text-[10px] font-black text-slate-400 uppercase mb-2 tracking-widest">Batch Identity</p>
                       <p className="text-2xl font-black text-slate-900">{selectedBatch.id}</p>
                       <p className="text-xs font-bold text-emerald-600 mt-1 uppercase italic">Stage: {selectedBatch.stage}</p>
                    </div>
                    <div className="bg-slate-50 p-8 rounded-[2.5rem] border border-slate-100">
                       <p className="text-[10px] font-black text-slate-400 uppercase mb-2 tracking-widest">Material Trace</p>
                       <p className="text-xl font-black text-slate-900">{selectedBatch.rawMaterialSource || 'Proprietary Steel'}</p>
                    </div>
                    <div className="bg-slate-50 p-8 rounded-[2.5rem] border border-slate-100">
                       <p className="text-[10px] font-black text-slate-400 uppercase mb-2 tracking-widest">Inbound Qty</p>
                       <p className="text-2xl font-black text-slate-900">{selectedBatch.quantity} Units</p>
                    </div>
                 </div>

                 <div className="space-y-6">
                    <div className="flex items-center justify-between border-b pb-4">
                       <h4 className="text-xl font-black flex items-center gap-3">
                          <ShieldCheck className="text-emerald-500" />
                          Compliance Summary
                       </h4>
                       <button 
                         onClick={() => fetchDHR(selectedBatch)}
                         className="text-[10px] font-black uppercase bg-slate-900 text-white px-4 py-2 rounded-xl"
                       >
                         Regenerate Audit Log
                       </button>
                    </div>
                    
                    <div className="bg-slate-50 p-10 rounded-[3rem] border border-slate-100 min-h-[200px] relative">
                       {dhrLoading ? (
                         <div className="absolute inset-0 flex items-center justify-center bg-white/50 backdrop-blur-sm rounded-[3rem]">
                            <Activity className="animate-spin text-emerald-500" />
                         </div>
                       ) : dhrText ? (
                         <p className="text-sm leading-relaxed text-slate-700 whitespace-pre-wrap italic">"{dhrText}"</p>
                       ) : (
                         <div className="text-center py-10 opacity-30 italic text-xs">No audit summary generated yet.</div>
                       )}
                    </div>
                 </div>
              </div>

              <footer className="p-10 border-t bg-slate-50 flex justify-end gap-4">
                 <button onClick={() => setSelectedBatch(null)} className="px-10 py-5 bg-slate-950 text-white rounded-3xl font-black text-xs uppercase tracking-widest">Close Record</button>
              </footer>
           </div>
        </div>
      )}
    </div>
  );
};

export default ProductionHub;
