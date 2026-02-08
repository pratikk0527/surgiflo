
import React, { useState, useEffect } from 'react';
import { 
  Truck, 
  MapPin, 
  MessageSquare, 
  Clock, 
  CheckCircle2, 
  ChevronRight, 
  Share2, 
  Navigation, 
  X, 
  Map as MapIcon, 
  Activity,
  Navigation2,
  Factory,
  Stethoscope,
  Maximize2,
  SignalHigh
} from 'lucide-react';
import { DeliveryRecord } from '../types';

interface Props {
  deliveries: DeliveryRecord[];
  setDeliveries: (deliveries: DeliveryRecord[]) => void;
}

const DeliveryModule: React.FC<Props> = ({ deliveries, setDeliveries }) => {
  const [trackingId, setTrackingId] = useState<string | null>(null);

  const updateStatus = (id: string, newStatus: DeliveryRecord['status']) => {
    const updated = deliveries.map(d => d.id === id ? { ...d, status: newStatus, lastUpdate: new Date().toISOString() } : d);
    setDeliveries(updated);
  };

  const selectedDelivery = deliveries.find(d => d.id === trackingId);

  return (
    <div className="space-y-8 pb-20 animate-in fade-in duration-500">
      <header className="flex flex-col gap-1 text-left">
        <h2 className="text-3xl font-black text-slate-900 tracking-tight italic">Supply Chain Radar</h2>
        <p className="text-slate-500 font-medium">Precision tracking for {deliveries.filter(d => d.status !== 'DELIVERED').length} active medical dispatches.</p>
      </header>

      <div className="grid grid-cols-1 gap-6">
        {deliveries.length === 0 ? (
          <div className="bg-white p-20 rounded-[3rem] border border-slate-100 text-center flex flex-col items-center">
             <div className="bg-slate-50 p-6 rounded-full mb-6">
                <Truck className="w-12 h-12 text-slate-300" />
             </div>
             <h3 className="text-xl font-bold text-slate-900 uppercase tracking-widest">No active dispatches</h3>
             <p className="text-slate-400 mt-2 max-w-xs mx-auto text-sm">Initiate a dispatch via voice command or the Billing terminal.</p>
          </div>
        ) : (
          deliveries.map(delivery => {
            const isActive = delivery.status !== 'DELIVERED';
            return (
              <div 
                key={delivery.id} 
                className={`bg-white p-6 md:p-8 rounded-[2.5rem] border shadow-sm flex flex-col lg:flex-row items-center justify-between gap-8 group hover:shadow-xl transition-all ${
                  isActive ? 'border-emerald-100 hover:border-emerald-300' : 'border-slate-50 grayscale opacity-60'
                }`}
              >
                 <div className="flex items-center gap-6 flex-1 w-full">
                    <div className={`p-5 rounded-3xl shadow-lg transition-all relative ${
                      delivery.status === 'DELIVERED' ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-950 text-white'
                    }`}>
                      {delivery.status === 'DELIVERED' ? <CheckCircle2 className="w-8 h-8" /> : <Navigation2 className="w-8 h-8 animate-pulse" />}
                      {isActive && (
                        <div className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-500 rounded-full border-2 border-white animate-ping" />
                      )}
                    </div>
                    <div className="text-left">
                      <div className="flex items-center gap-3">
                        <h3 className="text-xl font-black text-slate-900 tracking-tight">{delivery.doctorName}</h3>
                        <span className="text-[10px] font-black uppercase text-slate-400 bg-slate-50 px-3 py-1 rounded-full border border-slate-100">{delivery.id}</span>
                      </div>
                      <div className="flex items-center gap-4 mt-2">
                         <div className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-slate-500">
                            <MapPin className="w-3.5 h-3.5 text-emerald-500" />
                            Order: {delivery.orderId}
                         </div>
                         <div className={`flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-md ${
                           isActive ? 'text-emerald-600 bg-emerald-50' : 'text-slate-400 bg-slate-50'
                         }`}>
                            <Clock className="w-3.5 h-3.5" />
                            {delivery.status === 'DELIVERED' ? 'Arrived' : `ETA: ${delivery.eta}`}
                         </div>
                      </div>
                    </div>
                 </div>

                 <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
                    {delivery.status !== 'DELIVERED' && (
                      <button 
                        onClick={() => setTrackingId(delivery.id)}
                        className="flex-1 lg:flex-none flex items-center justify-center gap-2 px-6 py-4 bg-slate-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest transition-all hover:bg-slate-800 shadow-xl shadow-slate-900/10 active:scale-95"
                      >
                        <MapIcon className="w-5 h-5" />
                        Radar
                      </button>
                    )}
                    
                    <button 
                      onClick={() => window.open(`https://wa.me/?text=SurgiFlow Dispatch Alert: Order ${delivery.id} for ${delivery.doctorName} is ${delivery.status.replace('_', ' ')}. ETA: ${delivery.eta}`, '_blank')}
                      className="flex-1 lg:flex-none flex items-center justify-center gap-2 px-6 py-4 bg-[#25D366] text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg shadow-[#25D366]/10 active:scale-95 transition-all"
                    >
                      <MessageSquare className="w-5 h-5" />
                      Notify
                    </button>

                    {delivery.status !== 'DELIVERED' ? (
                      <button 
                        onClick={() => updateStatus(delivery.id, 'DELIVERED')}
                        className="flex-1 lg:flex-none flex items-center justify-center gap-2 px-6 py-4 bg-emerald-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-emerald-600/20 active:scale-95 transition-all"
                      >
                        <CheckCircle2 className="w-5 h-5" />
                        Sign-off
                      </button>
                    ) : (
                      <div className="bg-emerald-50 text-emerald-600 px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-[0.2em] border border-emerald-100 flex items-center gap-2">
                         <CheckCircle2 className="w-5 h-5" />
                         Finalized
                      </div>
                    )}
                 </div>
              </div>
            );
          })
        )}
      </div>

      {/* Live Tracking Modal */}
      {selectedDelivery && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center p-0 md:p-10 bg-slate-950/95 backdrop-blur-xl animate-in fade-in duration-300">
          <div className="bg-white w-full h-full md:max-w-6xl md:h-[90vh] md:rounded-[3.5rem] overflow-hidden flex flex-col shadow-2xl animate-in zoom-in-95 duration-500">
            <header className="p-6 md:p-10 border-b border-slate-100 flex items-center justify-between shrink-0">
               <div className="flex items-center gap-4 text-left">
                  <div className="bg-emerald-500 p-3 rounded-2xl text-white"><Navigation className="w-6 h-6 animate-pulse" /></div>
                  <div>
                    <h3 className="text-xl md:text-3xl font-black text-slate-900 tracking-tighter italic">Live Logistics Radar</h3>
                    <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mt-1">Route: Hub Alpha → {selectedDelivery.doctorName}</p>
                  </div>
               </div>
               <button onClick={() => setTrackingId(null)} className="p-4 bg-slate-100 rounded-full hover:bg-slate-200 transition-colors text-slate-400"><X size={24} /></button>
            </header>

            <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
               {/* Map View - Enhanced with Signal Sweep */}
               <div className="flex-1 bg-slate-900 relative overflow-hidden flex items-center justify-center p-8">
                  {/* Grid Background */}
                  <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(#ffffff 1px, transparent 1px)', backgroundSize: '30px 30px' }} />
                  
                  {/* Radar Sweeper */}
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                     <div className="w-[1200px] h-[1200px] border border-white/5 rounded-full relative">
                        <div className="absolute top-1/2 left-1/2 w-1/2 h-1 bg-gradient-to-r from-emerald-500/0 to-emerald-500/40 origin-left animate-sweep" />
                     </div>
                  </div>
                  
                  {/* Stylized Path */}
                  <div className="relative w-full h-full max-w-3xl flex items-center justify-center">
                     <svg className="w-full h-full" viewBox="0 0 800 500" preserveAspectRatio="xMidYMid meet">
                        <defs>
                           <linearGradient id="pathGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                              <stop offset="0%" stopColor="#10b981" stopOpacity="0.2" />
                              <stop offset="50%" stopColor="#10b981" stopOpacity="1" />
                              <stop offset="100%" stopColor="#10b981" stopOpacity="0.5" />
                           </linearGradient>
                           <filter id="glow">
                              <feGaussianBlur stdDeviation="6" result="coloredBlur" />
                              <feMerge>
                                 <feMergeNode in="coloredBlur" />
                                 <feMergeNode in="SourceGraphic" />
                              </feMerge>
                           </filter>
                        </defs>
                        
                        {/* The Route Path */}
                        <path 
                           d="M 100,400 Q 250,350 400,250 T 700,100" 
                           fill="none" 
                           stroke="url(#pathGradient)" 
                           strokeWidth="4" 
                           strokeDasharray="12 12"
                           className="animate-dash"
                           filter="url(#glow)"
                        />

                        {/* Start Point */}
                        <g transform="translate(100,400)">
                           <circle r="16" fill="#10b981" className="animate-pulse" opacity="0.2" />
                           <circle r="8" fill="#10b981" />
                           <circle r="4" fill="#ffffff" />
                           <text y="40" textAnchor="middle" fill="#94a3b8" className="text-[12px] font-black uppercase tracking-widest">SurgiFlow Hub</text>
                        </g>

                        {/* End Point */}
                        <g transform="translate(700,100)">
                           <circle r="20" fill="#3b82f6" opacity="0.1" className="animate-ping" />
                           <circle r="10" fill="#3b82f6" />
                           <circle r="5" fill="#ffffff" />
                           <text y="40" textAnchor="middle" fill="#94a3b8" className="text-[12px] font-black uppercase tracking-widest leading-none">Destination</text>
                        </g>

                        {/* The Vehicle Icon - Dynamic Path Follow */}
                        <g className="animate-path-move shadow-2xl">
                           <circle r="20" fill="#10b981" filter="url(#glow)" opacity="0.4" className="animate-pulse" />
                           <circle r="12" fill="#10b981" />
                           <path d="M -6,-6 L 8,0 L -6,6 Z" fill="white" transform="rotate(-45)" />
                           <circle r="30" fill="none" stroke="#10b981" strokeWidth="1" strokeDasharray="4 4" className="animate-spin-slow" />
                        </g>
                     </svg>
                  </div>

                  {/* Top Right Stats Overlay */}
                  <div className="absolute top-6 right-6 bg-slate-950/90 backdrop-blur-md border border-white/10 p-6 rounded-[2rem] text-white space-y-4 shadow-2xl text-left">
                     <div className="flex items-center gap-3">
                        <SignalHigh className="w-4 h-4 text-emerald-400" />
                        <span className="text-[10px] font-black uppercase tracking-widest">Neural Link 5G Active</span>
                     </div>
                     <div className="h-px bg-white/10 w-full" />
                     <div className="space-y-1">
                        <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Velocity</p>
                        <p className="text-2xl font-black">58 <span className="text-xs text-slate-400">km/h</span></p>
                     </div>
                     <div className="space-y-1">
                        <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Asset Temp</p>
                        <p className="text-2xl font-black">22.4<span className="text-xs text-slate-400">°C</span></p>
                     </div>
                     <div className="pt-2">
                        <div className="w-32 bg-white/10 h-1 rounded-full overflow-hidden">
                           <div className="bg-emerald-500 h-full w-[65%] animate-pulse" />
                        </div>
                        <p className="text-[8px] font-black text-emerald-500 uppercase mt-2">Transit Progress: 65%</p>
                     </div>
                  </div>
               </div>

               {/* Tracking Sidebar */}
               <div className="w-full lg:w-[400px] border-l border-slate-100 p-8 flex flex-col space-y-10 overflow-y-auto text-left">
                  <div className="space-y-2">
                     <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Logistics ETA</h4>
                     <div className="flex items-center justify-between">
                        <div className="text-4xl font-black text-slate-900 tracking-tighter">{selectedDelivery.eta}</div>
                        <div className="flex items-center gap-2 bg-emerald-50 text-emerald-600 px-3 py-1 rounded-full text-[10px] font-black uppercase border border-emerald-100">
                           <Activity size={12} className="animate-pulse" /> Precision
                        </div>
                     </div>
                  </div>

                  <div className="space-y-6">
                     <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Movement Journal</h4>
                     <div className="space-y-8 relative before:absolute before:left-3.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-100">
                        <Milestone icon={<Factory />} title="Dispatched: Hub Alpha" time="08:45 AM" status="COMPLETED" />
                        <Milestone icon={<Navigation2 />} title="En Route: Central Corridor" time="09:15 AM" status="COMPLETED" />
                        <Milestone icon={<MapPin />} title="Approaching Clinical Zone" time="In Progress" status="ACTIVE" />
                        <Milestone icon={<Stethoscope />} title="Doctor Handover" time="Queued" status="PENDING" />
                     </div>
                  </div>

                  <div className="mt-auto space-y-4">
                     <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100">
                        <div className="flex items-center gap-3 mb-3">
                           <div className="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center text-[10px] font-black">SF</div>
                           <div>
                              <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest leading-none">Authorized Courier</p>
                              <p className="text-xs font-black text-slate-900">Elite Bio-Logistics Unit 42</p>
                           </div>
                        </div>
                        <button className="w-full py-4 bg-white border border-slate-200 text-slate-900 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-slate-50 transition-all flex items-center justify-center gap-2">
                           <Share2 className="w-4 h-4" /> Share Tracking
                        </button>
                     </div>
                     <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest text-center">Neural SME Logistics Engine • 2025</p>
                  </div>
               </div>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes dash {
          to { stroke-dashoffset: -120; }
        }
        .animate-dash {
          animation: dash 15s linear infinite;
        }
        @keyframes sweep {
           from { transform: rotate(0deg); }
           to { transform: rotate(360deg); }
        }
        .animate-sweep {
           animation: sweep 4s linear infinite;
        }
        @keyframes path-move {
           0% { transform: translate(100px, 400px); }
           25% { transform: translate(250px, 350px); }
           60% { transform: translate(450px, 220px); }
           100% { transform: translate(700px, 100px); }
        }
        .animate-path-move {
           animation: path-move 20s cubic-bezier(0.4, 0, 0.2, 1) infinite alternate;
        }
        .animate-spin-slow {
           animation: spin 10s linear infinite;
        }
      `}</style>
    </div>
  );
};

const Milestone = ({ icon, title, time, status }: { icon: any, title: string, time: string, status: 'COMPLETED' | 'ACTIVE' | 'PENDING' }) => (
  <div className="flex items-start gap-5 relative z-10">
    <div className={`p-2 rounded-xl border-2 transition-all ${
      status === 'COMPLETED' ? 'bg-emerald-500 border-emerald-500 text-white shadow-lg shadow-emerald-500/20' :
      status === 'ACTIVE' ? 'bg-white border-emerald-500 text-emerald-500 shadow-lg shadow-emerald-500/10 ring-4 ring-emerald-500/5' :
      'bg-slate-50 border-slate-100 text-slate-300'
    }`}>
      {React.cloneElement(icon, { size: 16 })}
    </div>
    <div className="flex-1">
       <h5 className={`text-sm font-black tracking-tight ${status === 'PENDING' ? 'text-slate-400' : 'text-slate-900'}`}>{title}</h5>
       <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter mt-1">{time}</p>
    </div>
    {status === 'ACTIVE' && (
      <div className="w-2 h-2 bg-emerald-500 rounded-full animate-ping" />
    )}
  </div>
);

export default DeliveryModule;
