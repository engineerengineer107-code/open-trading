
import React from 'react';
import { LayoutDashboard, Briefcase, Menu, Wallet, BarChart2, Users } from 'lucide-react';
import { ViewType } from '../types';
import { useLanguage } from '../contexts/LanguageContext';

interface MobileNavbarProps {
    currentView: ViewType;
    onViewChange: (view: ViewType) => void;
    onOpenWallet: () => void;
    onToggleMenu: () => void;
}

const MobileNavbar: React.FC<MobileNavbarProps> = ({ currentView, onViewChange, onOpenWallet, onToggleMenu }) => {
    const { t } = useLanguage();

    return (
        <div className="md:hidden fixed bottom-0 left-0 right-0 bg-trade-panel border-t border-slate-800/50 px-6 py-2 z-50 pb-safe">
            <nav className="flex justify-between items-center">
                <NavItem
                    icon={<LayoutDashboard className="w-6 h-6" />}
                    active={currentView === 'TRADE'}
                    label={t.trade}
                    onClick={() => onViewChange('TRADE')}
                />
                <NavItem icon={<Briefcase size={20} />} label={t.trades} active={currentView === 'TRADES'} onClick={() => onViewChange('TRADES')} />
                <NavItem icon={<Users size={20} />} label={t.social_trading} active={currentView === 'SOCIAL'} onClick={() => onViewChange('SOCIAL')} />
                <NavItem
                    icon={<BarChart2 className="w-6 h-6" />}
                    active={currentView === 'MARKET'}
                    label={t.market_analysis}
                    onClick={() => onViewChange('MARKET')}
                />

                {/* Center Wallet Button */}
                <div className="relative -top-5">
                    <button
                        onClick={onOpenWallet}
                        className="w-14 h-14 rounded-full bg-trade-accent flex items-center justify-center text-white shadow-lg shadow-blue-500/30 border-4 border-trade-bg active:scale-95 transition-transform"
                    >
                        <Wallet className="w-6 h-6" />
                    </button>
                </div>

                <NavItem
                    icon={<LayoutDashboard size={24} />}
                    label="Dashboard"
                    active={currentView === 'DASHBOARD'}
                    onClick={() => onViewChange('DASHBOARD')}
                />
                <NavItem
                    icon={<Wallet className="w-6 h-6" />}
                    label={t.wallet}
                    active={currentView === 'WALLET'}
                    onClick={() => onViewChange('WALLET')}
                />
                <NavItem
                    icon={<Menu className="w-6 h-6" />}
                    active={false}
                    label={t.menu}
                    onClick={onToggleMenu}
                />
            </nav>
        </div>
    );
};

const NavItem: React.FC<{
    icon: React.ReactNode;
    active?: boolean;
    label: string;
    onClick: () => void;
}> = ({ icon, active, label, onClick }) => (
    <button
        onClick={onClick}
        className={`flex flex-col items-center gap-1 p-2 rounded-lg transition-colors ${active ? 'text-trade-accent' : 'text-slate-500 hover:text-slate-300'
            }`}
    >
        {icon}
        <span className="text-[10px] font-bold">{label}</span>
    </button>
);

export default MobileNavbar;
