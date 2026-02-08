
import React, { useState } from 'react';
import { 
  Zap, 
  CheckCircle2, 
  ArrowLeft, 
  Mic, 
  Package, 
  History,
  Activity,
  AlertCircle
} from 'lucide-react';
import { StockBatch, ManufacturingStage } from '../types';

interface Props {
  wipBatches: StockBatch[];
  onUpdate: (batch: StockBatch) => void;
  onExit: () => void;
}

const FactoryMode: React.FC<Props> = ({ wipBatches, onUpdate, onExit }) => {
  const [activeBatch, setActiveBatch] = useState<StockBatch | null>(null);

  const NEXT_STAGE: Record<ManufacturingStage, ManufacturingStage> = {
    'FORGING': 'MACHINING',
    'MACHINING': 'POLISHING',
    'POLISHING': 'CLEANING',
    'CLEANING': 'QC',
    'QC': 'STERILIZATION',
    'STERILIZATION': 'PACKED',
    'PACKED': 'PACKED'
  };

  return (
    <div className="fixed inset-0 z-[200] bg-slate-950 text-white flex flex-col p-4 md:p-10 font-sans">
       <header className="flex items-center justify-between mb-10 shrink-0">
          <div className="flex items-center gap-4">
             <div className="bg-emerald-500 p-4 rounded-3xl shadow-2xl shadow-emerald-500/20">
                <Activity className="w-10 h-10 text-white" />
             </div>
             <div>
                <h1 className="text-3xl font-black tracking-tighter italic">FLOOR MODE</h1>
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Authorized Personnel Only</p>
             </div>
          </div>
          <button 
            onClick={onExit}
            className="flex items-center gap-3 px-8 py-4 bg-white/5 border border-white/10 rounded-3xl font-black text-xs uppercase tracking-widest hover:bg-white/10"
          >
            <ArrowLeft className="w-5 h-5" /> Exit Hub
          </button>
       </header>

       <div className="flex-1 overflow-hidden flex flex-col md:flex-row gap-10">
          {/* Batch Selector */}
          <div className="flex-1 bg-white/5 border border-white/10 rounded-[3rem] p-8 flex flex-col">
             <h3 className="text-xl font-black uppercase tracking-widest text-slate-500 mb-8 px-4">Active Production Queue</h3>
             <div className="flex-1 overflow-y-auto space-y-4 custom-scrollbar pr-4">
                {wipBatches.map(b => (
                  <button 
                    key={b.id}
                    onClick={() => setActiveBatch(b)}
                    className={`w-full p-8 rounded-[2.5rem] border flex items-center justify-between transition-all active:scale-95 ${
                      activeBatch?.id === b.id 
                      ? 'bg-emerald-500 border-emerald-500 text-white shadow-2xl shadow-emerald-500/20' 
                      : 'bg-white/5 border-white/5 text-slate-400'
                    }`}
                  >
                     <div className="text-left">
                        <p className="text-sm font-black uppercase tracking-widest opacity-60">{b.id}</p>
                        <h4 className="text-2xl font-black tracking-tighter">BATCH {b.id.split('-')[1]}</h4>
                     </div>
                     <div className="text-right">
                        <p className="text-[10px] font-black uppercase tracking-widest opacity-60">Current Status</p>
                        <p className="text-lg font-black">{b.stage}</p>
                     </div>
                  </button>
                ))}
             </div>
          </div>

          {/* Action Console */}
          <div className="w-full md:w-[500px] flex flex-col gap-6">
             <div className="bg-emerald-500 text-white p-10 rounded-[3rem] flex-1 flex flex-col items-center justify-center text-center space-y-6 shadow-2xl shadow-emerald-500/10">
                <Mic className="w-20 h-20 opacity-20 animate-pulse" />
                <h2 className="text-3xl font-black tracking-tighter">SME VOICE LINK</h2>
                <p className="text-emerald-100 font-bold uppercase text-[10px] tracking-[0.3em]">Listening for production updates...</p>
                <div className="bg-white/10 p-6 rounded-2xl border border-white/20 italic text-sm">
                   "Completed polishing for Batch 102"
                </div>
             </div>

             <div className="bg-slate-900 border border-white/10 p-10 rounded-[3rem] flex flex-col gap-8">
                <h3 className="text-xl font-black uppercase tracking-widest text-slate-500 text-center">Manual Override</h3>
                <button 
                  disabled={!activeBatch}
                  onClick={() => {
                    if (activeBatch) {
                      onUpdate({ ...activeBatch, stage: NEXT_STAGE[activeBatch.stage] });
                      setActiveBatch(null);
                    }
                  }}
                  className={`w-full py-10 rounded-[2.5rem] font-black text-2xl uppercase tracking-[0.3em] flex items-center justify-center gap-4 transition-all active:scale-90 ${
                    !activeBatch 
                    ? 'bg-slate-800 text-slate-700 cursor-not-allowed' 
                    : 'bg-white text-slate-950 shadow-2xl'
                  }`}
                >
                   <CheckCircle2 size={40} /> COMPLETE STAGE
                </button>
                <button 
                  disabled={!activeBatch}
                  className="w-full py-6 bg-rose-500/10 text-rose-500 border border-rose-500/20 rounded-3xl font-black text-sm uppercase tracking-widest"
                >
                  <AlertCircle className="w-5 h-5 inline-block mr-2" /> Report Defect
                </button>
             </div>
          </div>
       </div>
    </div>
  );
};

export default FactoryMode;
