import React, { useState } from 'react';
import { Users, TrendingUp, Award, Copy, Check } from 'lucide-react';
import { useNotification } from '../contexts/NotificationContext';
import { useLanguage } from '../contexts/LanguageContext';

interface Trader {
    id: string;
    name: string;
    avatar: string;
    winRate: number;
    totalProfit: number;
    followers: number;
    isCopying: boolean;
    riskLevel: 'Low' | 'Medium' | 'High';
}

const MOCK_TRADERS: Trader[] = [
    { id: '1', name: 'Alex Thompson', avatar: 'https://i.pravatar.cc/150?u=1', winRate: 92, totalProfit: 15400, followers: 1250, isCopying: false, riskLevel: 'Medium' },
    { id: '2', name: 'Sarah Chen', avatar: 'https://i.pravatar.cc/150?u=2', winRate: 88, totalProfit: 12300, followers: 980, isCopying: false, riskLevel: 'Low' },
    { id: '3', name: 'Michael Bond', avatar: 'https://i.pravatar.cc/150?u=3', winRate: 85, totalProfit: 9800, followers: 750, isCopying: false, riskLevel: 'High' },
    { id: '4', name: 'Emma Wilson', avatar: 'https://i.pravatar.cc/150?u=4', winRate: 82, totalProfit: 8500, followers: 620, isCopying: false, riskLevel: 'Medium' },
    { id: '5', name: 'David Kim', avatar: 'https://i.pravatar.cc/150?u=5', winRate: 79, totalProfit: 7200, followers: 540, isCopying: false, riskLevel: 'Low' },
];

const SocialPage: React.FC = () => {
    const { t } = useLanguage();
    const [traders, setTraders] = useState<Trader[]>(MOCK_TRADERS);
    const { showNotification } = useNotification();

    const handleCopy = (id: string) => {
        setTraders(prev => prev.map(t => {
            if (t.id === id) {
                const newState = !t.isCopying;
                if (newState) {
                    showNotification('success', `Started copying ${t.name}`);
                } else {
                    showNotification('info', `Stopped copying ${t.name}`);
                }
                return { ...t, isCopying: newState, followers: newState ? t.followers + 1 : t.followers - 1 };
            }
            return t;
        }));
    };

    return (
        <div className="p-4 md:p-8 pb-24 md:pb-8 max-w-7xl mx-auto space-y-6 animate-fade-in">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                        <Users className="text-blue-400" /> {t.social_trading}
                    </h1>
                    <p className="text-slate-400 text-sm mt-1">Copy top performing traders automatically</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Top Stats Cards */}
                <div className="bg-slate-800/50 backdrop-blur-md border border-slate-700/50 p-6 rounded-2xl">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-blue-500/20 rounded-xl">
                            <Users className="w-6 h-6 text-blue-400" />
                        </div>
                        <div>
                            <p className="text-slate-400 text-sm">{t.active_traders}</p>
                            <p className="text-2xl font-bold text-white">24.5k</p>
                        </div>
                    </div>
                </div>
                <div className="bg-slate-800/50 backdrop-blur-md border border-slate-700/50 p-6 rounded-2xl">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-green-500/20 rounded-xl">
                            <TrendingUp className="w-6 h-6 text-green-400" />
                        </div>
                        <div>
                            <p className="text-slate-400 text-sm">{t.total_profit_paid}</p>
                            <p className="text-2xl font-bold text-white">$1.2M+</p>
                        </div>
                    </div>
                </div>
                <div className="bg-slate-800/50 backdrop-blur-md border border-slate-700/50 p-6 rounded-2xl">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-purple-500/20 rounded-xl">
                            <Award className="w-6 h-6 text-purple-400" />
                        </div>
                        <div>
                            <p className="text-slate-400 text-sm">{t.top_win_rate}</p>
                            <p className="text-2xl font-bold text-white">96%</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Leaderboard Table */}
            <div className="bg-slate-800/50 backdrop-blur-md border border-slate-700/50 rounded-2xl overflow-hidden">
                <div className="p-6 border-b border-slate-700/50">
                    <h2 className="text-lg font-bold text-white">{t.top_traders_leaderboard}</h2>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-slate-900/50 text-slate-400 text-sm uppercase tracking-wider">
                                <th className="p-4">{t.rank}</th>
                                <th className="p-4">{t.trader}</th>
                                <th className="p-4">{t.winning_rate}</th>
                                <th className="p-4">{t.total_profit}</th>
                                <th className="p-4">{t.risk_level}</th>
                                <th className="p-4">{t.followers}</th>
                                <th className="p-4 text-right">{t.action}</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-700/50">
                            {traders.map((trader, index) => (
                                <tr key={trader.id} className="hover:bg-slate-700/30 transition-colors">
                                    <td className="p-4">
                                        <div className={`w-8 h-8 flex items-center justify-center rounded-full font-bold ${index === 0 ? 'bg-yellow-500/20 text-yellow-400' :
                                            index === 1 ? 'bg-slate-400/20 text-slate-300' :
                                                index === 2 ? 'bg-orange-500/20 text-orange-400' :
                                                    'text-slate-500'
                                            }`}>
                                            {index + 1}
                                        </div>
                                    </td>
                                    <td className="p-4">
                                        <div className="flex items-center gap-3">
                                            <img src={trader.avatar} alt={trader.name} className="w-10 h-10 rounded-full border-2 border-slate-700" />
                                            <span className="font-medium text-white">{trader.name}</span>
                                        </div>
                                    </td>
                                    <td className="p-4">
                                        <span className="text-green-400 font-bold">{trader.winRate}%</span>
                                    </td>
                                    <td className="p-4">
                                        <span className="text-white">${trader.totalProfit.toLocaleString()}</span>
                                    </td>
                                    <td className="p-4">
                                        <span className={`px-2 py-1 rounded text-xs font-bold ${trader.riskLevel === 'Low' ? 'bg-green-500/20 text-green-400' :
                                            trader.riskLevel === 'Medium' ? 'bg-yellow-500/20 text-yellow-400' :
                                                'bg-red-500/20 text-red-400'
                                            }`}>
                                            {trader.riskLevel}
                                        </span>
                                    </td>
                                    <td className="p-4 text-slate-400">
                                        {trader.followers.toLocaleString()}
                                    </td>
                                    <td className="p-4 text-right">
                                        <button
                                            onClick={() => handleCopy(trader.id)}
                                            className={`px-4 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-2 ml-auto ${trader.isCopying
                                                ? 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                                                : 'bg-blue-600 text-white hover:bg-blue-500 shadow-lg shadow-blue-900/20'
                                                }`}
                                        >
                                            {trader.isCopying ? (
                                                <>
                                                    <Check size={16} /> {t.copying}
                                                </>
                                            ) : (
                                                <>
                                                    <Copy size={16} /> {t.copy}
                                                </>
                                            )}
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default SocialPage;
