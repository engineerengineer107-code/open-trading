import React from 'react';
import { LayoutDashboard, Briefcase, HelpCircle, Settings, History, Award, Menu, Wallet, Shield, BarChart2, Home, TrendingUp, LogOut, User, Users } from 'lucide-react';
import { ViewType } from '../types';
import { useLanguage } from '../contexts/LanguageContext';

interface NavbarProps {
    currentView: ViewType;
    onViewChange: (view: ViewType) => void;
    onOpenWallet: () => void;
    isAdmin?: boolean;
}

const Navbar: React.FC<NavbarProps> = ({ currentView, onViewChange, onOpenWallet, isAdmin }) => {
    const { t } = useLanguage();

    return (
        <div className="hidden md:flex w-full bg-trade-panel border-b border-slate-800/50 items-center px-6 py-2 gap-6 z-30 shadow-xl shrink-0" data-tour="navbar">
            <nav className="flex flex-row gap-4 w-full items-center">
                <NavItem
                    icon={<LayoutDashboard className="w-5 h-5" />}
                    active={currentView === 'TRADE'}
                    label={t.trade}
                    onClick={() => onViewChange('TRADE')}
                />
                <NavItem icon={<BarChart2 size={20} />} label={t.market_analysis} active={currentView === 'MARKET'} onClick={() => onViewChange('MARKET')} />
                <NavItem icon={<LayoutDashboard size={20} />} label="Dashboard" active={currentView === 'DASHBOARD'} onClick={() => onViewChange('DASHBOARD')} />
                <NavItem icon={<Users size={20} />} label={t.social_trading} active={currentView === 'SOCIAL'} onClick={() => onViewChange('SOCIAL')} />
                <NavItem
                    icon={<Briefcase className="w-5 h-5" />}
                    active={currentView === 'TRADES'}
                    label={t.trades}
                    onClick={() => onViewChange('TRADES')}
                />
                <NavItem
                    icon={<History className="w-5 h-5" />}
                    active={currentView === 'HISTORY'}
                    label={t.history}
                    onClick={() => onViewChange('HISTORY')}
                />

                <div className="h-8 w-[1px] bg-slate-800 mx-1" />

                <NavItem
                    icon={<Award className="w-5 h-5" />}
                    active={currentView === 'EVENTS'}
                    label={t.events}
                    onClick={() => onViewChange('EVENTS')}
                />

                {/* Admin Button - Only visible if isAdmin is true */}
                {isAdmin && (
                    <NavItem
                        icon={<Shield className="w-5 h-5" />}
                        active={currentView === 'ADMIN'}
                        label={t.admin}
                        onClick={() => onViewChange('ADMIN')}
                    />
                )}

                <div className="ml-auto flex flex-row gap-4">
                    <div className="h-8 w-[1px] bg-slate-700/50 mx-auto"></div>
                    <NavItem
                        icon={<Wallet className="w-5 h-5" />}
                        active={currentView === 'WALLET'}
                        label={t.wallet}
                        onClick={() => onViewChange('WALLET')}
                    />
                    <NavItem
                        icon={<HelpCircle className="w-5 h-5" />}
                        active={currentView === 'HELP'}
                        label={t.help}
                        onClick={() => onViewChange('HELP')}
                    />
                    <NavItem
                        icon={<Settings className="w-5 h-5" />}
                        active={currentView === 'SETTINGS'}
                        label={t.settings}
                        onClick={() => onViewChange('SETTINGS')}
                    />
                </div>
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
        title={label}
        className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all duration-200 relative group ${active
            ? 'text-trade-accent bg-trade-surface shadow-lg shadow-blue-900/20'
            : 'text-trade-muted hover:text-trade-text hover:bg-trade-surface'
            } `}
    >
        {icon}
        <span className="font-medium text-sm">{label}</span>
        {active && <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-8 h-1 bg-trade-accent rounded-t-full" />}
    </button>
);

export default Navbar;
