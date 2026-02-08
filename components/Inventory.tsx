
import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Product, PricePoint, WarehouseLocation } from '../types';
import {
  Search,
  Plus,
  CheckSquare,
  Square,
  Zap,
  Package,
  X,
  Layers,
  Eye,
  MapPin,
  Factory,
  Navigation,
  QrCode,
  ArrowRight,
  ChevronRight,
  Info,
  Grid,
  Hash,
  Image as ImageIcon,
  MoreVertical,
  TriangleAlert,
  ShoppingCart
} from 'lucide-react';

interface Props {
  products: Product[];
  onUpdate: (p: Product) => void;
  autoLocateProductId?: string | null;
  onClearLocate?: () => void;
  onTerminalPush?: (p: Product) => void;
}

const Inventory: React.FC<Props> = ({ products, onUpdate, autoLocateProductId, onClearLocate, onTerminalPush }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [specialtyFilter, setSpecialtyFilter] = useState('All');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [detailsProduct, setDetailsProduct] = useState<Product | null>(null);
  const [isNewModalOpen, setIsNewModalOpen] = useState(false);
  const [locatingProduct, setLocatingProduct] = useState<Product | null>(null);

  const [newProductForm, setNewProductForm] = useState({
    name: '',
    category: '',
    specialty: '',
    stock: 0,
    safetyStock: 20,
    price: 0,
    sku: '',
    warehouseLocation: { aisle: 'A', rack: '01', shelf: '01', bin: '01' } as WarehouseLocation
  });

  // Handle auto-locate requests from Global App level
  useEffect(() => {
    if (autoLocateProductId) {
      const p = products.find(prod => prod.id === autoLocateProductId);
      if (p) {
        setLocatingProduct(p);
        if (onClearLocate) onClearLocate();
      }
    }
  }, [autoLocateProductId, products, onClearLocate]);

  const filtered = useMemo(() => {
    return products.filter(p => {
      const query = searchTerm.toLowerCase();
      const matchesSearch = p.name.toLowerCase().includes(query) ||
        p.sku.toLowerCase().includes(query) ||
        (p.warehouseIdentity && p.warehouseIdentity.toLowerCase().includes(query));
      const matchesCat = categoryFilter === 'All' || p.category === categoryFilter;
      const matchesSpec = specialtyFilter === 'All' || (p.specialty || 'General Surgery') === specialtyFilter;
      return matchesSearch && matchesCat && matchesSpec;
    });
  }, [products, searchTerm, categoryFilter, specialtyFilter]);

  const toggleSelect = (id: string) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(id)) newSelected.delete(id);
    else newSelected.add(id);
    setSelectedIds(newSelected);
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === filtered.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filtered.map(p => p.id)));
    }
  };

  const handleCreateProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const id = `SF-${Math.random().toString(36).substr(2, 5).toUpperCase()}`;
    const loc = newProductForm.warehouseLocation;
    const warehouseIdentity = `WH-${loc.aisle}${loc.rack}-${loc.shelf}${loc.bin}-${id.split('-')[1]}`;

    const product: Product = {
      ...newProductForm,
      id,
      warehouseIdentity,
      lastUpdated: new Date().toISOString(),
      minimum_threshold: newProductForm.safetyStock,
      stock_status: 'IN_STOCK',
      priceHistory: [{ price: newProductForm.price, timestamp: new Date().toISOString() }],
      velocity: 1.0,
      batches: [{
        id: `BATCH-${new Date().getFullYear()}-001`,
        productId: id,
        mfgDate: new Date().toISOString().split('T')[0],
        quantity: newProductForm.stock,
        location: `${loc.aisle}-${loc.rack}-${loc.shelf}-${loc.bin}`,
        stage: 'PACKED' as const,
        qcHistory: []
      }]
    };
    onUpdate(product);
    setIsNewModalOpen(false);
  };

  const getWDID = (p: Product) => {
    if (p.warehouseIdentity) return p.warehouseIdentity;
    const loc = p.warehouseLocation;
    return `WH-${loc.aisle}${loc.rack}-${loc.shelf}${loc.bin}-${p.id.split('-')[1]}`;
  };

  return (
    <div className="space-y-6 relative pb-20 md:pb-32">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="text-left">
          <h2 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">Supply Hub Registry</h2>
          <p className="text-slate-500 font-medium text-xs md:text-sm">Precision tracking for {products.length} surgical assets.</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setIsNewModalOpen(true)}
            className="flex-1 sm:flex-none bg-teal-600 text-white px-6 py-3 md:py-4 rounded-2xl flex items-center justify-center gap-2 font-black text-xs md:text-sm uppercase tracking-widest hover:bg-teal-700 transition-all shadow-xl shadow-teal-600/20"
          >
            <Plus className="w-5 h-5" />
            Stock Inbound
          </button>
        </div>
      </header>

      <div className="flex flex-col md:flex-row gap-3 items-center">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            placeholder="Search SKU, Name or WDID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-3.5 md:py-4 bg-white border border-slate-200 rounded-2xl outline-none shadow-sm text-sm md:text-lg font-medium"
          />
        </div>
      </div>

      {/* Mobile Card View */}
      <div className="grid grid-cols-1 gap-4 md:hidden">
        {filtered.map(p => {
          const isCritical = p.stock_status !== 'IN_STOCK';
          const wdid = getWDID(p);
          return (
            <div
              key={p.id}
              className={`p-5 rounded-[2rem] border shadow-sm flex flex-col gap-4 relative active:scale-95 transition-all ${isCritical ? 'bg-rose-50 border-rose-100' : 'bg-white border-slate-100'}`}
              onClick={() => setDetailsProduct(p)}
            >
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center overflow-hidden shrink-0">
                  {p.imageUrl ? <img src={p.imageUrl} className="w-full h-full object-cover" /> : <Package className="w-6 h-6 text-slate-300" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-black text-slate-900 text-sm leading-tight truncate">{p.name}</div>
                  <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest mt-1">WDID: {wdid.split('-').pop()}</div>
                </div>
                <div className="text-right">
                  <div className={`text-xl font-black ${isCritical ? 'text-rose-500' : 'text-slate-900'}`}>{p.stock}</div>
                  <div className="text-[8px] font-black uppercase text-slate-400">UNITS</div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-slate-50/50">
                <div className="flex items-center gap-2">
                  <div className="px-2 py-1 bg-slate-900 text-white rounded-lg text-[8px] font-black uppercase tracking-widest">
                    {p.warehouseLocation.aisle}-{p.warehouseLocation.rack}-{p.warehouseLocation.shelf}
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={(e) => { e.stopPropagation(); setLocatingProduct(p); }}
                    className="flex items-center gap-2 bg-emerald-50 text-emerald-600 px-3 py-1.5 rounded-xl font-black text-[9px] uppercase tracking-widest"
                  >
                    <Navigation size={12} /> Locate
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); onTerminalPush?.(p); }}
                    className="flex items-center gap-2 bg-indigo-50 text-indigo-600 px-3 py-1.5 rounded-xl font-black text-[9px] uppercase tracking-widest"
                  >
                    <ShoppingCart size={12} /> Bill
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Desktop Master Table */}
      <div className="hidden md:block bg-white rounded-[2.5rem] border border-slate-100 overflow-hidden shadow-2xl shadow-slate-200/50">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50/50 text-slate-400 text-[11px] font-black uppercase tracking-[0.1em] border-b border-slate-100">
                <th className="px-6 py-5 w-12 text-center">
                  <button onClick={toggleSelectAll}>
                    {selectedIds.size === filtered.length && filtered.length > 0 ? (
                      <CheckSquare className="w-5 h-5 text-teal-600" />
                    ) : (
                      <Square className="w-5 h-5" />
                    )}
                  </button>
                </th>
                <th className="px-6 py-5">Instrument / SKU</th>
                <th className="px-6 py-5">Unique Warehouse Identity (WDID)</th>
                <th className="px-6 py-5 text-center">Matrix</th>
                <th className="px-6 py-5 text-center">Stock Status</th>
                <th className="px-6 py-5 text-right">Dispatch & Locator</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map(p => {
                const isSelected = selectedIds.has(p.id);
                const isCritical = p.stock_status !== 'IN_STOCK';
                const loc = p.warehouseLocation;
                const wdid = getWDID(p);
                return (
                  <tr key={p.id} className={`hover:bg-teal-50/20 transition-all group ${isSelected ? 'bg-teal-50/40' : ''} ${isCritical ? 'bg-rose-50/10' : ''}`}>
                    <td className="px-6 py-5 text-center">
                      <button onClick={() => toggleSelect(p.id)} className={`${isSelected ? 'text-teal-600' : 'text-slate-300'}`}>
                        {isSelected ? <CheckSquare className="w-5 h-5" /> : <Square className="w-5 h-5" />}
                      </button>
                    </td>
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-4 text-left">
                        <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center font-black text-slate-400 text-xs overflow-hidden">
                          {p.imageUrl ? <img src={p.imageUrl} className="w-full h-full object-cover" /> : <ImageIcon size={16} />}
                        </div>
                        <div>
                          <div className="font-black text-slate-900 text-sm">{p.name}</div>
                          <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{p.sku}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-5 text-left">
                      <div className="flex items-center gap-2">
                        <QrCode size={14} className="text-teal-500" />
                        <span className="font-mono text-[11px] font-black text-slate-500 bg-slate-50 px-2 py-1 rounded border border-slate-200">
                          {wdid}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-5 text-center">
                      <div className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-950 text-white rounded-xl text-[10px] font-black uppercase italic shadow-lg shadow-slate-950/10">
                        {loc.aisle}-{loc.rack}-{loc.shelf}-{loc.bin}
                      </div>
                    </td>
                    <td className="px-6 py-5 text-center">
                      <div className="flex flex-col items-center">
                        <div className={`text-xl font-black ${isCritical ? 'text-rose-500' : 'text-slate-900'}`}>{p.stock}</div>
                        <div className={`text-[8px] font-black uppercase tracking-widest ${isCritical ? 'text-rose-400 animate-pulse' : 'text-slate-400'}`}>
                          {isCritical ? p.stock_status.replace('_', ' ') : 'Units'}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-5 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => onTerminalPush?.(p)}
                          className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl hover:bg-indigo-100 transition-all"
                          title="Push to Terminal Manifest"
                        >
                          <ShoppingCart size={18} />
                        </button>
                        <button
                          onClick={() => setLocatingProduct(p)}
                          className="p-2.5 bg-emerald-50 text-emerald-600 rounded-xl hover:bg-emerald-100 transition-all"
                          title="Locate in Warehouse"
                        >
                          <Navigation size={18} />
                        </button>
                        <button
                          onClick={() => setDetailsProduct(p)}
                          className="bg-white border border-slate-200 p-2.5 rounded-xl text-slate-400 hover:text-teal-600 hover:border-teal-200 transition-all shadow-sm"
                        >
                          <Eye size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Inventory;
