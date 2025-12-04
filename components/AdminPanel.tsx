
import React, { useState } from 'react';
import { UserProfile, Transaction, SystemConfig, PaymentMethod } from '../types';
import { Users, Search, DollarSign, Shield, PlusCircle, CreditCard, Save, Wallet, Smartphone, Inbox, CheckCircle, XCircle, Eye, X, LogOut, Edit, Trash2, Palette, MessageSquare } from 'lucide-react';
import PaymentMethodEditor from './PaymentMethodEditor';
import ThemeEditor from './ThemeEditor';
import AdminChatPanel from './AdminChatPanel';

import { useLanguage } from '../contexts/LanguageContext';

interface AdminPanelProps {
    users: UserProfile[];
    onUpdateBalance: (userId: string, amount: number) => void;
    config: SystemConfig;
    onUpdateConfig: (config: SystemConfig) => void;
    transactions: Transaction[];
    onApproveTransaction: (tx: Transaction) => void;
    onRejectTransaction: (tx: Transaction) => void;
    onLogout: () => void;
    conversations: import('../types').Conversation[];
    messages: import('../types').ChatMessage[];
    onSendMessage: (userId: string, text: string) => void;
    onMarkAsRead: (userId: string) => void;
}

type AdminTab = 'USERS' | 'REQUESTS' | 'SETTINGS' | 'PAYMENTS' | 'THEME' | 'CHAT';

const AdminPanel: React.FC<AdminPanelProps> = ({
    users,
    onUpdateBalance,
    config,
    onUpdateConfig,
    transactions,
    onApproveTransaction,
    onRejectTransaction,
    onLogout,
    conversations,
    messages,
    onSendMessage,
    onMarkAsRead
}) => {
    const [activeTab, setActiveTab] = useState<AdminTab>('REQUESTS');
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
    const [amount, setAmount] = useState('');
    const [previewImage, setPreviewImage] = useState<string | null>(null);

    // Settings State
    const [localConfig, setLocalConfig] = useState<SystemConfig>(config);
    const [savedMsg, setSavedMsg] = useState(false);

    // Payment Methods State
    const [isPaymentEditorOpen, setIsPaymentEditorOpen] = useState(false);
    const [editingPayment, setEditingPayment] = useState<PaymentMethod | undefined>(undefined);

    // Theme State
    const [isThemeEditorOpen, setIsThemeEditorOpen] = useState(false);

    const { t } = useLanguage();

    const filteredUsers = users.filter(u =>
        u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        u.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const pendingTransactions = transactions.filter(tx => tx.status === 'PENDING' && tx.type === 'DEPOSIT');

    const handleAddFunds = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedUser || !amount) return;

        onUpdateBalance(selectedUser.id, parseFloat(amount));
        setAmount('');
        setSelectedUser(null);
    };

    const handleSaveConfig = (e: React.FormEvent) => {
        e.preventDefault();
        onUpdateConfig(localConfig);
        setSavedMsg(true);
        setTimeout(() => setSavedMsg(false), 3000);
    };

    const handleAddPaymentMethod = (methodData: Omit<PaymentMethod, 'id' | 'createdAt'>) => {
        const newMethod: PaymentMethod = {
            ...methodData,
            id: Date.now().toString(),
            createdAt: Date.now()
        };

        const updatedConfig = {
            ...localConfig,
            paymentMethods: [...localConfig.paymentMethods, newMethod]
        };

        setLocalConfig(updatedConfig);
        onUpdateConfig(updatedConfig);
        setIsPaymentEditorOpen(false);
        setEditingPayment(undefined);
    };

    const handleEditPaymentMethod = (methodData: Omit<PaymentMethod, 'id' | 'createdAt'>) => {
        if (!editingPayment) return;

        const updatedMethods = localConfig.paymentMethods.map(m =>
            m.id === editingPayment.id
                ? { ...m, ...methodData }
                : m
        );

        const updatedConfig = {
            ...localConfig,
            paymentMethods: updatedMethods
        };

        setLocalConfig(updatedConfig);
        onUpdateConfig(updatedConfig);
        setIsPaymentEditorOpen(false);
        setEditingPayment(undefined);
    };

    const handleDeletePaymentMethod = (methodId: string) => {
        if (!confirm('Are you sure you want to delete this payment method?')) return;

        const updatedConfig = {
            ...localConfig,
            paymentMethods: localConfig.paymentMethods.filter(m => m.id !== methodId)
        };

        setLocalConfig(updatedConfig);
        onUpdateConfig(updatedConfig);
    };

    const handleTogglePaymentMethod = (methodId: string) => {
        const updatedMethods = localConfig.paymentMethods.map(m =>
            m.id === methodId ? { ...m, enabled: !m.enabled } : m
        );

        const updatedConfig = {
            ...localConfig,
            paymentMethods: updatedMethods
        };

        setLocalConfig(updatedConfig);
        onUpdateConfig(updatedConfig);
    };

    const handleApplyTheme = (theme: import('../types').ThemeColors) => {
        const updatedConfig = {
            ...localConfig,
            activeTheme: theme
        };

        setLocalConfig(updatedConfig);
        onUpdateConfig(updatedConfig);
    };

    const handleSaveCustomTheme = (theme: import('../types').ThemeColors) => {
        const updatedConfig = {
            ...localConfig,
            customThemes: [...localConfig.customThemes, theme]
        };

        setLocalConfig(updatedConfig);
        onUpdateConfig(updatedConfig);
    };


    return (
        <div className="min-h-screen flex flex-col bg-trade-bg">
            {/* Admin Header */}
            <header className="bg-trade-panel border-b border-slate-800 px-6 py-4 flex justify-between items-center sticky top-0 z-50">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-red-600/20 rounded-lg flex items-center justify-center">
                        <Shield className="w-6 h-6 text-red-500" />
                    </div>
                    <div>
                        <h1 className="text-xl font-bold text-white tracking-tight">OPEN TRADING <span className="text-red-500">ADMIN</span></h1>
                        <p className="text-xs text-slate-500 uppercase tracking-widest font-bold">Control Center</p>
                    </div>
                </div>

                <button
                    onClick={onLogout}
                    className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-red-400 rounded-lg transition-colors font-bold text-sm"
                >
                    <LogOut className="w-4 h-4" />
                    {t.logout}
                </button>
            </header>

            <div className="flex-1 max-w-7xl mx-auto w-full p-6">
                <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h2 className="text-2xl font-bold text-white mb-1">Dashboard Overview</h2>
                        <p className="text-slate-400">Manage platform activities and user funds</p>
                    </div>

                    <div className="flex bg-trade-panel p-1 rounded-xl border border-slate-700">
                        <TabButton
                            active={activeTab === 'REQUESTS'}
                            onClick={() => setActiveTab('REQUESTS')}
                            icon={<Inbox className="w-4 h-4" />}
                            label={t.deposit_requests}
                            count={pendingTransactions.length}
                            accent="red"
                        />
                        <TabButton
                            active={activeTab === 'USERS'}
                            onClick={() => setActiveTab('USERS')}
                            icon={<Users className="w-4 h-4" />}
                            label={t.users}
                            accent="blue"
                        />
                        <TabButton
                            active={activeTab === 'PAYMENTS'}
                            onClick={() => setActiveTab('PAYMENTS')}
                            icon={<CreditCard className="w-4 h-4" />}
                            label={t.payment_methods}
                            accent="green"
                        />
                        <TabButton
                            active={activeTab === 'THEME'}
                            onClick={() => setActiveTab('THEME')}
                            icon={<Palette className="w-4 h-4" />}
                            label={t.theme_editor}
                            accent="orange"
                        />
                        <TabButton
                            active={activeTab === 'CHAT'}
                            onClick={() => setActiveTab('CHAT')}
                            icon={<MessageSquare className="w-4 h-4" />}
                            label={t.support_chat}
                            count={conversations.reduce((acc, c) => acc + c.unreadCount, 0)}
                            accent="blue"
                        />
                        <TabButton
                            active={activeTab === 'SETTINGS'}
                            onClick={() => setActiveTab('SETTINGS')}
                            icon={<Wallet className="w-4 h-4" />}
                            label={t.deposit_settings}
                            accent="purple"
                        />
                    </div>
                </div>

                {activeTab === 'REQUESTS' && (
                    <div className="bg-trade-panel border border-slate-800 rounded-xl overflow-hidden shadow-2xl">
                        <div className="p-6 border-b border-slate-800 bg-gradient-to-r from-trade-surface to-transparent">
                            <h3 className="font-bold text-white flex items-center gap-2 text-lg">
                                <Inbox className="w-5 h-5 text-red-500" /> {t.deposit_requests}
                            </h3>
                        </div>
                        <div className="overflow-x-auto">
                            {pendingTransactions.length === 0 ? (
                                <div className="text-center py-20 text-slate-500">
                                    <CheckCircle className="w-16 h-16 mx-auto mb-4 opacity-20 text-green-500" />
                                    <p className="text-lg">{t.no_pending_deposits}</p>
                                    <p className="text-sm mt-1 opacity-50">All caught up!</p>
                                </div>
                            ) : (
                                <table className="w-full text-left">
                                    <thead className="bg-slate-900/50 text-slate-400 uppercase text-xs font-bold">
                                        <tr>
                                            <th className="px-6 py-4">{t.users}</th>
                                            <th className="px-6 py-4">{t.amount}</th>
                                            <th className="px-6 py-4">Method</th>
                                            <th className="px-6 py-4">Proof</th>
                                            <th className="px-6 py-4 text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-800/50">
                                        {pendingTransactions.map(tx => (
                                            <tr key={tx.id} className="hover:bg-white/5 transition-colors group">
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center font-bold text-slate-500">
                                                            {tx.userName?.charAt(0)}
                                                        </div>
                                                        <div>
                                                            <div className="font-bold text-white">{tx.userName}</div>
                                                            <div className="text-xs text-slate-500">{new Date(tx.date).toLocaleString()}</div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className="font-mono font-bold text-green-400 text-lg">
                                                        ${tx.amount.toFixed(2)}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className="bg-slate-800 text-slate-300 px-3 py-1 rounded-full text-xs font-bold border border-slate-700">
                                                        {tx.method}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    {tx.proofImage ? (
                                                        <button
                                                            onClick={() => setPreviewImage(tx.proofImage || null)}
                                                            className="flex items-center gap-2 text-blue-400 hover:text-white transition-colors text-sm font-bold px-3 py-1.5 rounded-lg hover:bg-blue-500/20"
                                                        >
                                                            <Eye className="w-4 h-4" /> {t.view_proof}
                                                        </button>
                                                    ) : (
                                                        <span className="text-slate-600 text-xs italic flex items-center gap-1">
                                                            <XCircle className="w-3 h-3" /> No Image
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4 text-right">
                                                    <div className="flex justify-end gap-3 opacity-100 lg:opacity-60 lg:group-hover:opacity-100 transition-opacity">
                                                        <button
                                                            onClick={() => onRejectTransaction(tx)}
                                                            className="bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white px-4 py-2 rounded-lg text-sm font-bold transition-colors flex items-center gap-2"
                                                        >
                                                            <XCircle className="w-4 h-4" /> {t.reject}
                                                        </button>
                                                        <button
                                                            onClick={() => onApproveTransaction(tx)}
                                                            className="bg-green-500/10 hover:bg-green-500 text-green-500 hover:text-white px-4 py-2 rounded-lg text-sm font-bold transition-colors flex items-center gap-2 shadow-lg shadow-green-900/20"
                                                        >
                                                            <CheckCircle className="w-4 h-4" /> {t.approve}
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </div>
                    </div>
                )}

                {activeTab === 'USERS' && (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* User List */}
                        <div className="lg:col-span-2 bg-trade-panel border border-slate-800 rounded-xl overflow-hidden shadow-xl">
                            <div className="p-6 border-b border-slate-800 flex justify-between items-center gap-4 bg-gradient-to-r from-trade-surface to-transparent">
                                <h3 className="font-bold text-white flex items-center gap-2 text-lg">
                                    <Users className="w-5 h-5 text-blue-500" /> {t.users} <span className="text-slate-500 text-sm">({users.length})</span>
                                </h3>
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                                    <input
                                        type="text"
                                        placeholder="Search users..."
                                        value={searchTerm}
                                        onChange={e => setSearchTerm(e.target.value)}
                                        className="bg-slate-900 border border-slate-700 rounded-lg pl-10 pr-4 py-2 text-sm text-white focus:outline-none focus:border-blue-500 w-64 transition-colors"
                                    />
                                </div>
                            </div>

                            <div className="overflow-x-auto max-h-[600px]">
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-slate-900/50 text-slate-400 uppercase text-xs font-bold sticky top-0 backdrop-blur-md">
                                        <tr>
                                            <th className="px-6 py-4">{t.full_name}</th>
                                            <th className="px-6 py-4">{t.balance}</th>
                                            <th className="px-6 py-4">Role</th>
                                            <th className="px-6 py-4 text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-800">
                                        {filteredUsers.map(user => (
                                            <tr key={user.id} className={`hover:bg-white/5 transition-colors cursor-pointer ${selectedUser?.id === user.id ? 'bg-blue-500/10 border-l-2 border-blue-500' : ''}`} onClick={() => setSelectedUser(user)}>
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center font-bold text-slate-300">
                                                            {user.name.charAt(0)}
                                                        </div>
                                                        <div>
                                                            <div className="font-bold text-white">{user.name}</div>
                                                            <div className="text-xs text-slate-500">{user.email}</div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 font-mono font-bold text-green-400">
                                                    ${user.balance.toFixed(2)}
                                                </td>
                                                <td className="px-6 py-4">
                                                    {user.isAdmin ? (
                                                        <span className="bg-purple-500/20 text-purple-400 px-2 py-0.5 rounded text-xs font-bold">Admin</span>
                                                    ) : (
                                                        <span className="bg-slate-700 text-slate-400 px-2 py-0.5 rounded text-xs font-bold">Trader</span>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4 text-right">
                                                    <button
                                                        onClick={(e) => { e.stopPropagation(); setSelectedUser(user); }}
                                                        className="text-blue-400 hover:text-white text-xs font-bold"
                                                    >
                                                        Manage
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        {/* Actions Panel */}
                        <div className="space-y-6">
                            {/* Add Funds Card */}
                            <div className="bg-trade-panel border border-slate-800 rounded-xl p-6 shadow-xl sticky top-24">
                                <h3 className="font-bold text-white mb-6 flex items-center gap-2 text-lg">
                                    <DollarSign className="w-5 h-5 text-green-500" /> Fund Management
                                </h3>

                                {selectedUser ? (
                                    <form onSubmit={handleAddFunds} className="space-y-6">
                                        <div className="p-4 bg-slate-900/50 rounded-xl border border-slate-700 relative overflow-hidden">
                                            <div className="absolute top-0 left-0 w-1 h-full bg-blue-500"></div>
                                            <div className="text-xs text-slate-400 mb-1 uppercase tracking-wider font-bold">Selected Account</div>
                                            <div className="font-bold text-white text-lg">{selectedUser.name}</div>
                                            <div className="text-xs text-slate-500 mb-3">{selectedUser.email}</div>
                                            <div className="flex justify-between items-end pt-3 border-t border-slate-800">
                                                <span className="text-sm text-slate-400">Current Balance</span>
                                                <span className="text-xl text-green-400 font-mono font-bold">${selectedUser.balance.toFixed(2)}</span>
                                            </div>
                                        </div>

                                        <div>
                                            <label className="text-xs font-bold text-slate-400 uppercase ml-1">Amount to Add ($)</label>
                                            <div className="relative mt-1">
                                                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500">$</span>
                                                <input
                                                    type="number"
                                                    value={amount}
                                                    onChange={e => setAmount(e.target.value)}
                                                    className="w-full bg-slate-900 border border-slate-700 rounded-xl p-4 pl-8 text-white font-bold focus:outline-none focus:border-green-500 transition-colors text-lg"
                                                    placeholder="1000.00"
                                                />
                                            </div>
                                        </div>

                                        <div className="flex gap-3 pt-2">
                                            <button
                                                type="button"
                                                onClick={() => setSelectedUser(null)}
                                                className="flex-1 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-bold text-sm transition-colors"
                                            >
                                                {t.cancel}
                                            </button>
                                            <button
                                                type="submit"
                                                className="flex-[2] py-3 bg-green-500 hover:bg-green-600 text-white rounded-xl font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-green-900/20 transition-all"
                                            >
                                                <PlusCircle className="w-5 h-5" /> {t.confirm}
                                            </button>
                                        </div>
                                    </form>
                                ) : (
                                    <div className="text-center py-12 text-slate-500 border-2 border-dashed border-slate-800 rounded-xl">
                                        <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4">
                                            <Users className="w-8 h-8 opacity-50" />
                                        </div>
                                        <p className="text-sm font-medium">Select a user from the list to manage their wallet.</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'PAYMENTS' && (
                    <div className="max-w-5xl mx-auto">
                        <div className="bg-trade-panel border border-slate-800 rounded-xl shadow-xl overflow-hidden">
                            <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-gradient-to-r from-trade-surface to-transparent">
                                <div>
                                    <h3 className="font-bold text-white flex items-center gap-3 text-xl">
                                        <CreditCard className="w-8 h-8 text-green-500" /> {t.payment_methods}
                                    </h3>
                                    <p className="text-slate-400 mt-2">Manage deposit payment methods available to users</p>
                                </div>
                                <button
                                    onClick={() => {
                                        setEditingPayment(undefined);
                                        setIsPaymentEditorOpen(true);
                                    }}
                                    className="flex items-center gap-2 px-6 py-3 bg-green-500 hover:bg-green-600 text-white rounded-xl font-bold transition-all shadow-lg shadow-green-900/20"
                                >
                                    <PlusCircle className="w-5 h-5" />
                                    {t.add_method}
                                </button>
                            </div>

                            <div className="p-6">
                                {localConfig.paymentMethods.length === 0 ? (
                                    <div className="text-center py-20 text-slate-500">
                                        <CreditCard className="w-16 h-16 mx-auto mb-4 opacity-20" />
                                        <p className="text-lg">{t.no_payment_methods}</p>
                                        <p className="text-sm mt-1 opacity-50">Click "Add Payment Method" to get started</p>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {localConfig.paymentMethods
                                            .sort((a, b) => a.order - b.order)
                                            .map(method => (
                                                <div
                                                    key={method.id}
                                                    className={`p-6 rounded-xl border transition-all ${method.enabled
                                                        ? 'bg-trade-surface border-slate-700'
                                                        : 'bg-slate-900/50 border-slate-800 opacity-60'
                                                        }`}
                                                >
                                                    <div className="flex justify-between items-start mb-4">
                                                        <div className="flex items-center gap-3">
                                                            <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${method.enabled ? 'bg-green-500/20' : 'bg-slate-700'
                                                                }`}>
                                                                {method.icon === 'bank' && <CreditCard className="w-6 h-6 text-green-500" />}
                                                                {method.icon === 'bitcoin' && <span className="text-2xl">₿</span>}
                                                                {method.icon === 'usdt' && <DollarSign className="w-6 h-6 text-green-500" />}
                                                                {method.icon === 'phone' && <Smartphone className="w-6 h-6 text-green-500" />}
                                                                {method.icon === 'building' && <CreditCard className="w-6 h-6 text-green-500" />}
                                                            </div>
                                                            <div>
                                                                <h4 className="font-bold text-white">{method.name}</h4>
                                                                <span className="text-xs text-slate-400 uppercase">
                                                                    {method.type === 'BANK' && t.bank_transfer}
                                                                    {method.type === 'CRYPTO' && t.crypto}
                                                                    {method.type === 'EWALLET' && t.ewallet}
                                                                    {method.type === 'EXCHANGE' && t.exchange}
                                                                </span>
                                                            </div>
                                                        </div>
                                                        <div className="flex items-center gap-2">
                                                            <button
                                                                onClick={() => handleTogglePaymentMethod(method.id)}
                                                                className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors ${method.enabled
                                                                    ? 'bg-green-500/20 text-green-400 hover:bg-green-500/30'
                                                                    : 'bg-slate-700 text-slate-400 hover:bg-slate-600'
                                                                    }`}
                                                            >
                                                                {method.enabled ? t.enable_method : t.disable_method}
                                                            </button>
                                                        </div>
                                                    </div>

                                                    <div className="bg-black/20 p-3 rounded border border-slate-800 mb-4">
                                                        <p className="text-xs text-slate-400 mb-1 uppercase font-bold">{t.account_details}</p>
                                                        <p className="text-sm text-white font-mono break-all">{method.accountDetails}</p>
                                                    </div>

                                                    <div className="flex gap-2">
                                                        <button
                                                            onClick={() => {
                                                                setEditingPayment(method);
                                                                setIsPaymentEditorOpen(true);
                                                            }}
                                                            className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 rounded-lg text-sm font-bold transition-colors"
                                                        >
                                                            <Edit className="w-4 h-4" />
                                                            {t.edit_method}
                                                        </button>
                                                        <button
                                                            onClick={() => handleDeletePaymentMethod(method.id)}
                                                            className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg text-sm font-bold transition-colors"
                                                        >
                                                            <Trash2 className="w-4 h-4" />
                                                            {t.delete_method}
                                                        </button>
                                                    </div>
                                                </div>
                                            ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'THEME' && (
                    <div className="max-w-4xl mx-auto">
                        <div className="bg-trade-panel border border-slate-800 rounded-xl shadow-xl overflow-hidden">
                            <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-gradient-to-r from-trade-surface to-transparent">
                                <div>
                                    <h3 className="font-bold text-white flex items-center gap-3 text-xl">
                                        <Palette className="w-8 h-8 text-orange-500" /> {t.theme_editor}
                                    </h3>
                                    <p className="text-slate-400 mt-2">Customize platform colors and appearance</p>
                                </div>
                                <button
                                    onClick={() => setIsThemeEditorOpen(true)}
                                    className="flex items-center gap-2 px-6 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-xl font-bold transition-all shadow-lg shadow-orange-900/20"
                                >
                                    <Palette className="w-5 h-5" />
                                    {t.theme_editor}
                                </button>
                            </div>

                            <div className="p-6">
                                <div className="mb-6">
                                    <h4 className="text-lg font-bold text-white mb-4">Current Theme</h4>
                                    <div className="p-6 rounded-xl border border-slate-700 bg-trade-surface">
                                        <div className="flex items-center justify-between mb-4">
                                            <div>
                                                <h5 className="font-bold text-white text-lg">{localConfig.activeTheme.name}</h5>
                                                <p className="text-sm text-slate-400">Active theme</p>
                                            </div>
                                        </div>
                                        <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
                                            <div className="text-center">
                                                <div
                                                    className="w-full h-16 rounded-lg mb-2 border-2 border-slate-700"
                                                    style={{ backgroundColor: localConfig.activeTheme.primary }}
                                                />
                                                <p className="text-xs text-slate-400">Primary</p>
                                            </div>
                                            <div className="text-center">
                                                <div
                                                    className="w-full h-16 rounded-lg mb-2 border-2 border-slate-700"
                                                    style={{ backgroundColor: localConfig.activeTheme.accent }}
                                                />
                                                <p className="text-xs text-slate-400">Accent</p>
                                            </div>
                                            <div className="text-center">
                                                <div
                                                    className="w-full h-16 rounded-lg mb-2 border-2 border-slate-700"
                                                    style={{ backgroundColor: localConfig.activeTheme.background }}
                                                />
                                                <p className="text-xs text-slate-400">Background</p>
                                            </div>
                                            <div className="text-center">
                                                <div
                                                    className="w-full h-16 rounded-lg mb-2 border-2 border-slate-700"
                                                    style={{ backgroundColor: localConfig.activeTheme.surface }}
                                                />
                                                <p className="text-xs text-slate-400">Surface</p>
                                            </div>
                                            <div className="text-center">
                                                <div
                                                    className="w-full h-16 rounded-lg mb-2 border-2 border-slate-700"
                                                    style={{ backgroundColor: localConfig.activeTheme.success }}
                                                />
                                                <p className="text-xs text-slate-400">Success</p>
                                            </div>
                                            <div className="text-center">
                                                <div
                                                    className="w-full h-16 rounded-lg mb-2 border-2 border-slate-700"
                                                    style={{ backgroundColor: localConfig.activeTheme.danger }}
                                                />
                                                <p className="text-xs text-slate-400">Danger</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {localConfig.customThemes.length > 0 && (
                                    <div>
                                        <h4 className="text-lg font-bold text-white mb-4">Custom Themes ({localConfig.customThemes.length})</h4>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            {localConfig.customThemes.map((theme, idx) => (
                                                <div key={idx} className="p-4 rounded-xl border border-slate-700 bg-trade-surface">
                                                    <h5 className="font-bold text-white mb-3">{theme.name}</h5>
                                                    <div className="flex gap-2">
                                                        <div className="w-8 h-8 rounded" style={{ backgroundColor: theme.primary }} />
                                                        <div className="w-8 h-8 rounded" style={{ backgroundColor: theme.accent }} />
                                                        <div className="w-8 h-8 rounded" style={{ backgroundColor: theme.surface }} />
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'CHAT' && (
                    <div className="max-w-6xl mx-auto">
                        <AdminChatPanel
                            conversations={conversations}
                            messages={messages}
                            onSendMessage={onSendMessage}
                            onMarkAsRead={onMarkAsRead}
                        />
                    </div>
                )}

                {activeTab === 'SETTINGS' && (
                    <div className="max-w-3xl mx-auto">
                        <div className="bg-trade-panel border border-slate-800 rounded-xl shadow-xl overflow-hidden">
                            <div className="p-8 border-b border-slate-800 bg-gradient-to-r from-trade-surface to-transparent">
                                <h3 className="font-bold text-white flex items-center gap-3 text-xl">
                                    <Wallet className="w-8 h-8 text-purple-500" /> {t.deposit_settings}
                                </h3>
                                <p className="text-slate-400 mt-2">Configure the wallet addresses displayed to users during deposit.</p>
                            </div>

                            <div className="p-8">
                                <form onSubmit={handleSaveConfig} className="space-y-8">
                                    {/* Cash Wallet */}
                                    <div className="space-y-3">
                                        <label className="text-xs font-bold text-slate-300 uppercase flex items-center gap-2">
                                            <div className="p-1.5 bg-red-500/10 rounded">
                                                <Smartphone className="w-4 h-4 text-red-500" />
                                            </div>
                                            {t.cash_number}
                                        </label>
                                        <input
                                            type="text"
                                            value={localConfig.cashWalletNumber}
                                            onChange={e => setLocalConfig({ ...localConfig, cashWalletNumber: e.target.value })}
                                            className="w-full bg-slate-900 border border-slate-700 rounded-xl p-4 text-white font-mono focus:outline-none focus:border-red-500 transition-colors"
                                            placeholder="010xxxxxxxx"
                                        />
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        {/* USDT Address */}
                                        <div className="space-y-3">
                                            <label className="text-xs font-bold text-slate-300 uppercase flex items-center gap-2">
                                                <div className="w-7 h-7 bg-green-500/10 rounded flex items-center justify-center">
                                                    <div className="w-2 h-2 rounded-full bg-green-500"></div>
                                                </div>
                                                {t.usdt_address}
                                            </label>
                                            <input
                                                type="text"
                                                value={localConfig.usdtAddress}
                                                onChange={e => setLocalConfig({ ...localConfig, usdtAddress: e.target.value })}
                                                className="w-full bg-slate-900 border border-slate-700 rounded-xl p-4 text-white font-mono focus:outline-none focus:border-green-500 transition-colors text-sm"
                                            />
                                        </div>

                                        {/* Bitcoin Address */}
                                        <div className="space-y-3">
                                            <label className="text-xs font-bold text-slate-300 uppercase flex items-center gap-2">
                                                <div className="w-7 h-7 bg-orange-500/10 rounded flex items-center justify-center">
                                                    <div className="w-2 h-2 rounded-full bg-orange-500"></div>
                                                </div>
                                                {t.btc_address}
                                            </label>
                                            <input
                                                type="text"
                                                value={localConfig.btcAddress}
                                                onChange={e => setLocalConfig({ ...localConfig, btcAddress: e.target.value })}
                                                className="w-full bg-slate-900 border border-slate-700 rounded-xl p-4 text-white font-mono focus:outline-none focus:border-orange-500 transition-colors text-sm"
                                            />
                                        </div>
                                    </div>

                                    {/* Bank Info */}
                                    <div className="space-y-3">
                                        <label className="text-xs font-bold text-slate-300 uppercase flex items-center gap-2">
                                            <div className="p-1.5 bg-blue-500/10 rounded">
                                                <CreditCard className="w-4 h-4 text-blue-400" />
                                            </div>
                                            {t.bank_info}
                                        </label>
                                        <textarea
                                            value={localConfig.bankInfo}
                                            onChange={e => setLocalConfig({ ...localConfig, bankInfo: e.target.value })}
                                            className="w-full bg-slate-900 border border-slate-700 rounded-xl p-4 text-white font-mono focus:outline-none focus:border-blue-500 transition-colors min-h-[100px]"
                                        />
                                    </div>

                                    <div className="pt-4 border-t border-slate-800">
                                        <button
                                            type="submit"
                                            className="w-full md:w-auto px-12 py-4 bg-trade-accent hover:bg-blue-600 text-white font-bold rounded-xl shadow-lg shadow-blue-900/20 flex items-center justify-center gap-3 transition-all ml-auto"
                                        >
                                            <Save className="w-5 h-5" />
                                            {savedMsg ? t.success : t.save_settings}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Payment Method Editor Modal */}
            {isPaymentEditorOpen && (
                <PaymentMethodEditor
                    method={editingPayment}
                    onSave={editingPayment ? handleEditPaymentMethod : handleAddPaymentMethod}
                    onClose={() => {
                        setIsPaymentEditorOpen(false);
                        setEditingPayment(undefined);
                    }}
                />
            )}

            {/* Theme Editor Modal */}
            {isThemeEditorOpen && (
                <ThemeEditor
                    currentTheme={localConfig.activeTheme}
                    customThemes={localConfig.customThemes}
                    onApplyTheme={handleApplyTheme}
                    onSaveCustomTheme={handleSaveCustomTheme}
                    onClose={() => setIsThemeEditorOpen(false)}
                />
            )}

            {/* Image Preview Modal */}
            {previewImage && (
                <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-black/95 backdrop-blur-sm" onClick={() => setPreviewImage(null)}>
                    <div className="relative w-full max-w-5xl h-full max-h-[90vh] flex flex-col items-center justify-center">
                        <button
                            onClick={() => setPreviewImage(null)}
                            className="absolute -top-12 right-0 text-slate-400 hover:text-white flex items-center gap-2 transition-colors"
                        >
                            <span className="font-bold uppercase text-xs tracking-widest">Close Preview</span>
                            <div className="bg-white/10 p-2 rounded-full">
                                <X className="w-6 h-6" />
                            </div>
                        </button>
                        <img
                            src={previewImage}
                            alt="Proof"
                            className="max-w-full max-h-full object-contain rounded-lg shadow-2xl border border-white/10"
                            onClick={(e) => e.stopPropagation()}
                        />
                    </div>
                </div>
            )}
        </div>
    );
};

const TabButton = ({ active, onClick, icon, label, count, accent }: any) => {
    const activeClass = `bg-${accent}-500 text-white shadow-lg shadow-${accent}-500/20`;
    const inactiveClass = "text-slate-400 hover:text-white hover:bg-white/5";

    return (
        <button
            onClick={onClick}
            className={`flex items-center gap-2 px-6 py-3 rounded-lg text-sm font-bold transition-all ${active ? activeClass : inactiveClass}`}
        >
            {icon}
            {label}
            {count > 0 && (
                <span className={`ml-1 text-[10px] px-1.5 py-0.5 rounded-full ${active ? 'bg-white text-black' : `bg-${accent}-500 text-white`}`}>
                    {count}
                </span>
            )}
        </button>
    );
};

export default AdminPanel;
