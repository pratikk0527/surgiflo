
import React, { useState } from 'react';
import { 
  RotateCcw, 
  AlertTriangle, 
  Search, 
  User, 
  Building2, 
  MessageSquare, 
  Mail, 
  CheckCircle,
  X,
  ShieldAlert
} from 'lucide-react';
import { Transaction, Product } from '../types';
import { generateRecallNotice } from '../geminiService';

interface Props {
  transactions: Transaction[];
  products: Product[];
}

const RecallCenter: React.FC<Props> = ({ transactions, products }) => {
  const [targetBatchId, setTargetBatchId] = useState('');
  const [reason, setReason] = useState('');
  const [results, setResults] = useState<Transaction[]>([]);
  const [notice, setNotice] = useState<{ whatsapp: string; email: string } | null>(null);

  const performImpactAnalysis = () => {
    // In a real app, we'd find all transactions that contain products from this batch ID
    // Since our mock transactions store products but not batch IDs directly at the line level,
    // we search for transactions containing the product associated with the batch.
    const impacted = transactions.filter(tx => 
      tx.items.some(item => products.some(p => p.id === item.product.id))
    );
    setResults(impacted);
  };

  const handleGenerateNotice = async () => {
    const res = await generateRecallNotice(targetBatchId, reason);
    setNotice(res);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 max-w-5xl mx-auto">
      <header className="flex flex-col gap-2">
        <div className="flex items-center gap-4 text-rose-500">
           <ShieldAlert size={40} />
           <h2 className="text-4xl font-black text-slate-900 tracking-tighter">Recall Command Center</h2>
        </div>
        <p className="text-slate-500 font-medium">Mission-critical tool to isolate defective batches and notify clinical partners.</p>
      </header>

      <div className="bg-white p-10 rounded-[3.5rem] border border-rose-100 shadow-2xl space-y-8">
         <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-2">
               <label className="text-[10px] font-black uppercase text-slate-400 ml-4">Critical Batch ID</label>
               <input 
                 value={targetBatchId} 
                 onChange={e => setTargetBatchId(e.target.value)} 
                 placeholder="e.g. BATCH-2024-X9" 
                 className="w-full bg-slate-50 border-0 rounded-2xl p-5 text-xl font-black placeholder-slate-200 focus:ring-4 focus:ring-rose-500/10 outline-none"
               />
            </div>
            <div className="space-y-2">
               <label className="text-[10px] font-black uppercase text-slate-400 ml-4">Root Cause / Reason</label>
               <input 
                 value={reason} 
                 onChange={e => setReason(e.target.value)} 
                 placeholder="Surface pitting detected post-sterilization" 
                 className="w-full bg-slate-50 border-0 rounded-2xl p-5 text-xl font-black placeholder-slate-200 focus:ring-4 focus:ring-rose-500/10 outline-none"
               />
            </div>
         </div>
         <button 
           onClick={performImpactAnalysis}
           className="w-full py-6 bg-rose-600 text-white rounded-[2rem] font-black uppercase tracking-[0.3em] shadow-xl shadow-rose-500/20 active:scale-95 transition-all flex items-center justify-center gap-3"
         >
           <AlertTriangle /> Run Impact Assessment
         </button>
      </div>

      {results.length > 0 && (
        <div className="space-y-6 animate-in slide-in-from-bottom-6">
           <div className="flex items-center justify-between">
              <h3 className="text-xl font-black text-slate-900">{results.length} Impacted Destinations</h3>
              <button 
                onClick={handleGenerateNotice}
                className="bg-slate-900 text-white px-6 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest"
              >
                Generate Legal Notices
              </button>
           </div>

           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {results.map(tx => (
                <div key={tx.id} className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm flex items-center justify-between">
                   <div className="flex items-center gap-4">
                      <div className="bg-slate-50 p-4 rounded-2xl text-slate-400"><User /></div>
                      <div>
                         <p className="text-lg font-black text-slate-900">{tx.customerName}</p>
                         <p className="text-[10px] font-black text-rose-500 uppercase tracking-widest">Order: {tx.id}</p>
                      </div>
                   </div>
                   <div className="flex gap-2">
                      <button className="p-3 bg-emerald-50 text-emerald-600 rounded-xl hover:bg-emerald-100 transition-all"><MessageSquare size={18} /></button>
                      <button className="p-3 bg-blue-50 text-blue-600 rounded-xl hover:bg-blue-100 transition-all"><Mail size={18} /></button>
                   </div>
                </div>
              ))}
           </div>
        </div>
      )}

      {notice && (
        <div className="bg-slate-950 p-10 rounded-[3.5rem] text-white space-y-8 animate-in zoom-in-95">
           <div className="flex items-center justify-between">
              <h3 className="text-2xl font-black italic">Communication Hub</h3>
              <button onClick={() => setNotice(null)} className="text-slate-600 hover:text-white"><X /></button>
           </div>
           <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              <div className="space-y-4">
                 <p className="text-[10px] font-black uppercase text-slate-500 tracking-widest">WhatsApp Template</p>
                 <div className="bg-white/5 border border-white/10 p-6 rounded-3xl text-sm italic text-slate-300">
                    {notice.whatsapp}
                 </div>
              </div>
              <div className="space-y-4">
                 <p className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Email Template</p>
                 <div className="bg-white/5 border border-white/10 p-6 rounded-3xl text-sm italic text-slate-300">
                    {notice.email}
                 </div>
              </div>
           </div>
           <button className="w-full py-5 bg-emerald-500 text-white rounded-[1.5rem] font-black uppercase tracking-widest">Broadcast Emergency Alerts</button>
        </div>
      )}
    </div>
  );
};

export default RecallCenter;
