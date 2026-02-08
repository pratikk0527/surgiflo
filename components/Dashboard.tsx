
import React, { useMemo, useEffect, useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, AreaChart, Area
} from 'recharts';
import { Product, Transaction, StockBatch, ViewState } from '../types';
import { TrendingUp, Package, DollarSign, Activity, AlertCircle, Zap, Box, BarChart3, Factory, ShieldCheck, ShoppingCart } from 'lucide-react';
import { getProductionForecast } from '../geminiService';

interface Props {
  products: Product[];
  transactions: Transaction[];
  wipBatches: StockBatch[];
  onNavigate?: (view: ViewState) => void;
}

const Dashboard: React.FC<Props> = ({ products, transactions, wipBatches, onNavigate }) => {
  const lowStock = products.filter(p => p.stock < 20);
  const totalValuation = products.reduce((acc, p) => acc + (p.stock * p.price), 0);
  const totalRevenue = transactions.reduce((sum, tx) => sum + tx.total, 0);
  const [forecast, setForecast] = useState<string | null>(null);

  useEffect(() => {
    getProductionForecast(transactions, products).then(setForecast);
  }, [transactions, products]);

  const salesByDay = useMemo(() => {
    const last7Days = [...Array(7)].map((_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - i);
      return d.toISOString().split('T')[0];
    }).reverse();

    return last7Days.map(date => {
      const daySales = transactions.filter(tx => tx.timestamp.split('T')[0] === date);
      const totalAmount = daySales.reduce((sum, tx) => sum + tx.total, 0);
      return {
        date: new Date(date).toLocaleDateString(undefined, { weekday: 'short' }),
        total: totalAmount,
        count: daySales.length
      };
    });
  }, [transactions]);

  return (
    <div className="space-y-6 md:space-y-8 pb-10">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        <StatCard title="Revenue" value={`$${totalRevenue.toLocaleString()}`} icon={<TrendingUp />} color="emerald" />
        <StatCard title="WIP Batches" value={wipBatches.length.toString()} icon={<Factory />} color="blue" />
        <StatCard title="Shortages" value={lowStock.length.toString()} icon={<AlertCircle />} color="rose" isAlert={lowStock.length > 0} />
        <StatCard title="Valuation" value={`$${totalValuation.toLocaleString()}`} icon={<Box />} color="violet" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
        <div className="lg:col-span-2 bg-white p-6 md:p-8 rounded-[2.5rem] border border-slate-100 shadow-sm flex flex-col h-[350px] md:h-[450px]">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="text-lg font-black text-slate-900 tracking-tight">Financial Velocity</h3>
              <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">7-Day Outbound Record</p>
            </div>
            <div className="bg-emerald-50 text-emerald-600 p-3 rounded-2xl"><BarChart3 className="w-6 h-6" /></div>
          </div>
          <div className="flex-1 w-full overflow-hidden">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={salesByDay} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.1} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 8, fontWeight: 700 }} />
                <YAxis hide />
                <Tooltip cursor={{ fill: '#F8FAFC' }} contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }} />
                <Area type="monotone" dataKey="total" stroke="#10B981" fillOpacity={1} fill="url(#colorSales)" strokeWidth={4} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-slate-950 p-8 rounded-[3rem] text-white shadow-2xl flex flex-col justify-between overflow-hidden relative">
          <div className="absolute top-0 right-0 p-10 opacity-5"><Zap className="w-40 h-40" /></div>
          <div className="relative z-10">
            <h3 className="text-2xl font-black italic tracking-tighter">AI Prediction Engine</h3>
            <p className="text-[9px] font-black uppercase text-emerald-500 tracking-widest mt-2">Next 30-Day Demand</p>
            <div className="mt-8 text-sm leading-relaxed text-slate-400 italic">
              {forecast ? `"${forecast.slice(0, 180)}..."` : "Loading predictive insights..."}
            </div>
          </div>
          {onNavigate && (
            <button
              onClick={() => onNavigate('BILLING')}
              className="relative z-10 mt-10 w-full py-4 bg-emerald-500 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-emerald-500/10 flex items-center justify-center gap-2"
            >
              <ShoppingCart size={14} /> Start New Manifest
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
        <div className="bg-white p-8 rounded-[3rem] border border-slate-100 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-xl font-black flex items-center gap-3">
              <ShieldCheck className="text-emerald-500" />
              Compliance Pulse
            </h3>
            <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mt-1">DHR Submission Status</p>
          </div>
          <div className="mt-8 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-600">Pending QC</span>
              <span className="text-lg font-black text-slate-900">4 Batches</span>
            </div>
            <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
              <div className="bg-emerald-500 h-full w-[85%]" />
            </div>
            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">System Yield Rate: 98.2%</p>
          </div>
        </div>

        <div className="bg-emerald-500 p-8 rounded-[3rem] text-white flex flex-col justify-between">
          <h3 className="text-xl font-black flex items-center gap-3">
            <Activity className="text-white" />
            Manufacturing Load
          </h3>
          <div className="mt-8 flex items-end justify-between">
            <div>
              <p className="text-4xl font-black tracking-tighter">{wipBatches.length}</p>
              <p className="text-[10px] font-black uppercase tracking-widest opacity-60">Units In Transit</p>
            </div>
            <button onClick={() => onNavigate && onNavigate('PRODUCTION')} className="bg-slate-950 text-white px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest">Optimize Floor</button>
          </div>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ title, value, icon, color, isAlert }: any) => {
  const themes: any = {
    emerald: 'text-emerald-600 bg-emerald-50 border-emerald-100',
    blue: 'text-blue-600 bg-blue-50 border-blue-100',
    rose: 'text-rose-600 bg-rose-50 border-rose-100',
    violet: 'text-violet-600 bg-violet-50 border-violet-100'
  };
  return (
    <div className={`bg-white p-6 rounded-[2rem] border shadow-sm ${isAlert ? 'border-rose-200 ring-4 ring-rose-50 animate-pulse' : 'border-slate-100'}`}>
      <div className="flex items-center justify-between mb-4">
        <div className={`p-3 rounded-2xl ${themes[color]}`}>{React.cloneElement(icon, { size: 20 })}</div>
      </div>
      <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{title}</div>
      <div className="text-2xl font-black text-slate-900 truncate">{value}</div>
    </div>
  );
};

export default Dashboard;
