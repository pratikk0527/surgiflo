
import React, { useState, useMemo } from 'react';
import { Transaction } from '../types';
import { Search, History, Eye, Download, X, Calendar, User, Hash, CheckCircle, CloudOff, FileText, ChevronRight } from 'lucide-react';

interface Props {
  transactions: Transaction[];
}

const Invoices: React.FC<Props> = ({ transactions }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTx, setSelectedTx] = useState<Transaction | null>(null);

  const filtered = useMemo(() => {
    const query = searchTerm.toLowerCase();
    return transactions.filter(tx =>
      tx.id.toLowerCase().includes(query) ||
      tx.customerName.toLowerCase().includes(query) ||
      (tx.customerGst && tx.customerGst.toLowerCase().includes(query))
    );
  }, [transactions, searchTerm]);

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center">
        <div className="text-left">
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">Financial Ledger</h2>
          <p className="text-xs font-black text-slate-400 uppercase tracking-widest mt-1">
            Historical Outbound Dispatch Records
          </p>
        </div>
        <div className="relative w-full md:w-96">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            placeholder="Search ID, Customer or GSTIN..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-white border border-slate-200 rounded-xl py-3 pl-11 pr-4 text-sm font-bold shadow-sm outline-none focus:border-emerald-500 transition-all"
          />
        </div>
      </div>

      {/* Mobile Transaction List */}
      <div className="grid grid-cols-1 gap-4 md:hidden">
        {filtered.map(tx => (
          <div
            key={tx.id}
            className="bg-white p-5 rounded-[2rem] border border-slate-100 shadow-sm flex flex-col gap-4 active:scale-95 transition-all"
            onClick={() => setSelectedTx(tx)}
          >
            <div className="flex justify-between items-start">
              <div className="flex items-center gap-2">
                <div className="bg-slate-100 p-2 rounded-lg text-slate-400">
                  <FileText size={16} />
                </div>
                <div>
                  <div className="text-[10px] font-black uppercase text-slate-400 tracking-widest leading-none">{tx.id}</div>
                  <div className="font-black text-slate-900 text-sm mt-1">{tx.customerName}</div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm font-black text-slate-900">${tx.total.toLocaleString()}</div>
                <div className="text-[8px] font-black text-slate-400 uppercase">Grand Total</div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-slate-50">
              <div className="text-[9px] font-bold text-slate-400">
                {new Date(tx.timestamp).toLocaleDateString(undefined, { day: '2-digit', month: 'short', year: 'numeric' })}
              </div>
              <div className="flex items-center gap-2">
                <div className={`px-2 py-1 rounded-full text-[8px] font-black uppercase tracking-widest ${tx.synced ? 'bg-emerald-50 text-emerald-600' : 'bg-orange-50 text-orange-600'}`}>
                  {tx.synced ? 'Synced' : 'Local'}
                </div>
                <ChevronRight size={14} className="text-slate-300" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Desktop Master Table */}
      <div className="hidden md:block bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 text-[10px] font-black uppercase text-slate-400 tracking-widest border-b border-slate-100">
                <th className="px-8 py-5">Invoice ID</th>
                <th className="px-8 py-5">Customer / Entity</th>
                <th className="px-8 py-5">Date</th>
                <th className="px-8 py-5">Total</th>
                <th className="px-8 py-5">Status</th>
                <th className="px-8 py-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map(tx => (
                <tr key={tx.id} className="hover:bg-slate-50 transition-colors group">
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-2">
                      <Hash className="w-3.5 h-3.5 text-slate-300" />
                      <span className="font-black text-slate-900 text-sm">{tx.id}</span>
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <div>
                      <div className="font-bold text-slate-900">{tx.customerName}</div>
                      {tx.customerGst && <div className="text-[10px] font-black text-slate-400 uppercase tracking-tight">GST: {tx.customerGst}</div>}
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <div className="text-xs font-bold text-slate-500">
                      {new Date(tx.timestamp).toLocaleDateString(undefined, { day: '2-digit', month: 'short', year: 'numeric' })}
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <span className="text-sm font-black text-slate-900">${tx.total.toLocaleString()}</span>
                  </td>
                  <td className="px-8 py-5">
                    {tx.synced ? (
                      <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-600 rounded-full text-[10px] font-black uppercase">
                        <CheckCircle size={10} /> Cloud Synced
                      </div>
                    ) : (
                      <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-orange-50 text-orange-600 rounded-full text-[10px] font-black uppercase">
                        <CloudOff size={10} /> Local Buffer
                      </div>
                    )}
                  </td>
                  <td className="px-8 py-5 text-right">
                    <button
                      onClick={() => setSelectedTx(tx)}
                      className="p-2 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-xl transition-all"
                    >
                      <Eye size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {filtered.length === 0 && (
        <div className="p-20 text-center space-y-4 bg-white md:bg-transparent rounded-[2rem]">
          <History className="w-12 h-12 text-slate-200 mx-auto" />
          <p className="text-slate-400 font-bold text-sm uppercase tracking-widest">No matching ledger entries</p>
        </div>
      )}

      {/* Invoice Detail Modal */}
      {selectedTx && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-0 md:p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white w-full h-full md:max-w-2xl md:h-auto md:rounded-[3rem] shadow-2xl flex flex-col animate-in zoom-in-95 duration-300 overflow-hidden">
            <header className="p-6 md:p-8 border-b border-slate-100 flex items-center justify-between bg-slate-50 shrink-0">
              <div className="flex items-center gap-4 text-left">
                <div className="bg-slate-900 p-3 rounded-2xl text-white"><History size={20} /></div>
                <div>
                  <h3 className="text-lg md:text-xl font-black text-slate-900 tracking-tighter">Manifest Breakdown</h3>
                  <p className="text-[9px] font-black uppercase text-slate-400 tracking-widest">{selectedTx.id}</p>
                </div>
              </div>
              <button onClick={() => setSelectedTx(null)} className="p-3 bg-white border border-slate-200 rounded-full"><X size={20} /></button>
            </header>

            <div className="p-6 md:p-8 space-y-6 md:space-y-8 overflow-y-auto custom-scrollbar flex-1">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-slate-50 p-4 md:p-6 rounded-[1.5rem] md:rounded-2xl border border-slate-100 text-left">
                  <p className="text-[9px] font-black uppercase text-slate-400 tracking-widest mb-1">Customer</p>
                  <p className="font-black text-slate-900 text-sm md:text-base">{selectedTx.customerName}</p>
                </div>
                <div className="bg-slate-50 p-4 md:p-6 rounded-[1.5rem] md:rounded-2xl border border-slate-100 text-left">
                  <p className="text-[9px] font-black uppercase text-slate-400 tracking-widest mb-1">Date Issue</p>
                  <p className="font-black text-slate-900 text-sm md:text-base">{new Date(selectedTx.timestamp).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}</p>
                </div>
              </div>

              <div className="space-y-3 text-left">
                <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-[0.2em] mb-4">Line Items</h4>
                <div className="space-y-2 md:space-y-3">
                  {selectedTx.items.map((item, i) => (
                    <div key={i} className="flex items-center justify-between p-4 bg-white border border-slate-100 rounded-[1.25rem] md:rounded-2xl">
                      <div className="min-w-0 flex-1 mr-4">
                        <p className="text-sm font-black text-slate-900 truncate">{item.product.name}</p>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tight truncate">{item.product.sku}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-sm font-black text-slate-900">{item.quantity} Units</p>
                        <p className="text-[10px] font-bold text-slate-400">${(item.product.price * item.quantity).toFixed(2)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-6 md:pt-8 border-t border-slate-100">
                <div className="flex justify-between items-center px-2">
                  <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Net Total (Inc. GST)</span>
                  <span className="text-2xl md:text-3xl font-black text-slate-900">${selectedTx.total.toLocaleString()}</span>
                </div>
              </div>
            </div>

            <footer className="p-6 md:p-8 border-t bg-slate-50 flex flex-col md:flex-row justify-end gap-3 shrink-0">
              <button className="w-full md:flex-1 py-4 bg-slate-100 text-slate-900 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 active:scale-95 transition-all">
                <Download size={16} /> Export PDF
              </button>
              <button onClick={() => setSelectedTx(null)} className="w-full md:px-8 py-4 bg-slate-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl active:scale-95 transition-all">
                Dismiss
              </button>
            </footer>
          </div>
        </div>
      )}
    </div>
  );
};

export default Invoices;
