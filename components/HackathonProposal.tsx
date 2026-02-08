
import React from 'react';
import { 
  ArrowLeft, 
  Printer, 
  Trophy, 
  BrainCircuit, 
  Cpu, 
  Target, 
  Users, 
  Zap, 
  Globe, 
  ShieldCheck, 
  BarChart3, 
  Rocket,
  Code2,
  Package2,
  MessageSquareQuote,
  Mic
} from 'lucide-react';

interface Props {
  onExit: () => void;
}

const HackathonProposal: React.FC<Props> = ({ onExit }) => {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-[#0f172a] text-white">
      {/* Navigation - Hidden in Print */}
      <nav className="sticky top-0 z-50 bg-slate-900/80 backdrop-blur-md border-b border-white/5 p-6 flex items-center justify-between print:hidden">
        <button 
          onClick={onExit}
          className="flex items-center gap-2 text-slate-400 hover:text-white font-bold transition-colors"
        >
          <ArrowLeft size={20} />
          Back to Dashboard
        </button>
        <button 
          onClick={handlePrint}
          className="bg-indigo-600 text-white px-8 py-3 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl flex items-center gap-3 transition-all hover:bg-indigo-500"
        >
          <Printer size={18} />
          Export Submission PDF
        </button>
      </nav>

      {/* Pitch Deck Content */}
      <div id="print-content" className="max-w-5xl mx-auto py-16 px-8 space-y-24 print:p-0 print:py-0 print:text-slate-900">
        
        {/* Slide 1: Title & Vision */}
        <section className="min-h-[60vh] flex flex-col items-center justify-center text-center space-y-8 animate-in fade-in duration-1000">
          <div className="relative">
            <div className="absolute inset-0 bg-indigo-500 rounded-full blur-[100px] opacity-20" />
            <div className="bg-slate-900 p-8 rounded-[3rem] border border-white/10 relative z-10 shadow-2xl">
              <Package2 className="w-20 h-20 text-emerald-400" />
            </div>
          </div>
          <div className="space-y-4">
            <h1 className="text-7xl md:text-8xl font-black tracking-tighter italic">
              Surgi<span className="text-emerald-400">Flow</span> AI
            </h1>
            <p className="text-xl md:text-2xl text-slate-400 font-medium max-w-2xl mx-auto leading-relaxed">
              Eliminating the "Barcode Tax" in Surgical Manufacturing with Voice-First Neural ERP.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-4">
            <Badge icon={<BrainCircuit />} text="Gemini 3 Pro Powered" />
            <Badge icon={<Cpu />} text="Edge Computing" />
            <Badge icon={<ShieldCheck />} text="ISO-13485 Compliant" />
          </div>
        </section>

        {/* Slide 2: The Problem */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
          <div className="space-y-6">
            <h2 className="text-4xl font-black tracking-tight text-indigo-400 uppercase italic">01. The Problem</h2>
            <h3 className="text-3xl font-bold leading-tight">Legacy SME Manufacturing is suffocating in data-entry latency.</h3>
            <div className="space-y-4 text-slate-400 text-lg">
              <p>Small surgical manufacturers still rely on manual barcode scanning and paper records, leading to:</p>
              <ul className="space-y-3">
                <li className="flex items-center gap-3"><Zap className="text-rose-500 shrink-0" /> 40% error rate in manual stock movements.</li>
                <li className="flex items-center gap-3"><Zap className="text-rose-500 shrink-0" /> 12-hour "Inventory Sync Gap" between floor and office.</li>
                <li className="flex items-center gap-3"><Zap className="text-rose-500 shrink-0" /> Complex regulatory overhead (DHR) that stalls production.</li>
              </ul>
            </div>
          </div>
          <div className="bg-slate-900 p-12 rounded-[4rem] border border-white/5 relative overflow-hidden group">
             <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:scale-110 transition-transform duration-1000"><Zap size={150} /></div>
             <div className="text-6xl font-black text-white/10 mb-6">40%</div>
             <p className="text-lg font-bold text-slate-500 uppercase tracking-widest">Wasted Floor Time</p>
             <p className="text-xs text-slate-600 mt-2">Spent on manual reconciliation rather than manufacturing.</p>
          </div>
        </section>

        {/* Slide 3: The Solution */}
        <section className="space-y-12">
          <div className="text-center space-y-4">
            <h2 className="text-4xl font-black tracking-tight text-emerald-400 uppercase italic">02. The Solution</h2>
            <h3 className="text-2xl font-bold">The World's First "Neural Interface" for the Factory Floor.</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <FeatureCard 
              icon={<Mic />} 
              title="Voice-First NLU" 
              desc="Gemini-3-Flash translates natural spoken commands like 'Move Batch 10 to QC' into structured ledger updates instantly." 
            />
            <FeatureCard 
              icon={<Target />} 
              title="Digital Wayfinder" 
              desc="WDID Identity tags and Warehouse Topology maps provide GPS-like navigation for warehouse retrieval." 
            />
            <FeatureCard 
              icon={<ShieldCheck />} 
              title="Autonomous Compliance" 
              desc="Gemini-3-Pro automatically generates Device History Records (DHR) based on production activity logs." 
            />
          </div>
        </section>

        {/* Slide 4: Technology Stack */}
        <section className="bg-slate-900 rounded-[4rem] p-16 border border-white/5 space-y-12 relative overflow-hidden">
           <div className="absolute top-0 left-0 w-full h-full bg-indigo-500/5 blur-[120px] pointer-events-none" />
           <div className="relative z-10 flex flex-col md:flex-row justify-between items-end gap-8">
              <div className="space-y-6">
                <h2 className="text-4xl font-black tracking-tight text-indigo-400 uppercase italic">03. Tech Stack</h2>
                <div className="grid grid-cols-2 gap-8">
                   <TechItem title="Frontend" detail="React 19 Core" sub="Next-gen root APIs & Transitions" />
                   <TechItem title="Intelligence" detail="Gemini 3 Pro & Flash" sub="32k Thinking Budget for Strategy" />
                   <TechItem title="Infra" detail="Firebase v11" desc="Cloud-Synced Security Hub" />
                   <TechItem title="Platform" detail="PWA Standard" desc="Native-like mobile installability" />
                </div>
              </div>
              <div className="bg-slate-950 p-8 rounded-3xl border border-white/10 text-emerald-400 font-mono text-xs">
                 <pre>{`{
  "engine": "Gemini-3-Pro",
  "reasoning": "enabled",
  "latency": "<400ms",
  "compliance": "ISO-13485"
}`}</pre>
              </div>
           </div>
        </section>

        {/* Slide 5: Market Opportunity */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
           <div className="bg-emerald-500 p-16 rounded-[4rem] text-slate-950 space-y-6 shadow-2xl shadow-emerald-500/10">
              <BarChart3 size={64} />
              <h3 className="text-4xl font-black tracking-tighter leading-none">90% Latency Reduction.</h3>
              <p className="text-xl font-bold opacity-80 leading-relaxed">We turn 2 hours of daily office admin into 15 minutes of voice interaction.</p>
           </div>
           <div className="space-y-8">
              <h2 className="text-4xl font-black tracking-tight text-indigo-400 uppercase italic">04. The Impact</h2>
              <div className="space-y-6">
                 <ImpactRow title="Manufacturer" desc="Instant floor-to-cloud visibility for WIP batches." />
                 <ImpactRow title="Clinical Staff" desc="Direct lookbook access and e-signed logistics." />
                 <ImpactRow title="Auditors" desc="One-click immutable DHR compliance reports." />
              </div>
           </div>
        </section>

        {/* Slide 6: The Roadmap */}
        <section className="text-center space-y-12">
          <h2 className="text-4xl font-black tracking-tight text-indigo-400 uppercase italic">05. The Roadmap</h2>
          <div className="flex flex-col md:flex-row items-center justify-center gap-12">
             <RoadmapStep icon={<Rocket />} title="Q1: Launch" desc="SME Pilot in 5 major hubs." />
             <div className="hidden md:block w-12 h-0.5 bg-slate-800" />
             <RoadmapStep icon={<Globe />} title="Q2: Vision AI" desc="Real-time multi-modal tool identification." />
             <div className="hidden md:block w-12 h-0.5 bg-slate-800" />
             <RoadmapStep icon={<Zap />} title="Q3: Predictive" desc="AI-driven supply chain shock forecasting." />
          </div>
        </section>

        {/* Final Slide */}
        <footer className="py-24 border-t border-white/5 text-center space-y-10">
           <div className="space-y-4">
              <h2 className="text-6xl font-black italic">Let's build the future of <span className="text-emerald-400">Precision.</span></h2>
              <p className="text-slate-500 font-bold uppercase tracking-[0.4em]">SurgiFlow AI Hackathon Submission 2025</p>
           </div>
           <div className="flex justify-center gap-12 pt-10 text-slate-600">
              <div className="text-left">
                 <p className="text-[10px] font-black uppercase tracking-widest mb-1">Developer</p>
                 <p className="font-bold text-white">Advanced Engineering Team</p>
              </div>
              <div className="text-left">
                 <p className="text-[10px] font-black uppercase tracking-widest mb-1">Category</p>
                 <p className="font-bold text-white">Manufacturing & Logistics</p>
              </div>
           </div>
        </footer>

      </div>

      <style>{`
        @media print {
          body { background-color: white !important; color: #0f172a !important; }
          .print:hidden { display: none !important; }
          #print-content { padding: 0 !important; width: 100% !important; max-width: 100% !important; }
          section { page-break-after: always; padding-top: 50px !important; }
          .text-slate-400 { color: #64748b !important; }
          .bg-slate-900, .bg-slate-950 { background-color: #f8fafc !important; border: 1px solid #e2e8f0 !important; color: #0f172a !important; }
          .text-emerald-400 { color: #059669 !important; }
          .text-indigo-400 { color: #4f46e5 !important; }
          nav { display: none !important; }
        }
      `}</style>
    </div>
  );
};

const Badge = ({ icon, text }: { icon: any, text: string }) => (
  <div className="flex items-center gap-2 bg-white/5 border border-white/10 px-6 py-3 rounded-full text-xs font-black uppercase tracking-widest">
    {React.cloneElement(icon, { size: 14, className: 'text-emerald-400' })}
    {text}
  </div>
);

const FeatureCard = ({ icon, title, desc }: { icon: any, title: string, desc: string }) => (
  <div className="bg-slate-900/50 p-10 rounded-[3rem] border border-white/5 space-y-6 hover:border-emerald-500/30 transition-all text-left">
    <div className="bg-emerald-500/10 w-16 h-16 rounded-2xl flex items-center justify-center text-emerald-400">
      {React.cloneElement(icon, { size: 32 })}
    </div>
    <h4 className="text-xl font-black">{title}</h4>
    <p className="text-slate-500 text-sm leading-relaxed">{desc}</p>
  </div>
);

const TechItem = ({ title, detail, sub }: any) => (
  <div className="text-left">
    <p className="text-[10px] font-black uppercase tracking-widest text-slate-600 mb-1">{title}</p>
    <p className="text-lg font-black text-white">{detail}</p>
    <p className="text-[10px] font-bold text-slate-500 uppercase">{sub}</p>
  </div>
);

const ImpactRow = ({ title, desc }: any) => (
  <div className="flex items-start gap-4 text-left">
    <div className="bg-indigo-500/20 p-2 rounded-lg text-indigo-400">
      <Zap size={16} />
    </div>
    <div>
      <h5 className="font-black text-lg">{title}</h5>
      <p className="text-sm text-slate-500">{desc}</p>
    </div>
  </div>
);

const RoadmapStep = ({ icon, title, desc }: any) => (
  <div className="flex flex-col items-center gap-4 max-w-[200px]">
    <div className="bg-slate-800 p-6 rounded-3xl text-indigo-400">
      {React.cloneElement(icon, { size: 32 })}
    </div>
    <div>
      <h5 className="font-black text-sm uppercase tracking-widest">{title}</h5>
      <p className="text-xs text-slate-500 mt-2">{desc}</p>
    </div>
  </div>
);

export default HackathonProposal;
