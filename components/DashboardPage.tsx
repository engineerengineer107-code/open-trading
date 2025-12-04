import React from 'react';
import { UserProfile, Trade, Asset } from '../types';
import { TrendingUp, TrendingDown, Wallet, Activity, Clock, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

interface DashboardPageProps {
    currentUser: UserProfile;
    trades: Trade[];
    onNavigate: (view: 'TRADE') => void;
}

const DashboardPage: React.FC<DashboardPageProps> = ({ currentUser, trades, onNavigate }) => {
    const { t } = useLanguage();

    // Calculate Stats
    const totalTrades = trades.length;
    const wonTrades = trades.filter(t => t.status === 'WON').length;
    const winRate = totalTrades > 0 ? ((wonTrades / totalTrades) * 100).toFixed(1) : '0.0';

    const totalProfit = trades.reduce((acc, t) => {
        if (t.status === 'WON') {
            return acc + (t.amount * (t.payout / 100));
        } else if (t.status === 'LOST') {
            return acc - t.amount;
        }
        return acc;
    }, 0);

    return (
        <div className="flex-1 h-full overflow-y-auto bg-trade-bg p-4 pb-24 md:pb-4">
            <div className="max-w-5xl mx-auto space-y-8">

                {/* Header */}
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-3xl font-black text-white mb-1">Dashboard</h1>
                        <p className="text-slate-400">{t.welcome}, <span className="text-trade-accent">{currentUser.name}</span></p>
                    </div>
                    <button
                        onClick={() => onNavigate('TRADE')}
                        className="bg-trade-accent hover:bg-blue-600 text-white px-6 py-2 rounded-xl font-bold transition-colors shadow-lg shadow-blue-900/20"
                    >
                        {t.trade}
                    </button>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {/* Balance Card */}
                    <div className="bg-trade-surface border border-slate-800 p-6 rounded-2xl relative overflow-hidden group hover:border-slate-700 transition-colors">
                        <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                            <Wallet size={48} className="text-trade-accent" />
                        </div>
                        <p className="text-slate-400 text-sm font-medium uppercase mb-2">{t.total_balance}</p>
                        <h3 className="text-3xl font-black text-white font-mono">
                            ${currentUser.balance.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </h3>
                    </div>

                    {/* Net Profit Card */}
                    <div className="bg-trade-surface border border-slate-800 p-6 rounded-2xl relative overflow-hidden group hover:border-slate-700 transition-colors">
                        <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                            <Activity size={48} className={totalProfit >= 0 ? "text-green-500" : "text-red-500"} />
                        </div>
                        <p className="text-slate-400 text-sm font-medium uppercase mb-2">{t.total_profit}</p>
                        <h3 className={`text-3xl font-black font-mono ${totalProfit >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                            {totalProfit >= 0 ? '+' : ''}${totalProfit.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </h3>
                    </div>

                    {/* Win Rate Card */}
                    <div className="bg-trade-surface border border-slate-800 p-6 rounded-2xl relative overflow-hidden group hover:border-slate-700 transition-colors">
                        <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                            <TrendingUp size={48} className="text-purple-500" />
                        </div>
                        <p className="text-slate-400 text-sm font-medium uppercase mb-2">{t.winning_rate}</p>
                        <h3 className="text-3xl font-black text-white font-mono">{winRate}%</h3>
                    </div>

                    {/* Total Trades Card */}
                    <div className="bg-trade-surface border border-slate-800 p-6 rounded-2xl relative overflow-hidden group hover:border-slate-700 transition-colors">
                        <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                            <Clock size={48} className="text-orange-500" />
                        </div>
                        <p className="text-slate-400 text-sm font-medium uppercase mb-2">{t.total_trades}</p>
                        <h3 className="text-3xl font-black text-white font-mono">{totalTrades}</h3>
                    </div>
                </div>

                {/* Recent Activity */}
                <div className="bg-trade-surface border border-slate-800 rounded-2xl overflow-hidden">
                    <div className="p-6 border-b border-slate-800">
                        <h2 className="text-xl font-bold text-white">{t.recent_activity}</h2>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-slate-900/50 text-slate-400 text-xs uppercase font-bold">
                                <tr>
                                    <th className="p-4">{t.asset}</th>
                                    <th className="p-4">Type</th>
                                    <th className="p-4">{t.amount}</th>
                                    <th className="p-4">Entry</th>
                                    <th className="p-4">Exit</th>
                                    <th className="p-4">Result</th>
                                    <th className="p-4">Date</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-800">
                                {trades.slice().reverse().map((trade) => (
                                    <tr key={trade.id} className="hover:bg-slate-800/30 transition-colors">
                                        <td className="p-4 font-bold text-white">{trade.asset.symbol}</td>
                                        <td className="p-4">
                                            <span className={`flex items-center gap-1 font-bold text-xs px-2 py-1 rounded-md w-fit ${trade.direction === 'UP' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
                                                }`}>
                                                {trade.direction === 'UP' ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                                                {trade.direction === 'UP' ? t.up : t.down}
                                            </span>
                                        </td>
                                        <td className="p-4 font-mono text-slate-300">${trade.amount}</td>
                                        <td className="p-4 font-mono text-slate-400">{trade.entryPrice.toFixed(5)}</td>
                                        <td className="p-4 font-mono text-slate-400">{trade.exitPrice?.toFixed(5) || '-'}</td>
                                        <td className="p-4">
                                            <span className={`font-bold text-xs px-2 py-1 rounded-md ${trade.status === 'WON' ? 'bg-green-500/20 text-green-400' :
                                                trade.status === 'LOST' ? 'bg-red-500/20 text-red-400' :
                                                    'bg-slate-700 text-slate-300'
                                                }`}>
                                                {trade.status}
                                            </span>
                                        </td>
                                        <td className="p-4 text-slate-500 text-sm">
                                            {new Date(trade.startTime).toLocaleDateString()} {new Date(trade.startTime).toLocaleTimeString()}
                                        </td>
                                    </tr>
                                ))}
                                {trades.length === 0 && (
                                    <tr>
                                        <td colSpan={7} className="p-8 text-center text-slate-500">
                                            {t.no_history}
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default DashboardPage;
