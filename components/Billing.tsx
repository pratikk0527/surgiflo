
import React, { useState, useMemo, useEffect } from 'react';
import { Product, Transaction } from '../types';
import { 
  Search, 
  ShoppingCart, 
  X,
  Plus,
  Minus,
  ChevronUp,
  CreditCard,
  CheckCircle2,
  Box,
  Package,
  User,
  Building2,
  Edit3,
  Navigation,
  ExternalLink,
  AlertCircle
} from 'lucide-react';

interface Props {
  products: Product[];
  transactions: Transaction[];
  onSave: (tx: Transaction) => void;
  isOnline: boolean;
  onSync: () => void;
  preselectedProduct?: Product | null;
  onClearPreselected?: () => void;
  onLocate?: (id: string) => void;
}

const GST_RATE = 0.12;

const Billing: React.FC<Props> = ({ products, onSave, isOnline, preselectedProduct, onClearPreselected, onLocate }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [cart, setCart] = useState<{product: Product, quantity: number}[]>([]);
  const [customer, setCustomer] = useState('');
  const [customerGst, setCustomerGst] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isManifestOpen, setIsManifestOpen] = useState(false);

  // Blinkit-style category filter
  const [activeCategory, setActiveCategory] = useState('All');
  const categories = useMemo(() => ['All', ...Array.from(new Set(products.map(p => p.category)))], [products]);

  // Handle cross-module preselection
  useEffect(() => {
    if (preselectedProduct) {
      if (preselectedProduct.stock > 0) {
        updateCart(preselectedProduct, 1);
        setIsManifestOpen(true); // Open manifest immediately if pushed from Hub
      }
      if (onClearPreselected) onClearPreselected();
    }
  }, [preselectedProduct, onClearPreselected]);

  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const query = searchTerm.toLowerCase();
      const matchesSearch = p.name.toLowerCase().includes(query) || 
                            p.sku.toLowerCase().includes(query) ||
                            (p.warehouseIdentity && p.warehouseIdentity.toLowerCase().includes(query));
      const matchesCat = activeCategory === 'All' || p.category === activeCategory;
      return matchesSearch && matchesCat;
    });
  }, [products, searchTerm, activeCategory]);

  const updateCart = (product: Product, delta: number) => {
    // Hard restriction: Out of stock check
    if (product.stock <= 0 && delta > 0) return;

    setCart(prev => {
      const existing = prev.find(item => item.product.id === product.id);
      if (existing) {
        const newQty = existing.quantity + delta;
        // Hard restriction: Max available stock check
        if (delta > 0 && newQty > product.stock) return prev;
        
        if (newQty <= 0) return prev.filter(item => item.product.id !== product.id);
        return prev.map(item => item.product.id === product.id ? { ...item, quantity: newQty } : item);
      }
      if (delta > 0) return [...prev, { product, quantity: delta }];
      return prev;
    });
  };

  const removeFromCart = (productId: string) => {
    setCart(prev => prev.filter(item => item.product.id !== productId));
  };

  const getItemQty = (id: string) => cart.find(i => i.product.id === id)?.quantity || 0;
  const subtotal = cart.reduce((acc, item) => acc + (item.product.price * item.quantity), 0);
  const gstAmount = subtotal * GST_RATE;
  const total = subtotal + gstAmount;

  const handleFinalize = () => {
    if (cart.length === 0) return;
    setIsProcessing(true);
    setTimeout(() => {
      const newTx: Transaction = {
        id: `INV-${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
        items: cart.map(item => ({ ...item })),
        subtotal,
        gstAmount,
        total,
        customerName: customer || 'Authorized Professional',
        customerGst: customerGst || undefined,
        timestamp: new Date().toISOString(),
        synced: isOnline 
      };
      onSave(newTx);
      setCart([]);
      setCustomer('');
      setCustomerGst('');
      setIsProcessing(false);
      setIsManifestOpen(false);
    }, 1200);
  };

  return (
    <div className="min-h-[85vh] flex flex-col -m-8 p-8 bg-slate-50/50">
      <div className="sticky top-0 z-40 bg-slate-50/50 backdrop-blur-md pb-4 pt-2">
        <div className="relative group max-w-3xl mx-auto">
          <div className="absolute left-5 top-1/2 -translate-y-1/2">
            <Search className="w-5 h-5 text-slate-400" />
          </div>
          <input 
            type="text" 
            placeholder="Search instruments or WDID tags..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-white border border-slate-200 rounded-2xl py-4 pl-14 pr-12 shadow-sm outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/5 transition-all font-bold"
          />
          {searchTerm && (
            <button onClick={() => setSearchTerm('')} className="absolute right-4 top-1/2 -translate-y-1/2 p-1.5 bg-slate-100 rounded-full text-slate-400 hover:bg-slate-200 transition-colors">
              <X size={14} />
            </button>
          )}
        </div>

        <div className="flex gap-2 overflow-x-auto no-scrollbar py-4 max-w-3xl mx-auto">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-5 py-2 rounded-full text-[10px] font-black uppercase tracking-widest transition-all border shrink-0 ${
                activeCategory === cat ? 'bg-emerald-600 border-emerald-600 text-white shadow-md' : 'bg-white border-slate-200 text-slate-500 hover:border-emerald-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 pb-32 max-w-7xl mx-auto w-full">
        {filteredProducts.map(p => {
          const qty = getItemQty(p.id);
          const isOutOfStock = p.stock <= 0;
          const isLowStock = p.stock > 0 && p.stock < 10;

          return (
            <div key={p.id} className={`bg-white rounded-3xl p-3 border shadow-sm flex flex-col group hover:shadow-md transition-shadow h-full text-left ${isOutOfStock ? 'opacity-70 border-rose-50' : 'border-slate-100'}`}>
              <div className="aspect-square bg-slate-50 rounded-2xl mb-3 relative overflow-hidden flex items-center justify-center border border-slate-100/50">
                 {p.imageUrl ? (
                   <img src={p.imageUrl} className={`w-full h-full object-cover ${isOutOfStock ? 'grayscale' : ''}`} />
                 ) : (
                   <Box className={`w-8 h-8 ${isOutOfStock ? 'text-rose-200' : 'text-slate-200'}`} />
                 )}
                 <div className={`absolute top-2 right-2 px-2 py-0.5 rounded-lg text-[8px] font-black uppercase border ${
                   isOutOfStock ? 'bg-rose-500 text-white border-rose-600' : 'bg-white/90 backdrop-blur text-slate-400 border-slate-100'
                 }`}>
                   {isOutOfStock ? 'Empty' : p.stock}
                 </div>
                 {isOutOfStock && (
                   <div className="absolute inset-0 bg-rose-500/10 flex items-center justify-center">
                     <div className="bg-rose-600 text-white px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest rotate-[-10deg] shadow-lg">
                       Sold Out
                     </div>
                   </div>
                 )}
              </div>
              
              <div className="flex-1 flex flex-col px-1">
                 <h4 className={`text-[11px] font-black leading-tight mb-1 truncate ${isOutOfStock ? 'text-slate-400' : 'text-slate-900'}`}>{p.name}</h4>
                 <div className="flex items-center justify-between mb-3">
                    <p className="text-[8px] font-bold text-slate-400 uppercase tracking-tight truncate">SKU: {p.sku.split('-').pop()}</p>
                    <button 
                      onClick={() => onLocate?.(p.id)}
                      className="p-1 text-slate-300 hover:text-emerald-500 transition-colors"
                      title="Locate in Warehouse"
                    >
                      <Navigation size={12} />
                    </button>
                 </div>
                 
                 {isLowStock && !isOutOfStock && (
                   <div className="mb-2 flex items-center gap-1 text-rose-500">
                     <AlertCircle size={10} />
                     <span className="text-[7px] font-black uppercase tracking-widest">Only {p.stock} left</span>
                   </div>
                 )}

                 <div className="mt-auto flex items-center justify-between gap-2">
                    <span className={`text-xs font-black ${isOutOfStock ? 'text-slate-300' : 'text-slate-900'}`}>${p.price.toFixed(0)}</span>
                    
                    {qty > 0 ? (
                      <div className="bg-emerald-600 text-white flex items-center rounded-xl overflow-hidden shadow-lg shadow-emerald-600/20 w-20 justify-between">
                         <button onClick={() => updateCart(p, -1)} className="p-1.5 hover:bg-black/10 transition-colors"><Minus size={12} /></button>
                         <span className="font-black text-[10px]">{qty}</span>
                         <button 
                           onClick={() => updateCart(p, 1)} 
                           disabled={qty >= p.stock}
                           className={`p-1.5 hover:bg-black/10 transition-colors ${qty >= p.stock ? 'opacity-30 cursor-not-allowed' : ''}`}
                         >
                           <Plus size={12} />
                         </button>
                      </div>
                    ) : (
                      <button 
                        onClick={() => updateCart(p, 1)}
                        disabled={isOutOfStock}
                        className={`px-4 py-1.5 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all shadow-sm border ${
                          isOutOfStock 
                          ? 'bg-slate-50 border-slate-200 text-slate-300 cursor-not-allowed' 
                          : 'bg-white text-emerald-600 border-emerald-100 hover:bg-emerald-600 hover:text-white'
                        }`}
                      >
                        {isOutOfStock ? 'OUT' : 'ADD'}
                      </button>
                    )}
                 </div>
              </div>
            </div>
          );
        })}
      </div>

      {cart.length > 0 && !isManifestOpen && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 w-[90%] max-w-lg z-50 animate-in slide-in-from-bottom-10">
           <button 
             onClick={() => setIsManifestOpen(true)}
             className="w-full bg-emerald-600 text-white p-4 rounded-3xl shadow-[0_15px_30px_-5px_rgba(16,185,129,0.4)] flex items-center justify-between group active:scale-95 transition-all"
           >
              <div className="flex items-center gap-4 pl-2">
                 <div className="relative">
                   <ShoppingCart className="w-5 h-5" />
                   <span className="absolute -top-2 -right-2 bg-white text-emerald-600 text-[8px] font-black w-4 h-4 rounded-full flex items-center justify-center">
                     {cart.length}
                   </span>
                 </div>
                 <div className="text-left">
                    <p className="text-[10px] font-black uppercase tracking-widest opacity-80 text-left leading-none">Total Value</p>
                    <p className="text-lg font-black tracking-tight">${total.toFixed(2)}</p>
                 </div>
              </div>
              <div className="flex items-center gap-2 pr-2">
                 <span className="text-[10px] font-black uppercase tracking-widest">Review Manifest</span>
                 <ChevronUp className="w-4 h-4 group-hover:-translate-y-0.5 transition-transform" />
              </div>
           </button>
        </div>
      )}

      {isManifestOpen && (
        <div className="fixed inset-0 z-[150] flex items-end justify-center">
           <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300" onClick={() => setIsManifestOpen(false)} />
           <div className="relative bg-white w-full max-w-2xl h-[85vh] rounded-t-[3rem] shadow-2xl flex flex-col animate-in slide-in-from-bottom-full duration-500 overflow-hidden">
              <header className="p-6 md:p-8 border-b border-slate-100 flex items-center justify-between shrink-0 bg-slate-50">
                 <div className="flex items-center gap-3 text-left">
                    <div className="bg-emerald-100 p-2 rounded-xl text-emerald-600"><CheckCircle2 size={20} /></div>
                    <div>
                       <h3 className="text-xl font-black text-slate-900 tracking-tighter">Review Dispatch</h3>
                       <p className="text-[9px] font-black uppercase text-slate-400 tracking-widest">Digital Sign-off Required</p>
                    </div>
                 </div>
                 <button onClick={() => setIsManifestOpen(false)} className="p-3 bg-white border border-slate-200 rounded-full hover:bg-slate-100 text-slate-400"><X size={20} /></button>
              </header>

              <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
                 <div className="space-y-3">
                    {cart.map(item => (
                      <div key={item.product.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100 text-left">
                         <div className="flex items-center gap-3 min-w-0 flex-1">
                            <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center border border-slate-100 shadow-sm shrink-0">
                               <Package className="w-5 h-5 text-slate-300" />
                            </div>
                            <div className="flex-1 min-w-0">
                               <h4 className="text-[13px] font-black text-slate-900 leading-none truncate">{item.product.name}</h4>
                               <div className="flex items-center gap-2 mt-1">
                                  <p className="text-[9px] font-bold text-slate-400 uppercase tracking-tight">${item.product.price} / unit</p>
                                  <button 
                                    onClick={() => onLocate?.(item.product.id)}
                                    className="p-1 bg-white border border-slate-200 rounded-lg text-slate-300 hover:text-emerald-500 hover:border-emerald-100 transition-all flex items-center gap-1 px-1.5"
                                    title="View Warehouse Coordinates"
                                  >
                                    <Navigation size={8} /> <span className="text-[7px] font-black uppercase tracking-widest">Radar</span>
                                  </button>
                               </div>
                            </div>
                         </div>
                         <div className="flex items-center gap-4 ml-4">
                            <div className="flex items-center bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
                               <button 
                                 onClick={() => updateCart(item.product, -1)}
                                 className="p-1.5 hover:bg-slate-50 text-slate-400 border-r border-slate-100 transition-colors"
                               >
                                  <Minus size={12} />
                               </button>
                               <span className="px-3 font-black text-[11px] text-slate-900 min-w-[28px] text-center">
                                  {item.quantity}
                               </span>
                               <button 
                                 onClick={() => updateCart(item.product, 1)}
                                 disabled={item.quantity >= item.product.stock}
                                 className={`p-1.5 hover:bg-slate-50 text-slate-400 border-l border-slate-100 transition-colors ${item.quantity >= item.product.stock ? 'opacity-20 cursor-not-allowed' : ''}`}
                               >
                                  <Plus size={12} />
                               </button>
                            </div>

                            <div className="text-[13px] font-black text-slate-900 w-16 text-right">
                               ${(item.product.price * item.quantity).toFixed(2)}
                            </div>
                            <button 
                              onClick={() => removeFromCart(item.product.id)}
                              className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-all"
                            >
                               <X size={18} />
                            </button>
                         </div>
                      </div>
                    ))}
                 </div>

                 <div className="bg-slate-950 p-6 rounded-3xl text-white space-y-4 text-left">
                    <h5 className="text-[9px] font-black uppercase text-slate-500 tracking-widest">Recipient Details</h5>
                    <div className="grid grid-cols-1 gap-3">
                       <div className="relative">
                          <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600" />
                          <input 
                            placeholder="Doctor / Professional Name" 
                            value={customer}
                            onChange={e => setCustomer(e.target.value)}
                            className="w-full bg-white/5 border border-white/10 rounded-xl py-3.5 pl-12 pr-4 text-xs font-bold outline-none focus:border-emerald-500" 
                          />
                       </div>
                       <div className="relative">
                          <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600" />
                          <input 
                            placeholder="GSTIN (Optional)" 
                            value={customerGst}
                            onChange={e => setCustomerGst(e.target.value.toUpperCase())}
                            className="w-full bg-white/5 border border-white/10 rounded-xl py-3.5 pl-12 pr-4 text-xs font-bold uppercase outline-none focus:border-emerald-500" 
                          />
                       </div>
                    </div>
                 </div>
              </div>

              <footer className="p-6 border-t bg-slate-50 space-y-4 shrink-0">
                 <div className="flex justify-between items-end px-2">
                    <div className="space-y-0.5 text-left">
                       <p className="text-[9px] font-black uppercase text-slate-400 tracking-widest">Grand Total</p>
                       <p className="text-3xl font-black text-slate-900 tracking-tighter">${total.toFixed(2)}</p>
                    </div>
                    <div className="text-right">
                       <p className="text-[8px] font-bold text-slate-500 uppercase">GST (12%): ${gstAmount.toFixed(2)}</p>
                    </div>
                 </div>
                 <button 
                   onClick={handleFinalize}
                   disabled={isProcessing}
                   className="w-full py-5 bg-emerald-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 shadow-xl active:scale-95 transition-all disabled:opacity-50"
                 >
                    {isProcessing ? (
                      <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                    ) : (
                      <><CreditCard size={18} /> Finalize Manifest</>
                    )}
                 </button>
              </footer>
           </div>
        </div>
      )}
    </div>
  );
};

export default Billing;
