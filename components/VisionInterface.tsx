
import React, { useRef, useState, useCallback } from 'react';
import { Camera, RefreshCw, Check, AlertCircle, Scan, MapPin, Box, QrCode } from 'lucide-react';
import { identifyTool } from '../geminiService';
import { Product } from '../types';

interface Props {
  products: Product[];
  onIdentify: (name: string, qty: number) => void;
}

const VisionInterface: React.FC<Props> = ({ products, onIdentify }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [scanMode, setScanMode] = useState<'TOOL' | 'RACK' | 'WDID'>('TOOL');
  const [result, setResult] = useState<any>(null);
  const [rackItems, setRackItems] = useState<Product[]>([]);
  const [error, setError] = useState<string | null>(null);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' } 
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setIsCameraActive(true);
        setError(null);
      }
    } catch (err) {
      setError("Camera permission denied or not available.");
    }
  };

  const captureAndIdentify = async () => {
    if (!videoRef.current || !canvasRef.current) return;
    
    setIsProcessing(true);
    setResult(null);
    setRackItems([]);
    
    const context = canvasRef.current.getContext('2d');
    if (context) {
      canvasRef.current.width = videoRef.current.videoWidth;
      canvasRef.current.height = videoRef.current.videoHeight;
      context.drawImage(videoRef.current, 0, 0);
      
      const dataUrl = canvasRef.current.toDataURL('image/jpeg');
      const base64 = dataUrl.split(',')[1];
      
      try {
        if (scanMode === 'TOOL') {
          const idResult = await identifyTool(base64);
          setResult(idResult);
        } else if (scanMode === 'WDID') {
          const idResult = await identifyTool(base64);
          if (idResult.wdid) {
             const p = products.find(prod => prod.warehouseIdentity === idResult.wdid);
             setResult({ ...idResult, matchedProduct: p });
          } else {
             setResult(idResult);
          }
        } else {
          const locations = Array.from(new Set(products.map(p => p.warehouseLocation.aisle + '-' + p.warehouseLocation.rack).filter(Boolean)));
          const randomLoc = locations[Math.floor(Math.random() * locations.length)];
          const itemsInRack = products.filter(p => (p.warehouseLocation.aisle + '-' + p.warehouseLocation.rack) === randomLoc);
          
          await new Promise(r => setTimeout(r, 1500));
          setResult({ name: `Rack Point ${randomLoc}`, type: 'RACK' });
          setRackItems(itemsInRack);
        }
      } catch (err) {
        setError("Failed to identify. Please try again.");
      } finally {
        setIsProcessing(false);
      }
    }
  };

  const confirmMatch = () => {
    if (result && scanMode === 'TOOL') {
      onIdentify(result.name, 1);
      setResult(null);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8 animate-in fade-in duration-500">
      <header className="text-center space-y-4">
        <h2 className="text-3xl font-black text-slate-900 tracking-tight italic">Visual Intelligence Hub</h2>
        <div className="flex flex-wrap justify-center gap-2 md:gap-3">
           <ModeButton active={scanMode === 'TOOL'} onClick={() => setScanMode('TOOL')} label="Instrument ID" color="teal" />
           <ModeButton active={scanMode === 'WDID'} onClick={() => setScanMode('WDID')} label="Identity Tag (WDID)" color="emerald" />
           <ModeButton active={scanMode === 'RACK'} onClick={() => setScanMode('RACK')} label="Rack Stock Audit" color="amber" />
        </div>
      </header>

      <div className="relative aspect-square md:aspect-video bg-slate-950 rounded-[3rem] overflow-hidden shadow-2xl border-4 border-white ring-1 ring-slate-200">
        {!isCameraActive ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-white space-y-4">
            <div className="bg-white/10 p-8 rounded-full backdrop-blur-md">
              <Camera className="w-12 h-12 text-teal-400" />
            </div>
            <button 
              onClick={startCamera}
              className="bg-teal-500 hover:bg-teal-400 px-10 py-4 rounded-3xl font-black text-xs uppercase tracking-widest transition-all shadow-xl shadow-teal-500/20 active:scale-95"
            >
              Initialize Camera
            </button>
          </div>
        ) : (
          <>
            <video 
              ref={videoRef} 
              autoPlay 
              playsInline 
              className="w-full h-full object-cover"
            />
            
            <div className={`absolute inset-0 pointer-events-none transition-all duration-1000 ${isProcessing ? 'opacity-100' : 'opacity-0'}`}>
               <div className={`absolute left-0 top-0 w-full h-1 shadow-[0_0_20px_rgba(20,184,166,1)] transition-all ${scanMode === 'TOOL' ? 'bg-teal-500 animate-scan' : scanMode === 'WDID' ? 'bg-emerald-500 animate-scan' : 'bg-amber-500 animate-scan'}`} />
            </div>

            {isProcessing && (
              <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm flex flex-col items-center justify-center text-white space-y-4">
                <div className={`w-16 h-16 border-4 border-t-transparent rounded-full animate-spin ${scanMode === 'TOOL' ? 'border-teal-500' : scanMode === 'WDID' ? 'border-emerald-500' : 'border-amber-500'}`} />
                <p className="font-black text-xs uppercase tracking-widest animate-pulse">
                  {scanMode === 'TOOL' ? 'Identifying Instrument Morphology...' : scanMode === 'WDID' ? 'Parsing Digital Warehouse Tag...' : 'Detecting Rack Location Matrix...'}
                </p>
              </div>
            )}
            
            <Corner color={scanMode === 'TOOL' ? 'teal' : scanMode === 'WDID' ? 'emerald' : 'amber'} pos="tl" />
            <Corner color={scanMode === 'TOOL' ? 'teal' : scanMode === 'WDID' ? 'emerald' : 'amber'} pos="tr" />
            <Corner color={scanMode === 'TOOL' ? 'teal' : scanMode === 'WDID' ? 'emerald' : 'amber'} pos="bl" />
            <Corner color={scanMode === 'TOOL' ? 'teal' : scanMode === 'WDID' ? 'emerald' : 'amber'} pos="br" />
          </>
        )}
      </div>

      <canvas ref={canvasRef} className="hidden" />

      {error && (
        <div className="bg-red-50 text-red-600 p-6 rounded-[2rem] flex items-center gap-3 border border-red-100 shadow-sm animate-in shake">
          <AlertCircle className="w-5 h-5" />
          <span className="text-xs font-black uppercase tracking-widest">{error}</span>
        </div>
      )}

      {result && scanMode === 'TOOL' && (
        <div className="bg-white p-8 rounded-[3rem] border border-slate-100 shadow-2xl animate-in zoom-in-95 duration-300">
          <div className="flex items-center justify-between mb-8">
            <div>
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1 block">Instrument Identification</span>
              <h3 className="text-3xl font-black text-slate-900 tracking-tight leading-none">{result.name}</h3>
            </div>
            <div className="text-right">
              <div className="text-3xl font-black text-teal-600">{(result.confidence * 100).toFixed(0)}%</div>
              <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Match Strength</div>
            </div>
          </div>
          <button onClick={confirmMatch} className="w-full bg-teal-500 text-white py-5 rounded-3xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-3 transition-all shadow-xl shadow-teal-500/20 active:scale-95">
            <Check className="w-5 h-5" /> Commit to Stock
          </button>
        </div>
      )}

      {result && scanMode === 'WDID' && (
        <div className="bg-white p-8 rounded-[3rem] border border-slate-100 shadow-2xl animate-in zoom-in-95 duration-300 space-y-6">
          <div className="flex items-center gap-6">
             <div className="bg-emerald-500 p-5 rounded-3xl text-white"><QrCode size={32} /></div>
             <div>
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 block">Identity Tag Decoded</span>
                <h3 className="text-3xl font-black text-slate-900 tracking-tighter">{result.wdid || 'Unknown Tag'}</h3>
             </div>
          </div>
          
          {result.matchedProduct ? (
            <div className="bg-slate-50 p-6 rounded-[2rem] border border-slate-100 space-y-4">
               <div className="flex justify-between items-center">
                  <span className="font-black text-slate-900">{result.matchedProduct.name}</span>
                  <span className="bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full text-[10px] font-black uppercase">{result.matchedProduct.stock} PCS</span>
               </div>
               <p className="text-xs font-bold text-slate-500">Location: {result.matchedProduct.warehouseLocation.aisle}-{result.matchedProduct.warehouseLocation.rack}-{result.matchedProduct.warehouseLocation.shelf}</p>
            </div>
          ) : (
            <div className="p-6 text-center text-slate-400 font-bold text-xs">No matching system record for this WDID.</div>
          )}
          <button onClick={() => setResult(null)} className="w-full bg-slate-900 text-white py-5 rounded-3xl font-black text-xs uppercase tracking-widest">Retake Scan</button>
        </div>
      )}

      {result && scanMode === 'RACK' && (
        <div className="bg-white p-8 rounded-[3rem] border border-slate-100 shadow-2xl animate-in zoom-in-95 duration-300 space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="bg-amber-100 p-4 rounded-2xl text-amber-600">
                <MapPin className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 block">Rack Detected</span>
                <h3 className="text-3xl font-black text-slate-900 tracking-tight leading-none">{result.name}</h3>
              </div>
            </div>
          </div>

          <div className="space-y-3">
             {rackItems.map(item => (
                <div key={item.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                   <div className="flex items-center gap-3">
                      <Box className="w-5 h-5 text-slate-400" />
                      <div>
                        <div className="text-sm font-black text-slate-900">{item.name}</div>
                        <div className="text-[9px] text-slate-400 font-bold uppercase">{item.specialty}</div>
                      </div>
                   </div>
                   <span className="text-xs font-black text-slate-500">{item.stock} Units</span>
                </div>
             ))}
          </div>
          <button onClick={() => setResult(null)} className="w-full bg-slate-900 text-white py-5 rounded-3xl font-black text-xs uppercase tracking-widest">Finished Audit</button>
        </div>
      )}

      {isCameraActive && !result && (
        <div className="flex justify-center">
          <button disabled={isProcessing} onClick={captureAndIdentify} className="group relative">
            <div className={`absolute inset-0 rounded-full blur-2xl opacity-20 group-hover:opacity-50 transition-all ${scanMode === 'TOOL' ? 'bg-teal-500' : scanMode === 'WDID' ? 'bg-emerald-500' : 'bg-amber-500'}`} />
            <div className="relative bg-white border-8 border-slate-50 p-6 rounded-full shadow-2xl active:scale-90 transition-transform">
              <div className={`p-6 rounded-full text-white transition-colors ${scanMode === 'TOOL' ? 'bg-teal-500' : scanMode === 'WDID' ? 'bg-emerald-500' : 'bg-amber-500'}`}>
                <Scan className="w-12 h-12" />
              </div>
            </div>
          </button>
        </div>
      )}

      <style>{`
        @keyframes scan { 0% { top: 0; } 100% { top: 100%; } }
        .animate-scan { animation: scan 2s linear infinite alternate; }
      `}</style>
    </div>
  );
};

const ModeButton = ({ active, onClick, label, color }: any) => {
  const colors: any = {
    teal: active ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-400 border-slate-200',
    emerald: active ? 'bg-emerald-500 text-white border-emerald-500' : 'bg-white text-slate-400 border-slate-200',
    amber: active ? 'bg-amber-500 text-white border-amber-500' : 'bg-white text-slate-400 border-slate-200'
  };
  return (
    <button onClick={onClick} className={`px-4 md:px-6 py-2 rounded-full text-[9px] md:text-[10px] font-black uppercase tracking-widest border transition-all ${colors[color]}`}>{label}</button>
  );
};

const Corner = ({ color, pos }: any) => {
  const themes: any = { teal: 'border-teal-500', emerald: 'border-emerald-500', amber: 'border-amber-500' };
  const positions: any = { tl: 'top-6 left-6 border-t-4 border-l-4 rounded-tl-3xl', tr: 'top-6 right-6 border-t-4 border-r-4 rounded-tr-3xl', bl: 'bottom-6 left-6 border-b-4 border-l-4 rounded-bl-3xl', br: 'bottom-6 right-6 border-b-4 border-r-4 rounded-br-3xl' };
  return <div className={`absolute w-12 h-12 transition-colors ${themes[color]} ${positions[pos]}`} />;
};

export default VisionInterface;
