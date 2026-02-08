
import React from 'react';
import { 
  ArrowLeft, 
  Printer, 
  ShieldCheck, 
  Cpu, 
  BrainCircuit, 
  Network, 
  BookOpen, 
  Lock, 
  Server, 
  Code,
  Zap,
  Activity,
  Package,
  CheckCircle2,
  FileText
} from 'lucide-react';

interface Props {
  onExit: () => void;
}

const SystemDocumentation: React.FC<Props> = ({ onExit }) => {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-20">
      {/* Top Bar - Hidden in Print */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200 p-6 flex items-center justify-between print:hidden">
        <button 
          onClick={onExit}
          className="flex items-center gap-2 text-slate-500 hover:text-slate-900 font-bold transition-colors"
        >
          <ArrowLeft size={20} />
          Back to Admin
        </button>
        <button 
          onClick={handlePrint}
          className="bg-emerald-600 text-white px-8 py-3 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl flex items-center gap-3 transition-all hover:bg-emerald-500"
        >
          <Printer size={18} />
          Generate Technical PDF
        </button>
      </nav>

      {/* Printable Document Content */}
      <div id="print-content" className="max-w-4xl mx-auto py-16 px-8 space-y-16 print:p-0 print:py-0">
        
        {/* Title Section */}
        <header className="text-center space-y-6 pb-16 border-b-4 border-slate-900">
          <div className="flex justify-center mb-8">
            <div className="bg-slate-950 p-6 rounded-[2.5rem] shadow-2xl">
              <Package className="w-16 h-16 text-emerald-500" />
            </div>
          </div>
          <h1 className="text-6xl font-black text-slate-950 tracking-tighter uppercase italic">SurgiFlow AI</h1>
          <p className="text-[12px] font-black uppercase text-slate-500 tracking-[0.6em]">TECHNICAL WHITEPAPER & DOCUMENTATION v1.0</p>
          <div className="flex justify-center gap-4 pt-4">
             <span className="px-4 py-1.5 bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest rounded-full">React 19 Core</span>
             <span className="px-4 py-1.5 bg-emerald-100 text-emerald-800 text-[10px] font-black uppercase tracking-widest rounded-full">Gemini 3 Powered</span>
             <span className="px-4 py-1.5 bg-indigo-100 text-indigo-800 text-[10px] font-black uppercase tracking-widest rounded-full">ISO-13485 Compliant</span>
          </div>
        </header>

        {/* 1. Executive Summary */}
        <section className="space-y-6">
          <div className="flex items-center gap-4 text-emerald-600">
            <ShieldCheck size={32} />
            <h2 className="text-3xl font-black uppercase tracking-tight">1. Executive Summary</h2>
          </div>
          <div className="bg-white p-10 rounded-[3rem] border border-slate-200 shadow-sm space-y-6 leading-relaxed text-slate-700">
            <p className="font-bold text-lg">
              SurgiFlow AI is an "Industrial Neural Engine" designed specifically for Small and Medium-sized Enterprises (SMEs) in the surgical manufacturing sector.
            </p>
            <p>
              Unlike legacy ERP systems that rely on complex data entry and manual barcode scanning, SurgiFlow utilizes a <strong>Voice-First, Vision-Augmented Architecture</strong>. By leveraging Google’s Gemini 3 models, the system allows medical personnel and factory floor workers to interact with the database using natural language, effectively eliminating the friction between the physical manufacturing floor and digital ledger.
            </p>
            <div className="grid grid-cols-2 gap-6 pt-6">
               <div className="bg-slate-50 p-6 rounded-3xl">
                  <h4 className="font-black text-xs uppercase tracking-widest mb-2 text-slate-900">Primary Objective</h4>
                  <p className="text-xs">Reduce inventory sync latency by 90% while ensuring 100% regulatory compliance in medical asset tracking.</p>
               </div>
               <div className="bg-slate-50 p-6 rounded-3xl">
                  <h4 className="font-black text-xs uppercase tracking-widest mb-2 text-slate-900">Target Sector</h4>
                  <p className="text-xs">Precision surgical instrument manufacturers with high-turnover WIP (Work-in-Progress) cycles.</p>
               </div>
            </div>
          </div>
        </section>

        {/* 2. Technical Stack & Architecture */}
        <section className="space-y-6">
          <div className="flex items-center gap-4 text-indigo-600">
            <Cpu size={32} />
            <h2 className="text-3xl font-black uppercase tracking-tight">2. System Architecture</h2>
          </div>
          <div className="space-y-8">
             <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <TechCard icon={<Code />} title="Frontend" detail="React 19 (ESM Mode)" desc="Utilizing modern root APIs and high-performance hooks." />
                <TechCard icon={<BrainCircuit />} title="Intelligence" detail="Gemini 3.0" desc="Dual-engine implementation using Flash for NLU and Pro for reasoning." />
                <TechCard icon={<Server />} title="Backend" detail="Firebase v11" desc="Modularized authentication and real-time cloud synchronization." />
             </div>
             
             <div className="bg-slate-900 p-10 rounded-[3rem] text-white space-y-6">
                <h3 className="text-xl font-black flex items-center gap-3">
                   <Network className="text-emerald-400" />
                   Neural Interface Pipeline
                </h3>
                <div className="space-y-4">
                   <PipelineStep number="01" step="Capture" desc="Browser Web Speech API captures raw audio streams from floor workers." />
                   <PipelineStep number="02" step="Inference" desc="Gemini 3 Flash parses semantic intent into structured CommandParseResult JSON." />
                   <PipelineStep number="03" step="Execution" desc="Transactional state machine updates local buffer and attempts Firebase Cloud sync." />
                   <PipelineStep number="04" step="Validation" desc="Automated QC checks verify if batch movement respects the ISO-13485 stage hierarchy." />
                </div>
             </div>
          </div>
        </section>

        {/* 3. Operational Logic */}
        <section className="space-y-6 page-break">
          <div className="flex items-center gap-4 text-slate-950">
            <BookOpen size={32} />
            <h2 className="text-3xl font-black uppercase tracking-tight">3. Operational Modules</h2>
          </div>
          
          <div className="space-y-12">
             <div className="space-y-4">
                <h4 className="text-lg font-black italic">3.1 Warehouse Digital Identity (WDID)</h4>
                <p className="text-sm text-slate-600 leading-relaxed">
                   Every asset in SurgiFlow is assigned a unique WDID. This is a cryptographically deterministic string mapping the <strong>Aisle-Rack-Shelf-Bin</strong> coordinates to the product's digital twin. This enables the "Wayfinder" feature, which provides precise GPS-like navigation within the warehouse floor.
                </p>
             </div>

             <div className="space-y-4">
                <h4 className="text-lg font-black italic">3.2 Manufacturing Lifecycle (WIP)</h4>
                <div className="grid grid-cols-4 gap-2">
                   {['FORGING', 'MACHINING', 'POLISHING', 'QC'].map(stage => (
                     <div key={stage} className="bg-white border border-slate-200 p-4 rounded-2xl text-center">
                        <p className="text-[10px] font-black uppercase text-slate-400 mb-1">{stage}</p>
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 mx-auto" />
                     </div>
                   ))}
                </div>
                <p className="text-sm text-slate-600 leading-relaxed">
                   Batch status updates are governed by a unidirectional state machine. A batch cannot skip "QC" before entering "STERILIZATION," ensuring zero-defect dispatches.
                </p>
             </div>
          </div>
        </section>

        {/* 4. Strategic Reasoning & AI */}
        <section className="space-y-6">
          <div className="flex items-center gap-4 text-indigo-500">
            <BrainCircuit size={32} />
            <h2 className="text-3xl font-black uppercase tracking-tight">4. AI Implementation</h2>
          </div>
          <div className="bg-indigo-50 p-10 rounded-[3rem] border border-indigo-100 space-y-6">
             <div className="space-y-2">
                <h4 className="font-black text-indigo-900">Deep Reasoning (Advisor Mode)</h4>
                <p className="text-sm text-indigo-800 leading-relaxed">
                   SurgiFlow utilizes the 32k thinking budget of Gemini 3 Pro to perform "Strategic Bottleneck Analysis." The model cross-references 30-day sales velocity with current WIP levels to predict inventory shortages before they occur.
                </p>
             </div>
             <div className="flex items-center gap-6">
                <div className="flex-1 border-r border-indigo-200 pr-6">
                   <p className="text-[10px] font-black uppercase text-indigo-400 tracking-widest mb-1">Inference Model</p>
                   <p className="font-black text-indigo-900">Gemini-3-Pro-Preview</p>
                </div>
                <div className="flex-1">
                   <p className="text-[10px] font-black uppercase text-indigo-400 tracking-widest mb-1">Context Window</p>
                   <p className="font-black text-indigo-900">Global State (Full Catalog)</p>
                </div>
             </div>
          </div>
        </section>

        {/* 5. Compliance & Data Safety */}
        <section className="space-y-6">
          <div className="flex items-center gap-4 text-slate-900">
            <Lock size={32} />
            <h2 className="text-3xl font-black uppercase tracking-tight">5. Governance & Compliance</h2>
          </div>
          <div className="space-y-6 text-sm text-slate-600">
             <p>
                SurgiFlow implements an immutable <strong>Audit Trail</strong>. Every transaction, batch move, and voice command is timestamped and attributed to a verified System Identity (Personnel).
             </p>
             <div className="grid grid-cols-2 gap-8">
                <div className="space-y-3">
                   <h5 className="font-black text-slate-900 uppercase text-xs">Device History Records (DHR)</h5>
                   <p className="text-xs">Automatically generated summaries for every batch, including raw material lineage and QC timestamps.</p>
                </div>
                <div className="space-y-3">
                   <h5 className="font-black text-slate-900 uppercase text-xs">Recall Readiness</h5>
                   <p className="text-xs">One-click impact analysis for defective batches with automated emergency notification templates.</p>
                </div>
             </div>
          </div>
        </section>

        <footer className="pt-20 border-t-2 border-slate-200 flex justify-between items-center text-slate-400">
           <div className="text-[10px] font-black uppercase tracking-widest">SurgiFlow AI • Internal Document</div>
           <div className="text-[10px] font-black uppercase tracking-widest">Page 1 / 1</div>
        </footer>
      </div>

      <style>{`
        @media print {
          body { background-color: white !important; }
          .print-hidden { display: none !important; }
          #print-content { 
            width: 100% !important; 
            max-width: 100% !important; 
            padding: 0 !important;
            margin: 0 !important;
          }
          .page-break { page-break-before: always; }
          nav { display: none !important; }
          .pb-20 { padding-bottom: 0 !important; }
        }
      `}</style>
    </div>
  );
};

const TechCard = ({ icon, title, detail, desc }: { icon: any, title: string, detail: string, desc: string }) => (
  <div className="bg-white p-6 rounded-[2rem] border border-slate-200 text-center space-y-3 shadow-sm">
    <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center mx-auto text-slate-400">
      {React.cloneElement(icon, { size: 24 })}
    </div>
    <h3 className="font-black text-sm uppercase tracking-widest text-slate-900 leading-none">{title}</h3>
    <p className="text-[10px] font-black text-emerald-600 uppercase tracking-tighter">{detail}</p>
    <p className="text-[10px] text-slate-500 font-medium leading-relaxed">{desc}</p>
  </div>
);

const PipelineStep = ({ number, step, desc }: { number: string, step: string, desc: string }) => (
  <div className="flex gap-6 items-start">
    <span className="text-2xl font-black text-emerald-500 opacity-30">{number}</span>
    <div>
      <h4 className="font-black text-sm uppercase tracking-widest">{step}</h4>
      <p className="text-xs text-slate-400 mt-1">{desc}</p>
    </div>
  </div>
);

export default SystemDocumentation;
