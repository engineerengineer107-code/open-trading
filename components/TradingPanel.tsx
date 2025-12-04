
import React, { useState } from 'react';
import { TrendingUp, TrendingDown, ChevronDown, Clock, DollarSign, Plus, Minus } from 'lucide-react';
import { Asset, TradeDirection } from '../types';

import { ASSETS } from '../constants';
import { useLanguage } from '../contexts/LanguageContext';

interface TradingPanelProps {
    selectedAsset: Asset;
    onAssetChange: (asset: Asset) => void;
    onTrade: (direction: TradeDirection, amount: number, duration: number, sl?: number, tp?: number) => void;
    balance: number;
}

const TradingPanel: React.FC<TradingPanelProps> = ({
    selectedAsset,
    onAssetChange,
    onTrade,
    balance

}) => {
    const { t } = useLanguage();
    const [amount, setAmount] = useState(10);
    const [duration, setDuration] = useState(60); // seconds
    const [stopLoss, setStopLoss] = useState<string>('');
    const [takeProfit, setTakeProfit] = useState<string>('');
    const [isAssetOpen, setIsAssetOpen] = useState(false);

    const handleTradeClick = (direction: TradeDirection) => {
        const sl = stopLoss ? parseFloat(stopLoss) : undefined;
        const tp = takeProfit ? parseFloat(takeProfit) : undefined;
        onTrade(direction, amount, duration, sl, tp);
    };
    const profit = Math.floor(amount * (selectedAsset.payout / 100));
    const totalPayout = amount + profit;

    return (

        <div className="w-full h-full bg-trade-panel flex flex-col z-40 shadow-2xl">

            {/* Asset Selector Header */}
            <div className="p-4 bg-trade-surface/50 border-b border-slate-800/50" data-tour="asset-selector">
                <div className="relative">
                    <button
                        onClick={() => setIsAssetOpen(!isAssetOpen)}
                        className="w-full bg-trade-surface hover:bg-slate-700 transition-colors p-3 rounded-lg flex items-center justify-between border border-slate-700/50 group"
                    >
                        <div className="flex flex-col items-start">
                            <span className="text-xs text-trade-muted font-medium mb-0.5 group-hover:text-white transition-colors">{t.asset}</span>
                            <div className="flex items-baseline gap-2">
                                <span className="text-white font-bold text-lg">{selectedAsset.symbol}</span>
                                <span className="text-xs bg-trade-up/20 text-trade-up px-1.5 rounded font-bold">{selectedAsset.payout}%</span>
                            </div>
                        </div>
                        <ChevronDown className={`w-5 h-5 text-slate-400 transition-transform ${isAssetOpen ? 'rotate-180' : ''}`} />
                    </button>

                    {/* Asset Dropdown */}
                    {isAssetOpen && (
                        <div className="absolute top-full left-0 w-full mt-2 bg-trade-panel border border-slate-700 rounded-lg shadow-2xl z-50 max-h-80 overflow-y-auto">
                            {ASSETS.map(asset => (
                                <button
                                    key={asset.symbol}
                                    onClick={() => {
                                        onAssetChange(asset);
                                        setIsAssetOpen(false);
                                    }}
                                    className="w-full p-3 flex justify-between items-center hover:bg-slate-700/50 border-b border-slate-800 last:border-0 transition-colors"
                                >
                                    <div className="flex flex-col items-start">
                                        <span className="text-sm font-bold text-slate-200">{asset.symbol}</span>
                                        <span className="text-xs text-slate-500">{asset.name}</span>
                                    </div>
                                    <span className="text-sm font-bold text-trade-up">{asset.payout}%</span>
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Inputs Section */}
            <div className="p-4 flex-1 overflow-y-auto space-y-6" data-tour="trade-inputs">

                {/* Amount Input */}
                <div className="bg-trade-surface p-4 rounded-xl border border-slate-700/30 shadow-lg">
                    <div className="flex justify-between text-xs text-trade-muted mb-2 font-medium uppercase tracking-wider">
                        <span>{t.amount}</span>
                        <span className={balance < amount ? 'text-red-500' : 'text-trade-up'}>{t.balance}: ${balance.toFixed(2)}</span>
                    </div>
                    <div className={`flex items-center bg-trade-bg rounded-lg border transition-colors ${balance < amount ? 'border-red-500/50' : 'border-slate-700 focus-within:border-trade-accent'}`}>
                        <button onClick={() => setAmount(a => Math.max(10, a - 10))} className="p-3 text-slate-400 hover:text-white hover:bg-slate-800 rounded-l-lg transition-colors">
                            <Minus className="w-4 h-4" />
                        </button>
                        <div className="flex-1 relative">
                            <span className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-500 text-sm">$</span>
                            <input
                                type="number"
                                value={amount}
                                onChange={(e) => setAmount(Number(e.target.value))}
                                className="w-full bg-transparent text-white font-bold text-center p-3 focus:outline-none text-lg"
                            />
                        </div>
                        <button onClick={() => setAmount(a => a + 10)} className="p-3 text-slate-400 hover:text-white hover:bg-slate-800 rounded-r-lg transition-colors">
                            <Plus className="w-4 h-4" />
                        </button>
                    </div>
                    <div className="grid grid-cols-4 gap-2 mt-3">
                        {[10, 50, 100, 250].map(val => (
                            <button
                                key={val}
                                onClick={() => setAmount(val)}
                                className={`text-xs py-1.5 rounded font-medium transition-all ${amount === val ? 'bg-trade-accent text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}
                            >
                                ${val}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Duration Selection */}
                <div className="bg-trade-surface p-4 rounded-xl border border-slate-700/30 shadow-lg">
                    <div className="flex justify-between text-xs text-trade-muted mb-2 font-medium uppercase tracking-wider">

                        <span>{t.duration}</span>
                    </div>
                    <div className="flex items-center bg-trade-bg rounded-lg border border-slate-700 focus-within:border-trade-accent transition-colors">
                        <button onClick={() => setDuration(d => Math.max(30, d - 30))} className="p-3 text-slate-400 hover:text-white hover:bg-slate-800 rounded-l-lg transition-colors">
                            <Minus className="w-4 h-4" />
                        </button>
                        <div className="flex-1 flex items-center justify-center gap-2">
                            <Clock className="w-4 h-4 text-trade-muted" />
                            <span className="text-white font-bold text-lg">{Math.floor(duration / 60)}m {duration % 60}s</span>
                        </div>
                        <button onClick={() => setDuration(d => d + 30)} className="p-3 text-slate-400 hover:text-white hover:bg-slate-800 rounded-r-lg transition-colors">
                            <Plus className="w-4 h-4" />
                        </button>
                    </div>
                    <div className="grid grid-cols-3 gap-2 mt-3">
                        {[60, 300, 900].map(val => (
                            <button
                                key={val}
                                onClick={() => setDuration(val)}
                                className={`text-xs py-1.5 rounded font-medium transition-all ${duration === val ? 'bg-trade-accent text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}
                            >
                                {Math.floor(val / 60)}m
                            </button>
                        ))}
                    </div>
                </div>

                {/* Profitability Info */}
                <div className="flex justify-between items-center px-2 opacity-80">
                    <span className="text-sm text-trade-muted">{t.payout} (+{selectedAsset.payout}%)</span>
                    <span className="text-xl font-bold text-trade-up">${totalPayout}</span>
                </div>

            </div>

            {/* Action Buttons - Fixed Bottom */}
            <div className="p-4 bg-trade-panel border-t border-slate-800 flex gap-3" data-tour="trade-actions">
                <button
                    onClick={() => onTrade(TradeDirection.UP, amount, duration)}
                    disabled={balance < amount}
                    className="flex-1 group relative overflow-hidden rounded-lg bg-trade-up p-0 h-16 transition-all active:scale-95 hover:brightness-110 shadow-[0_0_20px_rgba(0,227,150,0.3)] disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    <div className="h-full flex flex-col items-center justify-center gap-0.5">
                        <TrendingUp className="w-6 h-6 text-white mb-0.5" />
                        <span className="font-black text-white text-lg leading-none">{t.up}</span>
                    </div>
                </button>

                <button
                    onClick={() => onTrade(TradeDirection.DOWN, amount, duration)}
                    disabled={balance < amount}
                    className="flex-1 group relative overflow-hidden rounded-lg bg-trade-down p-0 h-16 transition-all active:scale-95 hover:brightness-110 shadow-[0_0_20px_rgba(255,69,96,0.3)] disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    <div className="h-full flex flex-col items-center justify-center gap-0.5">
                        <TrendingDown className="w-6 h-6 text-white mb-0.5" />
                        <span className="font-black text-white text-lg leading-none">{t.down}</span>
                    </div>
                </button>
            </div>
        </div>
    );
};

export default TradingPanel;
