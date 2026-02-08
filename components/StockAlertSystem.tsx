import React, { useState, useEffect, useRef } from 'react';
import { AlertTriangle, Bell, X, Package, Navigation, TrendingDown } from 'lucide-react';
import { Product } from '../types';

interface Props {
    products: Product[];
    onDeployBatch: (productId: string, quantity: number) => void;
    onLocate: (productId: string) => void;
}

const StockAlertSystem: React.FC<Props> = ({ products, onDeployBatch, onLocate }) => {
    // Active Critical Popup State
    const [criticalAlert, setCriticalAlert] = useState<Product | null>(null);
    const alertedProductsRef = useRef<Set<string>>(new Set());

    // Passive Shortage Drawer State
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);

    // Monitor for critical stock (< 5 units)
    useEffect(() => {
        const checkCriticalStock = () => {
            const criticalProduct = products.find(p =>
                p.stock < 5 &&
                p.stock >= 0 &&
                !alertedProductsRef.current.has(p.id)
            );

            if (criticalProduct) {
                setCriticalAlert(criticalProduct);
                alertedProductsRef.current.add(criticalProduct.id);
            }
        };

        checkCriticalStock();
    }, [products]);

    // Get low stock items (< 10 units)
    const lowStockItems = products.filter(p => p.stock < 10 && p.stock >= 0);

    const handleDeployBatch = () => {
        if (criticalAlert) {
            onDeployBatch(criticalAlert.id, 50);
            setCriticalAlert(null);
        }
    };

    const handleMute = () => {
        setCriticalAlert(null);
    };

    const handleDrawerItemClick = (product: Product) => {
        onLocate(product.id);
        setIsDrawerOpen(false);
    };

    return (
        <>
            {/* Active Critical Interrupt Popup */}
            {criticalAlert && (
                <div className="fixed inset-0 z-[9998] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
                    <div className="bg-gradient-to-br from-rose-600 to-red-700 w-full max-w-md rounded-3xl shadow-2xl overflow-hidden border-4 border-rose-300 animate-in zoom-in-95 duration-300">

                        {/* Header */}
                        <div className="p-6 bg-black/20 border-b border-white/20 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="bg-white/20 p-3 rounded-2xl animate-pulse">
                                    <AlertTriangle className="w-8 h-8 text-white" />
                                </div>
                                <div>
                                    <h3 className="text-2xl font-black text-white tracking-tight">CRITICAL STOCK ALERT</h3>
                                    <p className="text-xs font-bold uppercase tracking-widest text-rose-200">Immediate Action Required</p>
                                </div>
                            </div>
                        </div>

                        {/* Content */}
                        <div className="p-8 text-center space-y-6">
                            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20">
                                <div className="flex items-center justify-center gap-4 mb-4">
                                    <div className="w-16 h-16 rounded-2xl bg-white/20 flex items-center justify-center">
                                        {criticalAlert.imageUrl ? (
                                            <img src={criticalAlert.imageUrl} className="w-full h-full object-cover rounded-2xl" />
                                        ) : (
                                            <Package className="w-8 h-8 text-white" />
                                        )}
                                    </div>
                                    <div className="text-left">
                                        <p className="text-2xl font-black text-white">{criticalAlert.name}</p>
                                        <p className="text-sm font-bold text-rose-200 uppercase tracking-wider">SKU: {criticalAlert.sku}</p>
                                    </div>
                                </div>

                                <div className="bg-white/20 rounded-xl p-4 animate-pulse">
                                    <p className="text-6xl font-black text-white">{criticalAlert.stock}</p>
                                    <p className="text-sm font-black uppercase tracking-widest text-rose-200 mt-1">Units Remaining</p>
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="space-y-3">
                                <button
                                    onClick={handleDeployBatch}
                                    className="w-full bg-white text-rose-600 py-4 rounded-2xl font-black text-lg uppercase tracking-wider hover:bg-rose-50 transition-all shadow-xl active:scale-95"
                                >
                                    🚀 Deploy Batch (+50 Units)
                                </button>
                                <button
                                    onClick={handleMute}
                                    className="w-full bg-white/10 text-white py-3 rounded-2xl font-bold text-sm uppercase tracking-wider hover:bg-white/20 transition-all border border-white/30"
                                >
                                    Mute Alert
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Passive Shortage Board - Bell Icon with Badge */}
            <div className="fixed top-4 right-4 md:top-6 md:right-6 z-[9997]">
                <button
                    onClick={() => setIsDrawerOpen(!isDrawerOpen)}
                    className="relative bg-white rounded-2xl p-3 md:p-4 shadow-xl border border-slate-200 hover:shadow-2xl transition-all active:scale-95"
                >
                    <Bell className={`w-6 h-6 ${lowStockItems.length > 0 ? 'text-rose-500 animate-pulse' : 'text-slate-400'}`} />
                    {lowStockItems.length > 0 && (
                        <span className="absolute -top-2 -right-2 bg-rose-500 text-white text-xs font-black rounded-full w-6 h-6 flex items-center justify-center animate-pulse">
                            {lowStockItems.length}
                        </span>
                    )}
                </button>
            </div>

            {/* Passive Shortage Drawer */}
            {isDrawerOpen && (
                <>
                    {/* Backdrop */}
                    <div
                        className="fixed inset-0 z-[9996] bg-black/40 backdrop-blur-sm animate-in fade-in duration-300"
                        onClick={() => setIsDrawerOpen(false)}
                    />

                    {/* Drawer */}
                    <div className="fixed top-0 right-0 bottom-0 z-[9997] w-full max-w-md bg-white shadow-2xl animate-in slide-in-from-right duration-300 flex flex-col">

                        {/* Drawer Header */}
                        <div className="p-6 bg-gradient-to-r from-amber-500 to-orange-600 text-white border-b border-white/20">
                            <div className="flex items-center justify-between mb-2">
                                <div className="flex items-center gap-3">
                                    <div className="bg-white/20 p-2 rounded-xl">
                                        <TrendingDown className="w-6 h-6" />
                                    </div>
                                    <div>
                                        <h3 className="text-2xl font-black tracking-tight">Low Stock Board</h3>
                                        <p className="text-xs font-bold uppercase tracking-widest text-amber-100">Items Below 10 Units</p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => setIsDrawerOpen(false)}
                                    className="p-2 bg-white/10 rounded-xl hover:bg-white/20 transition-all"
                                >
                                    <X className="w-6 h-6" />
                                </button>
                            </div>

                            {/* Count Badge */}
                            <div className="bg-white/20 backdrop-blur-sm rounded-xl px-4 py-2 inline-block">
                                <span className="text-2xl font-black">{lowStockItems.length}</span>
                                <span className="text-sm font-bold ml-2 uppercase tracking-wider">Items Need Attention</span>
                            </div>
                        </div>

                        {/* Drawer Content */}
                        <div className="flex-1 overflow-y-auto p-4 space-y-3">
                            {lowStockItems.length === 0 ? (
                                <div className="flex flex-col items-center justify-center h-full text-center p-8">
                                    <div className="bg-emerald-50 p-6 rounded-3xl mb-4">
                                        <Package className="w-16 h-16 text-emerald-500 mx-auto" />
                                    </div>
                                    <p className="text-xl font-black text-slate-900 mb-2">All Stock Levels Healthy</p>
                                    <p className="text-sm text-slate-500">No items below 10 units threshold</p>
                                </div>
                            ) : (
                                lowStockItems.map(product => {
                                    const isCritical = product.stock < 5;
                                    return (
                                        <div
                                            key={product.id}
                                            onClick={() => handleDrawerItemClick(product)}
                                            className={`p-4 rounded-2xl border-2 cursor-pointer transition-all hover:shadow-lg active:scale-98 ${isCritical
                                                    ? 'bg-rose-50 border-rose-200 hover:bg-rose-100'
                                                    : 'bg-amber-50 border-amber-200 hover:bg-amber-100'
                                                }`}
                                        >
                                            <div className="flex items-center gap-4">
                                                {/* Product Image */}
                                                <div className={`w-14 h-14 rounded-xl flex items-center justify-center shrink-0 ${isCritical ? 'bg-rose-100' : 'bg-amber-100'
                                                    }`}>
                                                    {product.imageUrl ? (
                                                        <img src={product.imageUrl} className="w-full h-full object-cover rounded-xl" />
                                                    ) : (
                                                        <Package className={`w-7 h-7 ${isCritical ? 'text-rose-400' : 'text-amber-400'}`} />
                                                    )}
                                                </div>

                                                {/* Product Info */}
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-start justify-between gap-2">
                                                        <div className="flex-1 min-w-0">
                                                            <p className="font-black text-slate-900 text-sm leading-tight truncate">{product.name}</p>
                                                            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mt-0.5">
                                                                {product.sku}
                                                            </p>
                                                        </div>
                                                        <div className="text-right shrink-0">
                                                            <p className={`text-2xl font-black ${isCritical ? 'text-rose-600' : 'text-amber-600'}`}>
                                                                {product.stock}
                                                            </p>
                                                            <p className="text-[8px] font-black uppercase tracking-widest text-slate-400">Units</p>
                                                        </div>
                                                    </div>

                                                    {/* Status Badge */}
                                                    <div className="flex items-center gap-2 mt-3">
                                                        {isCritical && (
                                                            <div className="flex items-center gap-1 bg-rose-200 text-rose-700 px-2 py-1 rounded-lg">
                                                                <AlertTriangle className="w-3 h-3" />
                                                                <span className="text-[9px] font-black uppercase tracking-wider">Critical</span>
                                                            </div>
                                                        )}
                                                        <div className={`flex items-center gap-1 px-2 py-1 rounded-lg ${isCritical ? 'bg-slate-200 text-slate-700' : 'bg-amber-200 text-amber-700'
                                                            }`}>
                                                            <Navigation className="w-3 h-3" />
                                                            <span className="text-[9px] font-black uppercase tracking-wider">
                                                                {product.warehouseLocation.aisle}-{product.warehouseLocation.rack}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                        </div>

                        {/* Drawer Footer */}
                        {lowStockItems.length > 0 && (
                            <div className="p-4 bg-slate-50 border-t border-slate-200">
                                <p className="text-xs text-slate-500 text-center font-medium">
                                    Tap any item to locate in warehouse
                                </p>
                            </div>
                        )}
                    </div>
                </>
            )}
        </>
    );
};

export default StockAlertSystem;
