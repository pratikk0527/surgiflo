
import React, { useState, useMemo } from 'react';
import { Product, Quotation } from '../types';
import {
  FileText,
  Search,
  Plus,
  Trash2,
  Printer,
  Save,
  X,
  CheckCircle2,
  Package,
  PlusCircle,
  MinusCircle,
  ArrowRight,
  ChevronDown
} from 'lucide-react';

interface Props {
  products: Product[];
  quotations: Quotation[];
  onSave: (q: Quotation) => void;
}

const Quotations: React.FC<Props> = ({ products, quotations, onSave }) => {
  const [activeTab, setActiveTab] = useState<'BUILDER' | 'ARCHIVE'>('BUILDER');
  const [setName, setSetName] = useState('');
  const [cart, setCart] = useState<{ product: Product, quantity: number }[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [previewQuote, setPreviewQuote] = useState<Quotation | null>(null);

  const filteredProducts = useMemo(() =>
    products.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase())),
    [products, searchTerm]
  );

  const total = useMemo(() =>
    cart.reduce((acc, item) => acc + (item.product.price * item.quantity), 0),
    [cart]
  );

  const addToCart = (p: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.product.id === p.id);
      if (existing) return prev.map(item => item.product.id === p.id ? { ...item, quantity: item.quantity + 1 } : item);
      return [...prev, { product: p, quantity: 1 }];
    });
  };

  const updateQty = (id: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.product.id === id) return { ...item, quantity: Math.max(1, item.quantity + delta) };
      return item;
    }));
  };

  const removeFromCart = (id: string) => {
    setCart(prev => prev.filter(i => i.product.id !== id));
  };

  const handleSave = () => {
    if (!setName || cart.length === 0) return;
    const q: Quotation = {
      id: `QUO-${Math.random().toString(36).substr(2, 6).toUpperCase()}`,
      setName,
      items: cart.map(i => ({ ...i })),
      total,
      createdAt: new Date().toISOString(),
      validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
    };
    onSave(q);
    setCart([]);
    setSetName('');
    setActiveTab('ARCHIVE');
  };

  return (
    <div className="space-y-6 md:space-y-8 animate-in fade-in duration-500 pb-24 md:pb-20">
      <header className="flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="text-center md:text-left">
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">Proposal Hub</h2>
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Custom Instrument Set Quotations</p>
        </div>
        <div className="flex bg-slate-100 p-1 rounded-2xl border border-slate-200 shadow-inner w-full md:w-auto">
          <button
            onClick={() => setActiveTab('BUILDER')}
            className={`flex-1 md:flex-none px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'BUILDER' ? 'bg-white text-slate-900 shadow-md' : 'text-slate-400 hover:text-slate-600'
              }`}
          >
            Create
          </button>
          <button
            onClick={() => setActiveTab('ARCHIVE')}
            className={`flex-1 md:flex-none px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'ARCHIVE' ? 'bg-white text-slate-900 shadow-md' : 'text-slate-400 hover:text-slate-600'
              }`}
          >
            Archive
          </button>
        </div>
      </header>

      {activeTab === 'BUILDER' && (
        <div className="flex flex-col lg:grid lg:grid-cols-12 gap-6 md:gap-8">
          <div className="lg:col-span-7 space-y-6 order-2 lg:order-1">
            <div className="bg-white p-6 md:p-8 rounded-[2rem] md:rounded-[3rem] border border-slate-100 shadow-sm space-y-6 md:space-y-8">
              <div className="space-y-2 text-left">
                <label className="text-[10px] font-black uppercase text-slate-400 ml-4 tracking-[0.2em]">Proposal Project Name</label>
                <input
                  placeholder="e.g. Major Basic Plastic Set (v1)"
                  value={setName}
                  onChange={(e) => setSetName(e.target.value)}
                  className="w-full bg-slate-50 border-0 rounded-2xl p-4 md:p-5 text-lg md:text-xl font-black outline-none focus:ring-4 focus:ring-emerald-500/5 transition-all"
                />
              </div>

              <div className="space-y-4 text-left">
                <div className="relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                  <input
                    placeholder="Search master catalog..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full bg-slate-50 border-0 rounded-2xl py-3.5 md:py-4 pl-12 pr-4 text-sm font-bold outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[400px] lg:max-h-[500px] overflow-y-auto custom-scrollbar p-1">
                  {filteredProducts.map(p => (
                    <button
                      key={p.id}
                      onClick={() => addToCart(p)}
                      className="flex items-center gap-3 p-3 md:p-4 bg-white border border-slate-100 rounded-2xl hover:border-emerald-500 hover:shadow-lg transition-all text-left group active:scale-95"
                    >
                      <div className="bg-slate-50 p-2 rounded-lg shrink-0"><Package size={16} className="text-slate-400" /></div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-black text-slate-900 truncate leading-tight">{p.name}</p>
                        <p className="text-[9px] font-bold text-slate-400 mt-0.5 uppercase tracking-widest">${p.price}</p>
                      </div>
                      <PlusCircle className="text-slate-200 group-hover:text-emerald-500 shrink-0" size={18} />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 order-1 lg:order-2">
            <div className="bg-slate-950 p-6 md:p-8 rounded-[2rem] md:rounded-[3rem] text-white shadow-2xl flex flex-col min-h-[400px] lg:h-full lg:min-h-[500px]">
              <h3 className="text-lg md:text-xl font-black mb-6 flex items-center gap-3">
                <FileText className="text-emerald-500" /> Draft Configuration
              </h3>

              <div className="flex-1 space-y-3 overflow-y-auto custom-scrollbar mb-6 md:mb-8 pr-2">
                {cart.map(item => (
                  <div key={item.product.id} className="bg-white/5 border border-white/10 p-4 rounded-2xl flex items-center justify-between group">
                    <div className="min-w-0 flex-1 text-left">
                      <p className="text-[11px] font-black truncate leading-tight">{item.product.name}</p>
                      <p className="text-[9px] font-black text-slate-500 uppercase tracking-tighter mt-1">${item.product.price} / UNIT</p>
                    </div>
                    <div className="flex items-center gap-2 md:gap-3 ml-4">
                      <div className="flex items-center bg-white/10 rounded-lg overflow-hidden border border-white/10">
                        <button onClick={() => updateQty(item.product.id, -1)} className="p-1.5 hover:bg-white/10"><MinusCircle size={14} /></button>
                        <span className="px-2 font-black text-[10px] min-w-[20px] text-center">{item.quantity}</span>
                        <button onClick={() => updateQty(item.product.id, 1)} className="p-1.5 hover:bg-white/10"><PlusCircle size={14} /></button>
                      </div>
                      <button onClick={() => removeFromCart(item.product.id)} className="p-1.5 text-slate-600 hover:text-rose-500 transition-colors"><Trash2 size={16} /></button>
                    </div>
                  </div>
                ))}
                {cart.length === 0 && (
                  <div className="h-full flex flex-col items-center justify-center opacity-20 py-16 md:py-20">
                    <Package size={40} />
                    <p className="text-[10px] font-black uppercase tracking-widest mt-4">Empty Workspace</p>
                  </div>
                )}
              </div>

              <div className="pt-6 border-t border-white/10 space-y-4 md:space-y-6 shrink-0">
                <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                  <div className="text-center sm:text-left">
                    <p className="text-[9px] font-black uppercase text-slate-500 tracking-widest">Estimated Value</p>
                    <p className="text-2xl md:text-3xl font-black tracking-tighter">${total.toLocaleString()}</p>
                  </div>
                  <button
                    disabled={!setName || cart.length === 0}
                    onClick={handleSave}
                    className="w-full sm:w-auto px-8 py-4 bg-emerald-500 hover:bg-emerald-400 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-emerald-500/10 active:scale-95 transition-all disabled:opacity-30 flex items-center justify-center gap-2"
                  >
                    <Save size={16} /> Save Set
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'ARCHIVE' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          {quotations.map(q => (
            <div key={q.id} className="bg-white p-6 md:p-8 rounded-[2rem] md:rounded-[3rem] border border-slate-100 shadow-sm flex flex-col group hover:border-emerald-300 transition-all relative overflow-hidden active:scale-[0.98]">
              <div className="flex justify-between items-start mb-6">
                <div className="p-3 md:p-4 bg-slate-50 rounded-2xl text-slate-400 group-hover:text-emerald-500 transition-colors"><FileText size={20} /></div>
                <div className="text-right">
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{q.id}</p>
                  <p className="text-[8px] font-black text-emerald-500 uppercase tracking-tight">Valid: {new Date(q.validUntil).toLocaleDateString()}</p>
                </div>
              </div>
              <h3 className="text-lg md:text-xl font-black text-slate-900 tracking-tight leading-tight mb-2 truncate text-left">{q.setName}</h3>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-8 text-left">{q.items.length} Component Set</p>

              <div className="mt-auto flex items-end justify-between">
                <div className="text-2xl font-black text-slate-900 tracking-tighter">${q.total.toLocaleString()}</div>
                <button
                  onClick={() => setPreviewQuote(q)}
                  className="p-3 md:p-4 bg-slate-50 rounded-2xl hover:bg-slate-100 transition-all text-slate-400 hover:text-emerald-600"
                >
                  <Printer size={20} />
                </button>
              </div>
            </div>
          ))}
          {quotations.length === 0 && (
            <div className="col-span-full py-20 md:py-32 bg-slate-50 rounded-[2.5rem] md:rounded-[4rem] text-center border-2 border-dashed border-slate-200">
              <FileText size={40} className="mx-auto text-slate-200 mb-6" />
              <h3 className="text-lg md:text-xl font-black text-slate-900">No proposals created yet</h3>
              <p className="text-slate-400 text-[10px] mt-2 uppercase tracking-widest font-black">Archive is empty</p>
            </div>
          )}
        </div>
      )}

      {/* Quote Preview Modal (Optimized for Mobile) */}
      {previewQuote && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-0 md:p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-white w-full h-full md:max-w-4xl md:h-[90vh] md:rounded-[4rem] shadow-2xl flex flex-col animate-in zoom-in-95 duration-500 overflow-hidden">
            <header className="p-6 md:p-8 border-b border-slate-100 flex items-center justify-between print:hidden shrink-0">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="text-emerald-500" />
                <h3 className="text-lg md:text-xl font-black text-slate-900 uppercase tracking-tighter">Proposal Preview</h3>
              </div>
              <button onClick={() => setPreviewQuote(null)} className="p-3 bg-slate-50 rounded-full"><X size={20} /></button>
            </header>
            <div id="quotation-doc" className="flex-1 overflow-y-auto p-6 md:p-12 custom-scrollbar space-y-8 md:space-y-12 bg-white text-slate-900">
              <div className="flex flex-col md:flex-row justify-between items-start border-b-2 border-slate-900 pb-8 md:pb-12 gap-8">
                <div className="space-y-4 text-left">
                  <h1 className="text-3xl md:text-4xl font-black tracking-tighter uppercase">SurgiFlow <span className="text-emerald-500">Core</span></h1>
                  <div className="text-[9px] md:text-[10px] font-bold text-slate-500 uppercase leading-relaxed">
                    Precision Surgical Manufacturing Hub<br />
                    Industrial Zone Alpha-4<br />
                    System ID: SF-PROPOSAL-{previewQuote.id.split('-')[1]}
                  </div>
                </div>
                <div className="text-left md:text-right space-y-1 md:space-y-2">
                  <p className="text-4xl md:text-5xl font-black tracking-tighter">QUOTE</p>
                  <p className="text-[10px] md:text-xs font-black uppercase text-slate-400 tracking-widest">Generated {new Date(previewQuote.createdAt).toLocaleDateString()}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12">
                <div className="text-left">
                  <p className="text-[9px] font-black uppercase text-slate-400 tracking-widest mb-2">Proposal For</p>
                  <p className="text-xl md:text-2xl font-black tracking-tight">{previewQuote.setName}</p>
                  <p className="text-[11px] font-bold text-slate-500 mt-1 italic">Exclusive Manufacturing Proposal</p>
                </div>
                <div className="text-left md:text-right">
                  <p className="text-[9px] font-black uppercase text-slate-400 tracking-widest mb-2">Validity Horizon</p>
                  <p className="text-lg md:text-xl font-black">Until {new Date(previewQuote.validUntil).toLocaleDateString()}</p>
                  <p className="text-[10px] font-bold text-emerald-600 mt-1 uppercase">SME-Preferred Pricing Active</p>
                </div>
              </div>

              <div className="space-y-6">
                <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-[0.3em] border-b border-slate-100 pb-2 text-left">Component Specifications</h4>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[500px]">
                    <thead>
                      <tr className="text-left text-[10px] font-black uppercase tracking-widest text-slate-400">
                        <th className="pb-4">Instrument / SKU</th>
                        <th className="pb-4 text-center">Qty</th>
                        <th className="pb-4 text-right">Unit Price</th>
                        <th className="pb-4 text-right">Line Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {previewQuote.items.map((item, i) => (
                        <tr key={i} className="text-sm">
                          <td className="py-4 text-left">
                            <div className="font-black text-slate-900">{item.product.name}</div>
                            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">{item.product.sku}</div>
                          </td>
                          <td className="py-4 text-center font-black">{item.quantity}</td>
                          <td className="py-4 text-right font-bold text-slate-500">${item.product.price.toFixed(2)}</td>
                          <td className="py-4 text-right font-black text-slate-900">${(item.product.price * item.quantity).toFixed(2)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="pt-8 md:pt-12 border-t-2 border-slate-900 flex justify-end">
                <div className="w-full max-w-xs space-y-4">
                  <div className="flex justify-between items-center text-[10px] font-black uppercase text-slate-400 tracking-widest">
                    <span>Subtotal</span>
                    <span>${previewQuote.total.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-center border-t-2 border-slate-100 pt-4">
                    <span className="text-[10px] font-black uppercase tracking-widest">Proposal Total</span>
                    <span className="text-3xl md:text-4xl font-black tracking-tighter">${previewQuote.total.toLocaleString()}</span>
                  </div>
                </div>
              </div>

              <div className="pt-16 md:pt-20 text-[8px] font-black text-slate-400 uppercase tracking-[0.5em] text-center">
                Authorized Surgical SME Document • SurgiFlow Manufacturing Protocol
              </div>
            </div>
            <footer className="p-6 md:p-8 bg-slate-50 border-t border-slate-100 flex flex-col md:flex-row justify-end gap-3 shrink-0 print:hidden">
              <button
                onClick={() => window.print()}
                className="w-full md:flex-1 py-4 md:py-5 bg-slate-900 text-white rounded-2xl md:rounded-3xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 shadow-xl active:scale-95 transition-all"
              >
                <Printer size={18} /> Print Document
              </button>
              <button onClick={() => setPreviewQuote(null)} className="w-full md:px-10 py-4 md:py-5 bg-slate-100 text-slate-900 rounded-2xl md:rounded-3xl font-black text-xs uppercase tracking-widest active:scale-95 transition-all">Close</button>
            </footer>
          </div>
        </div>
      )}

      <style>{`
        @media print {
          body * { visibility: hidden; }
          #quotation-doc, #quotation-doc * { visibility: visible; }
          #quotation-doc { 
            position: absolute; 
            left: 0; 
            top: 0; 
            width: 100%; 
            height: auto;
            padding: 40px;
          }
        }
      `}</style>
    </div>
  );
};

export default Quotations;
