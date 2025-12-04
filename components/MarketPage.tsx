import React, { useState, useEffect } from 'react';
import { Search, TrendingUp, TrendingDown, ArrowRight, Star } from 'lucide-react';
import { Asset, AssetType, ViewType } from '../types';
import { marketDataService } from '../services/marketData';
import { useLanguage } from '../contexts/LanguageContext';

interface MarketPageProps {
    onAssetSelect: (asset: Asset) => void;
    onViewChange: (view: ViewType) => void;
}

// Simulated Market Data (Initial static list, prices will update)
const MARKET_ASSETS_INITIAL: (Asset & { price: number; change: number; volume: string })[] = [
    { symbol: 'BTC/USD', name: 'Bitcoin', type: AssetType.CRYPTO, payout: 85, price: 43250.00, change: 2.5, volume: '24.5B' },
    { symbol: 'ETH/USD', name: 'Ethereum', type: AssetType.CRYPTO, payout: 82, price: 2280.50, change: -1.2, volume: '12.1B' },
    { symbol: 'EUR/USD', name: 'Euro / US Dollar', type: AssetType.FOREX, payout: 80, price: 1.0845, change: 0.15, volume: '500B' },
    { symbol: 'GBP/USD', name: 'British Pound', type: AssetType.FOREX, payout: 80, price: 1.2630, change: -0.05, volume: '450B' },
    { symbol: 'AAPL', name: 'Apple Inc.', type: AssetType.STOCKS, payout: 78, price: 185.60, change: 1.1, volume: '5.2B' },
    { symbol: 'TSLA', name: 'Tesla Inc.', type: AssetType.STOCKS, payout: 75, price: 210.40, change: -3.4, volume: '8.9B' },
    { symbol: 'XAU/USD', name: 'Gold', type: AssetType.FOREX, payout: 70, price: 2035.10, change: 0.4, volume: '80B' },
    { symbol: 'SOL/USD', name: 'Solana', type: AssetType.CRYPTO, payout: 88, price: 98.20, change: 5.6, volume: '2.1B' },
];

const MarketPage: React.FC<MarketPageProps> = ({ onAssetSelect, onViewChange }) => {
    const { t } = useLanguage();
    const [searchTerm, setSearchTerm] = useState('');
    const [filterType, setFilterType] = useState<AssetType | 'ALL'>('ALL');
    const [assets, setAssets] = useState(MARKET_ASSETS_INITIAL);

    useEffect(() => {
        // Subscribe to all assets
        const handlePriceUpdate = (symbol: string, price: number) => {
            setAssets(prevAssets => prevAssets.map(asset => {
                if (asset.symbol === symbol) {
                    // Calculate change (simple diff for now, ideally relative to open)
                    // We don't have 24h open here, so we just update price
                    // For visual effect, we could track direction
                    return { ...asset, price };
                }
                return asset;
            }));
        };

        // We need to wrap the callback to match signature if needed, or update service to pass symbol
        // The service callback is (price, timestamp). It doesn't pass symbol.
        // We need to subscribe individually.

        const subscriptions: { asset: Asset, callback: (p: number, t: number) => void }[] = [];

        MARKET_ASSETS_INITIAL.forEach(asset => {
            const callback = (price: number, timestamp: number) => {
                handlePriceUpdate(asset.symbol, price);
            };
            marketDataService.subscribe(asset, callback);
            subscriptions.push({ asset, callback });
        });

        return () => {
            subscriptions.forEach(({ asset, callback }) => {
                marketDataService.unsubscribe(asset, callback);
            });
        };
    }, []);

    const filteredAssets = assets.filter(asset => {
        const matchesSearch = asset.symbol.toLowerCase().includes(searchTerm.toLowerCase()) ||
            asset.name.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesType = filterType === 'ALL' || asset.type === filterType;
        return matchesSearch && matchesType;
    });

    const handleAssetClick = (asset: Asset) => {
        onAssetSelect(asset);
        onViewChange('TRADE');
    };

    return (
        <div className="flex-1 overflow-y-auto bg-trade-bg p-4 md:p-8 pb-24 md:pb-8">
            <div className="max-w-5xl mx-auto space-y-6">

                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h2 className="text-2xl font-bold text-white">{t.market_overview}</h2>
                        <p className="text-slate-400 text-sm">Real-time prices and opportunities</p>
                    </div>

                    <div className="flex items-center gap-2 bg-trade-surface border border-slate-700 rounded-xl p-1">
                        {(['ALL', AssetType.CRYPTO, AssetType.FOREX, AssetType.STOCKS] as const).map(type => (
                            <button
                                key={type}
                                onClick={() => setFilterType(type)}
                                className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${filterType === type
                                    ? 'bg-trade-accent text-white shadow-lg shadow-blue-900/20'
                                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                                    }`}
                            >
                                {type === 'ALL' ? 'All' : type}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Search */}
                <div className="relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                    <input
                        type="text"
                        placeholder={t.select_asset}
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                        className="w-full bg-trade-panel border border-slate-800 rounded-xl py-4 pl-12 pr-4 text-white placeholder-slate-600 focus:outline-none focus:border-trade-accent transition-colors"
                    />
                </div>

                {/* Assets Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filteredAssets.map(asset => (
                        <div
                            key={asset.symbol}
                            onClick={() => handleAssetClick(asset)}
                            className="bg-trade-panel border border-slate-800 rounded-xl p-5 hover:border-trade-accent transition-all cursor-pointer group relative overflow-hidden"
                        >
                            <div className="absolute top-0 right-0 p-3 opacity-0 group-hover:opacity-100 transition-opacity">
                                <ArrowRight className="w-5 h-5 text-trade-accent" />
                            </div>

                            <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center gap-3">
                                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-lg font-bold ${asset.type === AssetType.CRYPTO ? 'bg-orange-500/10 text-orange-500' :
                                        asset.type === AssetType.FOREX ? 'bg-blue-500/10 text-blue-500' :
                                            'bg-purple-500/10 text-purple-500'
                                        }`}>
                                        {asset.symbol.charAt(0)}
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-white">{asset.symbol}</h3>
                                        <p className="text-xs text-slate-500">{asset.name}</p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <div className="text-lg font-mono font-bold text-white">${asset.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 5 })}</div>
                                    <div className={`text-xs font-bold flex items-center justify-end gap-1 ${asset.change >= 0 ? 'text-trade-up' : 'text-trade-down'
                                        }`}>
                                        {asset.change >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                                        {Math.abs(asset.change)}%
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center justify-between pt-4 border-t border-slate-800/50">
                                <div className="flex flex-col">
                                    <span className="text-[10px] text-slate-500 uppercase font-bold">{t.payout}</span>
                                    <span className="text-trade-accent font-bold">{asset.payout}%</span>
                                </div>
                                <div className="flex flex-col items-end">
                                    <span className="text-[10px] text-slate-500 uppercase font-bold">{t.volume_24h}</span>
                                    <span className="text-white font-mono text-xs">{asset.volume}</span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {filteredAssets.length === 0 && (
                    <div className="text-center py-20 text-slate-500">
                        <Search className="w-12 h-12 mx-auto mb-4 opacity-20" />
                        <p>No assets found matching "{searchTerm}"</p>
                    </div>
                )}

            </div>
        </div>
    );
};

export default MarketPage;
