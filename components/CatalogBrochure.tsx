
import React, { useState, useMemo } from 'react';
import { Product } from '../types';
import { 
  Share2, 
  BookOpen, 
  ChevronRight, 
  MessageSquare, 
  Download, 
  Check, 
  Star, 
  Mail, 
  Printer, 
  X, 
  Layers, 
  Plus,
  ArrowRight,
  FileText,
  Image as ImageIcon
} from 'lucide-react';

interface Props {
  products: Product[];
}

const CatalogBrochure: React.FC<Props> = ({ products }) => {
  const [selectedSpecialty, setSelectedSpecialty] = useState<string>('Plastic Surgery');
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedProductIds, setSelectedProductIds] = useState<Set<string>>(new Set());
  const [showPreviewModal, setShowPreviewModal] = useState(false);

  const specialties = useMemo(() => 
    Array.from(new Set(products.map(p => p.specialty || 'General Surgery'))),
    [products]
  );

  const filteredProducts = products.filter(p => (p.specialty || 'General Surgery') === selectedSpecialty);

  const toggleSelection = (id: string) => {
    const next = new Set(selectedProductIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedProductIds(next);
  };

  const selectedProducts = useMemo(() => 
    products.filter(p => selectedProductIds.has(p.id)),
    [products, selectedProductIds]
  );

  const handleShareWhatsApp = (p?: Product) => {
    const items = p ? [p] : selectedProducts;
    if (items.length === 0) return;

    let text = `*SurgiFlow Digital Catalog - ${selectedSpecialty}*\n\n`;
    items.forEach(item => {
      text += `*${item.name}*\n_${item.description || 'Premium Surgical Instrument'}_\nPrice: $${item.price}\n\n`;
    });
    text += `View full catalog at: surgiflow.ai/c/${selectedSpecialty.toLowerCase().replace(/\s/g, '-')}`;
    
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
  };

  const handleShareEmail = (p?: Product) => {
    const items = p ? [p] : selectedProducts;
    if (items.length === 0) return;

    const subject = `Brochure: Surgical Instruments - ${selectedSpecialty}`;
    let body = `Dear Doctor,\n\nPlease find the details for the requested instruments:\n\n`;
    items.forEach(item => {
      body += `--- ${item.name} ---\n`;
      body += `Category: ${item.category}\n`;
      body += `Description: ${item.description || 'Premium medical grade instrument.'}\n`;
      body += `Unit Price: $${item.price}\n\n`;
    });
    body += `Regards,\nSurgiFlow Manufacturing Team`;

    window.location.href = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  const printCatalog = () => {
    window.print();
  };

  return (
    <div className="space-y-12 animate-in fade-in duration-700 pb-32">
      <header className="flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="text-center md:text-left">
          <h2 className="text-4xl font-black text-slate-900 tracking-tighter">Digital Lookbook <span className="text-emerald-500">2025</span></h2>
          <p className="text-slate-500 font-medium">Premium Glossy Catalog for Professional Inquiries.</p>
        </div>
        <div className="flex flex-col md:flex-row items-center gap-4">
          <div className="flex gap-2 bg-slate-100 p-2 rounded-[2rem] border border-slate-200 shadow-inner">
            {specialties.map(spec => (
              <button
                key={spec}
                onClick={() => {
                  setSelectedSpecialty(spec);
                  setSelectedProductIds(new Set());
                }}
                className={`px-6 py-2.5 rounded-[1.5rem] text-xs font-black uppercase tracking-widest transition-all ${
                  selectedSpecialty === spec 
                  ? 'bg-white text-slate-900 shadow-xl' 
                  : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                {spec}
              </button>
            ))}
          </div>
          <button 
            onClick={() => {
              setSelectionMode(!selectionMode);
              setSelectedProductIds(new Set());
            }}
            className={`px-6 py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all flex items-center gap-2 ${
              selectionMode 
              ? 'bg-rose-100 text-rose-600 border border-rose-200' 
              : 'bg-slate-950 text-white shadow-xl'
            }`}
          >
            {selectionMode ? <X className="w-4 h-4" /> : <Layers className="w-4 h-4" />}
            {selectionMode ? 'Cancel Selection' : 'Custom Portfolio'}
          </button>
        </div>
      </header>

      {/* Glossy Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
        {filteredProducts.map(p => {
          const isSelected = selectedProductIds.has(p.id);
          return (
            <div 
              key={p.id} 
              onClick={() => selectionMode && toggleSelection(p.id)}
              className={`group bg-white rounded-[3.5rem] border overflow-hidden flex flex-col transition-all cursor-pointer relative ${
                isSelected 
                ? 'border-emerald-500 shadow-2xl shadow-emerald-500/10 scale-[1.02] ring-4 ring-emerald-500/5' 
                : 'border-slate-100 shadow-2xl shadow-slate-200/50 hover:-translate-y-2'
              }`}
            >
              {selectionMode && (
                <div className={`absolute top-6 left-6 z-10 w-10 h-10 rounded-full border-4 flex items-center justify-center transition-all ${
                  isSelected ? 'bg-emerald-500 border-emerald-500 text-white' : 'bg-white/20 backdrop-blur-md border-white'
                }`}>
                  {isSelected ? <Check className="w-6 h-6" /> : <Plus className="w-6 h-6 text-white" />}
                </div>
              )}

              <div className="h-64 bg-slate-950 relative overflow-hidden flex items-center justify-center">
                <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/20 to-transparent opacity-50" />
                {p.imageUrl ? (
                  <img src={p.imageUrl} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt={p.name} />
                ) : (
                  <div className="relative text-white flex flex-col items-center p-12">
                    <div className="w-24 h-24 bg-white/10 rounded-full flex items-center justify-center backdrop-blur-md border border-white/20 mb-4 group-hover:scale-110 transition-transform duration-500">
                      <ImageIcon className="w-10 h-10 text-emerald-400" />
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-[0.3em] opacity-50">SurgiFlow Certified</span>
                  </div>
                )}
              </div>

              <div className="p-8 flex-1 flex flex-col">
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-2xl font-black text-slate-900 tracking-tight leading-none flex-1">{p.name}</h3>
                  <div className="flex items-center gap-1 text-amber-500">
                    <Star className="w-4 h-4 fill-current" /> 
                    <span className="text-xs font-black text-slate-900">4.9</span>
                  </div>
                </div>
                
                <p className="text-slate-500 text-sm leading-relaxed font-medium mb-6">
                  {p.description || 'Premium surgical instrument engineered for high-precision tactile feedback and long-term durability.'}
                </p>

                <div className="space-y-2 mb-8">
                  {(p.specs || ['Surgical Grade', 'Autoclavable', 'Lifetime Warranty']).map((s, i) => (
                    <div key={i} className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                      <Check className="w-3 h-3 text-emerald-500" />
                      {s}
                    </div>
                  ))}
                </div>

                <div className="mt-auto pt-6 border-t border-slate-50 flex items-center justify-between">
                  <div className="flex flex-col">
                      <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Unit Value</span>
                      <span className="text-2xl font-black text-slate-900 tracking-tighter">${p.price.toFixed(2)}</span>
                  </div>
                  {!selectionMode && (
                    <div className="flex gap-2">
                      <button 
                        onClick={(e) => { e.stopPropagation(); handleShareWhatsApp(p); }}
                        className="p-4 bg-emerald-500 text-white rounded-2xl hover:bg-emerald-400 shadow-lg shadow-emerald-500/20 transition-all active:scale-90"
                        title="WhatsApp Brochure"
                      >
                        <MessageSquare className="w-5 h-5" />
                      </button>
                      <button 
                        onClick={(e) => { e.stopPropagation(); handleShareEmail(p); }}
                        className="p-4 bg-slate-100 text-slate-600 rounded-2xl hover:bg-slate-200 transition-all active:scale-90"
                        title="Email Specs"
                      >
                        <Mail className="w-5 h-5" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <footer className="bg-slate-950 p-12 rounded-[4rem] text-white flex flex-col md:flex-row items-center justify-between gap-8 relative overflow-hidden shadow-2xl">
         <div className="absolute top-0 right-0 p-20 opacity-5"><Share2 className="w-64 h-64" /></div>
         <div className="relative">
            <h3 className="text-3xl font-black tracking-tight leading-none mb-2">Request Custom Catalog</h3>
            <p className="text-slate-400 text-sm font-medium">Need a specialized brochure for your department? Our AI generates it instantly.</p>
         </div>
         <button 
           onClick={() => {
             window.location.href = "mailto:admin@surgiflow.com?subject=Custom Catalog Request Portfolio";
           }}
           className="relative bg-white text-slate-900 px-10 py-5 rounded-3xl font-black text-xs uppercase tracking-widest shadow-xl hover:scale-105 transition-all active:scale-95 flex flex-col items-center group"
         >
           <span className="group-hover:text-emerald-600 transition-colors">Contact Manufacturing Core</span>
           <span className="text-[9px] mt-1 opacity-40 lowercase font-bold tracking-tight">admin@surgiflow.com</span>
         </button>
      </footer>

      {/* Floating Selection Bar */}
      {selectionMode && selectedProductIds.size > 0 && (
        <div className="fixed bottom-10 left-1/2 -translate-x-1/2 z-[100] w-[95%] max-w-4xl animate-in slide-in-from-bottom-20 duration-500">
          <div className="bg-slate-900 text-white p-4 md:p-6 rounded-[3rem] border border-white/10 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.5)] flex flex-col md:flex-row items-center justify-between gap-6 backdrop-blur-2xl bg-opacity-95">
            <div className="flex items-center gap-6">
              <div className="bg-emerald-500 p-4 rounded-2xl shadow-xl shadow-emerald-500/20">
                <Layers className="w-6 h-6" />
              </div>
              <div>
                <div className="text-xl font-black">{selectedProductIds.size} Instruments Selected</div>
                <div className="text-[10px] text-emerald-400 font-black uppercase tracking-widest">Generating Custom Portfolio</div>
              </div>
            </div>
            
            <div className="flex items-center gap-3 w-full md:w-auto">
              <button 
                onClick={() => setShowPreviewModal(true)}
                className="flex-1 md:flex-none bg-emerald-500 hover:bg-emerald-400 text-white px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-emerald-500/20 transition-all flex items-center justify-center gap-2"
              >
                <FileText className="w-4 h-4" />
                Preview & Share
              </button>
              <button 
                onClick={() => setSelectedProductIds(new Set())}
                className="p-4 bg-white/10 hover:bg-white/20 text-white rounded-2xl transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Brochure Preview Modal */}
      {showPreviewModal && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-4xl h-[90vh] rounded-[3.5rem] shadow-2xl overflow-hidden flex flex-col animate-in zoom-in-95 duration-500 print:h-auto print:max-h-none print:shadow-none">
            <header className="p-8 border-b border-slate-100 flex items-center justify-between print:hidden">
              <div className="flex items-center gap-3">
                <div className="bg-slate-950 p-2 rounded-lg text-white"><BookOpen className="w-5 h-5" /></div>
                <h3 className="text-xl font-black text-slate-900 uppercase tracking-tighter">Generated Portfolio Brochure</h3>
              </div>
              <button onClick={() => setShowPreviewModal(false)} className="p-3 hover:bg-slate-100 rounded-full transition-colors"><X className="w-6 h-6" /></button>
            </header>

            <div id="brochure-print-area" className="flex-1 overflow-y-auto p-12 custom-scrollbar space-y-12 print:overflow-visible print:p-0">
              {/* Brochure Branding */}
              <div className="flex justify-between items-center border-b-2 border-slate-900 pb-12">
                <div className="space-y-2">
                  <div className="flex items-center gap-3">
                    <div className="bg-emerald-600 p-2 rounded-lg"><BookOpen className="w-6 h-6 text-white" /></div>
                    <h1 className="text-4xl font-black tracking-tighter text-slate-900">SurgiFlow <span className="text-emerald-600">Pro</span></h1>
                  </div>
                  <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">Premium Manufacturing Spec Sheet</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Collection</p>
                  <p className="text-2xl font-black text-slate-900 uppercase">{selectedSpecialty}</p>
                </div>
              </div>

              {/* Brochure Main Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                {selectedProducts.map(p => (
                  <div key={p.id} className="border-b border-slate-100 pb-10 flex flex-col gap-6">
                    <div className="h-48 bg-slate-50 rounded-3xl flex items-center justify-center border border-slate-100 overflow-hidden">
                      {p.imageUrl ? (
                        <img src={p.imageUrl} className="w-full h-full object-cover" alt={p.name} />
                      ) : (
                        <ImageIcon className="w-12 h-12 text-slate-200" />
                      )}
                    </div>
                    <div className="space-y-4">
                      <div className="flex justify-between items-start">
                        <h4 className="text-xl font-black text-slate-900 leading-tight">{p.name}</h4>
                        <span className="font-mono font-bold text-emerald-600">${p.price.toFixed(2)}</span>
                      </div>
                      <p className="text-slate-500 text-xs leading-relaxed font-medium">
                        {p.description || 'Professional grade instrument crafted for precision performance. Features advanced ergonomics and high-durability coating.'}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {(p.specs || ['Surgical Grade', '4.5 Inch', 'Elite Finish']).map((s, i) => (
                          <span key={i} className="px-3 py-1 bg-slate-100 text-[8px] font-black uppercase tracking-widest text-slate-500 rounded-lg">
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-20 border-t border-slate-100 text-center">
                <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.3em]">Generated by SurgiFlow Digital Hub • {new Date().toLocaleDateString()}</p>
              </div>
            </div>

            <footer className="p-8 bg-slate-50 border-t border-slate-100 flex flex-col md:flex-row gap-4 print:hidden">
              <div className="flex-1 flex gap-4">
                <button 
                  onClick={() => handleShareWhatsApp()}
                  className="flex-1 py-4 bg-[#25D366] text-white rounded-2xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 shadow-lg shadow-[#25D366]/20"
                >
                  <MessageSquare className="w-5 h-5" />
                  WhatsApp Collection
                </button>
                <button 
                  onClick={() => handleShareEmail()}
                  className="flex-1 py-4 bg-slate-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 shadow-lg"
                >
                  <Mail className="w-5 h-5" />
                  Email Brochure
                </button>
              </div>
              <button 
                onClick={printCatalog}
                className="py-4 px-8 bg-white border border-slate-200 text-slate-900 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-slate-50 transition-all"
              >
                <Printer className="w-5 h-5" />
                Print PDF
              </button>
            </footer>
          </div>
        </div>
      )}

      <style>{`
        @media print {
          body * { visibility: hidden; }
          #brochure-print-area, #brochure-print-area * { visibility: visible; }
          #brochure-print-area { 
            position: absolute; 
            left: 0; 
            top: 0; 
            width: 100%; 
            padding: 40px;
          }
        }
      `}</style>
    </div>
  );
};

export default CatalogBrochure;
