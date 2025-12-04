
import React, { useState } from 'react';
import { X, CreditCard, Wallet, ArrowDownLeft, ArrowUpRight, History as HistoryIcon, Check, AlertCircle, Bitcoin, DollarSign, Copy, Info, Smartphone, Upload, FileText } from 'lucide-react';
import { Transaction, SystemConfig } from '../types';
import { useLanguage } from '../contexts/LanguageContext';

interface BankingModalProps {
    isOpen: boolean;
    onClose: () => void;
    balance: number;
    onDeposit: (amount: number, method: string, proofImage?: string) => void;
    onWithdraw: (amount: number, method: string) => void;
    transactions: Transaction[];
    systemConfig: SystemConfig;
    userId?: string;
}

type Tab = 'DEPOSIT' | 'WITHDRAW' | 'TRANSACTIONS';

const BankingModal: React.FC<BankingModalProps> = ({
    isOpen,
    onClose,
    balance,
    onDeposit,
    onWithdraw,
    transactions,
    systemConfig,
    userId
}) => {
    const [activeTab, setActiveTab] = useState<Tab>('DEPOSIT');
    const [amount, setAmount] = useState<string>('');
    const [method, setMethod] = useState<string>(() => {
        const firstEnabled = systemConfig.paymentMethods.find(pm => pm.enabled);
        return firstEnabled?.id || '';
    });
    const [processing, setProcessing] = useState(false);
    const [successMsg, setSuccessMsg] = useState<string | null>(null);
    const [copied, setCopied] = useState(false);
    const [proofFile, setProofFile] = useState<File | null>(null);

    const { t } = useLanguage();

    // Filter transactions for current user if userId is provided
    const userTransactions = userId
        ? transactions.filter(tx => tx.userId === userId)
        : transactions;

    if (!isOpen) return null;

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setProofFile(e.target.files[0]);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const val = parseFloat(amount);
        if (!val || val <= 0) return;

        setProcessing(true);

        let base64Image = '';
        if (activeTab === 'DEPOSIT' && proofFile) {
            try {
                base64Image = await convertBase64(proofFile);
            } catch (error) {
                console.error("Error converting file", error);
            }
        }

        // Simulate network delay
        setTimeout(() => {
            if (activeTab === 'DEPOSIT') {
                onDeposit(val, method, base64Image);
                setSuccessMsg(`${t.success}: $${val.toFixed(2)} - ${t.pending}`);
            } else {
                if (val > balance) {
                    setProcessing(false);
                    return;
                }
                onWithdraw(val, method);
                setSuccessMsg(`${t.success}: $${val.toFixed(2)}`);
            }
            setProcessing(false);
            setAmount('');
            setProofFile(null);

            setTimeout(() => setSuccessMsg(null), 3000);
        }, 1500);
    };

    const convertBase64 = (file: File): Promise<string> => {
        return new Promise((resolve, reject) => {
            const fileReader = new FileReader();
            fileReader.readAsDataURL(file);
            fileReader.onload = () => {
                resolve(fileReader.result as string);
            };
            fileReader.onerror = (error) => {
                reject(error);
            };
        });
    };

    const getDepositAddress = () => {
        const selectedMethod = systemConfig.paymentMethods.find(pm => pm.id === method);
        return selectedMethod?.accountDetails || '';
    };


    const handleCopy = () => {
        navigator.clipboard.writeText(getDepositAddress());
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} />

            <div className="relative bg-trade-panel w-full max-w-2xl rounded-2xl border border-slate-700 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">

                {/* Header */}
                <div className="flex justify-between items-center p-6 border-b border-slate-700 bg-trade-surface/50">
                    <div>
                        <h2 className="text-2xl font-bold text-white">{t.wallet}</h2>
                        <p className="text-slate-400 text-sm">Manage your funds securely</p>
                    </div>
                    <button onClick={onClose} className="text-slate-500 hover:text-white p-2 rounded-full hover:bg-slate-700 transition-colors">
                        <X className="w-6 h-6" />
                    </button>
                </div>

                {/* Tabs */}
                <div className="flex border-b border-slate-700">
                    <TabButton
                        active={activeTab === 'DEPOSIT'}
                        onClick={() => setActiveTab('DEPOSIT')}
                        icon={<ArrowDownLeft className="w-4 h-4" />}
                        label={t.deposit}
                    />
                    <TabButton
                        active={activeTab === 'WITHDRAW'}
                        onClick={() => setActiveTab('WITHDRAW')}
                        icon={<ArrowUpRight className="w-4 h-4" />}
                        label={t.withdraw}
                    />
                    <TabButton
                        active={activeTab === 'TRANSACTIONS'}
                        onClick={() => setActiveTab('TRANSACTIONS')}
                        icon={<HistoryIcon className="w-4 h-4" />}
                        label={t.transactions}
                    />
                </div>

                {/* Content */}
                <div className="p-6 flex-1 overflow-y-auto">
                    {successMsg && (
                        <div className="mb-6 p-4 bg-trade-up/10 border border-trade-up/20 rounded-lg flex items-center gap-3 text-trade-up animate-in fade-in slide-in-from-top-2">
                            <Check className="w-5 h-5" />
                            <span className="font-bold">{successMsg}</span>
                        </div>
                    )}

                    {activeTab === 'DEPOSIT' && (
                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-4">
                                {systemConfig.paymentMethods
                                    .filter(pm => pm.enabled)
                                    .sort((a, b) => a.order - b.order)
                                    .map(pm => (
                                        <MethodCard
                                            key={pm.id}
                                            selected={method === pm.id}
                                            onClick={() => setMethod(pm.id)}
                                            icon={
                                                pm.icon === 'bank' ? <CreditCard className="w-5 h-5" /> :
                                                    pm.icon === 'bitcoin' ? <Bitcoin className="w-5 h-5" /> :
                                                        pm.icon === 'usdt' ? <DollarSign className="w-5 h-5" /> :
                                                            pm.icon === 'phone' ? <Smartphone className="w-5 h-5" /> :
                                                                <CreditCard className="w-5 h-5" />
                                            }
                                            label={pm.name}
                                        />
                                    ))}
                            </div>

                            {/* Deposit Info Display */}
                            <div className="bg-slate-800/50 rounded-xl border border-slate-700 p-4">
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-xs font-bold text-slate-400 uppercase">{t.send_money_to}</span>
                                    <button
                                        type="button"
                                        onClick={handleCopy}
                                        className="flex items-center gap-1 text-xs text-trade-accent hover:text-white transition-colors"
                                    >
                                        {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                                        {copied ? t.copied : t.copy}
                                    </button>
                                </div>
                                <div className="bg-black/20 p-3 rounded border border-slate-800 break-all font-mono text-sm text-white">
                                    {getDepositAddress()}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="bg-trade-surface p-4 rounded-xl border border-slate-700 space-y-2">
                                    <label className="block text-xs font-bold text-slate-400 uppercase">{t.amount} (USD)</label>
                                    <div className="relative">
                                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xl text-slate-500">$</span>
                                        <input
                                            type="number"
                                            value={amount}
                                            onChange={e => setAmount(e.target.value)}
                                            className="w-full bg-transparent text-2xl font-bold text-white pl-8 focus:outline-none placeholder-slate-700"
                                            placeholder="100"
                                            min="10"
                                        />
                                    </div>
                                </div>

                                <div className="bg-trade-surface p-4 rounded-xl border border-slate-700 space-y-2">
                                    <label className="block text-xs font-bold text-slate-400 uppercase">{t.upload_proof}</label>
                                    <div className="relative">
                                        <input
                                            type="file"
                                            accept="image/*"
                                            onChange={handleFileChange}
                                            className="hidden"
                                            id="proof-upload"
                                        />
                                        <label
                                            htmlFor="proof-upload"
                                            className={`flex items-center justify-center gap-2 w-full py-3 border border-dashed rounded-lg cursor-pointer transition-colors ${proofFile ? 'border-trade-up text-trade-up bg-trade-up/5' : 'border-slate-600 text-slate-400 hover:border-slate-400 hover:bg-slate-700/50'}`}
                                        >
                                            {proofFile ? (
                                                <>
                                                    <Check className="w-4 h-4" />
                                                    <span className="text-sm font-bold truncate max-w-[150px]">{proofFile.name}</span>
                                                </>
                                            ) : (
                                                <>
                                                    <Upload className="w-4 h-4" />
                                                    <span className="text-sm font-bold">{t.upload_proof}</span>
                                                </>
                                            )}
                                        </label>
                                    </div>
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={processing || !amount || !proofFile}
                                className="w-full bg-trade-up hover:bg-green-500 text-white font-bold py-4 rounded-xl transition-all shadow-lg shadow-green-900/20 disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-2"
                            >
                                {processing ? <span className="animate-pulse">{t.processing}</span> : t.confirm_deposit}
                            </button>
                        </form>
                    )}

                    {activeTab === 'WITHDRAW' && (
                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="bg-slate-800/50 p-4 rounded-lg flex justify-between items-center border border-slate-700">
                                <span className="text-slate-400">{t.balance}</span>
                                <span className="text-xl font-bold text-white">${balance.toFixed(2)}</span>
                            </div>

                            <div className="bg-trade-surface p-6 rounded-xl border border-slate-700 space-y-4">
                                <label className="block text-sm font-bold text-slate-400 uppercase">{t.amount}</label>
                                <div className="relative">
                                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-2xl text-slate-500">$</span>
                                    <input
                                        type="number"
                                        value={amount}
                                        onChange={e => setAmount(e.target.value)}
                                        className="w-full bg-transparent text-4xl font-bold text-white pl-10 focus:outline-none placeholder-slate-700"
                                        placeholder="0.00"
                                        max={balance}
                                    />
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={processing || !amount || parseFloat(amount) > balance}
                                className="w-full bg-trade-accent hover:bg-blue-600 text-white font-bold py-4 rounded-xl transition-all shadow-lg shadow-blue-900/20 disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-2"
                            >
                                {processing ? <span className="animate-pulse">{t.processing}</span> : t.request_withdrawal}
                            </button>

                            <div className="flex items-start gap-2 text-xs text-slate-500 bg-slate-900 p-3 rounded">
                                <AlertCircle className="w-4 h-4 shrink-0" />
                                <p>Withdrawals are processed within 24 hours. Please ensure your account is fully verified before requesting large withdrawals.</p>
                            </div>
                        </form>
                    )}

                    {activeTab === 'TRANSACTIONS' && (
                        <div className="space-y-2">
                            {userTransactions.length === 0 ? (
                                <div className="text-center py-10 text-slate-500">
                                    <HistoryIcon className="w-12 h-12 mx-auto mb-3 opacity-20" />
                                    <p>{t.no_history}</p>
                                </div>
                            ) : (
                                userTransactions.map(tx => (
                                    <div key={tx.id} className="flex items-center justify-between p-4 bg-trade-surface rounded-lg border border-slate-700/50">
                                        <div className="flex items-center gap-3">
                                            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${tx.type === 'DEPOSIT' ? 'bg-trade-up/10 text-trade-up' : 'bg-white/5 text-slate-400'}`}>
                                                {tx.type === 'DEPOSIT' ? <ArrowDownLeft className="w-5 h-5" /> : <ArrowUpRight className="w-5 h-5" />}
                                            </div>
                                            <div>
                                                <div className="font-bold text-white text-sm">{tx.type === 'DEPOSIT' ? t.deposit : t.withdraw}</div>
                                                <div className="text-xs text-slate-500">{new Date(tx.date).toLocaleDateString()} • {tx.method}</div>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <div className={`font-mono font-bold ${tx.type === 'DEPOSIT' ? 'text-trade-up' : 'text-white'}`}>
                                                {tx.type === 'DEPOSIT' ? '+' : '-'}${tx.amount.toFixed(2)}
                                            </div>
                                            <TransactionStatusBadge status={tx.status} t={t} />
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

const TabButton = ({ active, onClick, icon, label }: any) => (
    <button
        onClick={onClick}
        className={`flex-1 flex items-center justify-center gap-2 py-4 text-sm font-bold transition-colors relative ${active ? 'text-white bg-trade-surface' : 'text-slate-500 hover:text-slate-300 hover:bg-slate-800'}`}
    >
        {icon}
        {label}
        {active && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-trade-accent" />}
    </button>
);

const MethodCard = ({ selected, onClick, icon, label }: any) => (
    <button
        type="button"
        onClick={onClick}
        className={`p-3 rounded-xl border flex flex-col items-center gap-1 transition-all ${selected
            ? 'bg-trade-accent/10 border-trade-accent text-white'
            : 'bg-trade-surface border-slate-700 text-slate-400 hover:border-slate-500'
            }`}
    >
        <div className={selected ? 'text-trade-accent' : 'text-slate-500'}>{icon}</div>
        <div className="font-bold text-xs text-center">{label}</div>
    </button>
);

const TransactionStatusBadge = ({ status, t }: { status: string, t: any }) => {
    let color = 'text-slate-400 bg-slate-800';
    let label = status;

    switch (status) {
        case 'COMPLETED':
            color = 'text-green-500 bg-green-500/10';
            label = t.completed;
            break;
        case 'PENDING':
            color = 'text-yellow-500 bg-yellow-500/10';
            label = t.pending;
            break;
        case 'FAILED':
        case 'REJECTED':
            color = 'text-red-500 bg-red-500/10';
            label = t.rejected;
            break;
    }

    return (
        <div className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded inline-block mt-1 ${color}`}>
            {label}
        </div>
    );
}

export default BankingModal;
