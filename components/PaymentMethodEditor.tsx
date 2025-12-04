import React, { useState } from 'react';
import { PaymentMethod } from '../types';
import { useLanguage } from '../contexts/LanguageContext';
import { X, CreditCard, Bitcoin, Smartphone, Building2, Save } from 'lucide-react';

interface PaymentMethodEditorProps {
    method?: PaymentMethod;
    onSave: (method: Omit<PaymentMethod, 'id' | 'createdAt'>) => void;
    onClose: () => void;
}

const PaymentMethodEditor: React.FC<PaymentMethodEditorProps> = ({ method, onSave, onClose }) => {
    const { t } = useLanguage();

    const [name, setName] = useState(method?.name || '');
    const [type, setType] = useState<PaymentMethod['type']>(method?.type || 'BANK');
    const [accountDetails, setAccountDetails] = useState(method?.accountDetails || '');
    const [icon, setIcon] = useState(method?.icon || 'bank');
    const [enabled, setEnabled] = useState(method?.enabled ?? true);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!name || !accountDetails) return;

        onSave({
            name,
            type,
            accountDetails,
            icon,
            enabled,
            order: method?.order || 0
        });
    };

    const iconOptions = [
        { value: 'bank', label: 'Bank', icon: <CreditCard className="w-5 h-5" /> },
        { value: 'bitcoin', label: 'Bitcoin', icon: <Bitcoin className="w-5 h-5" /> },
        { value: 'usdt', label: 'USDT', icon: <Bitcoin className="w-5 h-5" /> },
        { value: 'phone', label: 'Phone', icon: <Smartphone className="w-5 h-5" /> },
        { value: 'building', label: 'Exchange', icon: <Building2 className="w-5 h-5" /> }
    ];

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} />

            <div className="relative bg-trade-panel w-full max-w-2xl rounded-2xl border border-slate-700 shadow-2xl overflow-hidden">
                {/* Header */}
                <div className="flex justify-between items-center p-6 border-b border-slate-700 bg-trade-surface/50">
                    <div>
                        <h2 className="text-2xl font-bold text-white">
                            {method ? t.edit_method : t.add_method}
                        </h2>
                        <p className="text-slate-400 text-sm">Configure payment method details</p>
                    </div>
                    <button onClick={onClose} className="text-slate-500 hover:text-white p-2 rounded-full hover:bg-slate-700 transition-colors">
                        <X className="w-6 h-6" />
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="p-6 space-y-6">
                    {/* Method Name */}
                    <div className="space-y-2">
                        <label className="block text-sm font-bold text-slate-300 uppercase">
                            {t.method_name}
                        </label>
                        <input
                            type="text"
                            value={name}
                            onChange={e => setName(e.target.value)}
                            className="w-full bg-slate-900 border border-slate-700 rounded-xl p-4 text-white focus:outline-none focus:border-trade-accent transition-colors"
                            placeholder="e.g., Vodafone Cash, Binance"
                            required
                        />
                    </div>

                    {/* Method Type */}
                    <div className="space-y-2">
                        <label className="block text-sm font-bold text-slate-300 uppercase">
                            {t.method_type}
                        </label>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                            <TypeButton
                                active={type === 'BANK'}
                                onClick={() => setType('BANK')}
                                icon={<CreditCard className="w-5 h-5" />}
                                label={t.bank_transfer}
                            />
                            <TypeButton
                                active={type === 'CRYPTO'}
                                onClick={() => setType('CRYPTO')}
                                icon={<Bitcoin className="w-5 h-5" />}
                                label={t.crypto}
                            />
                            <TypeButton
                                active={type === 'EWALLET'}
                                onClick={() => setType('EWALLET')}
                                icon={<Smartphone className="w-5 h-5" />}
                                label={t.ewallet}
                            />
                            <TypeButton
                                active={type === 'EXCHANGE'}
                                onClick={() => setType('EXCHANGE')}
                                icon={<Building2 className="w-5 h-5" />}
                                label={t.exchange}
                            />
                        </div>
                    </div>

                    {/* Icon Selection */}
                    <div className="space-y-2">
                        <label className="block text-sm font-bold text-slate-300 uppercase">
                            Icon
                        </label>
                        <div className="flex gap-2">
                            {iconOptions.map(opt => (
                                <button
                                    key={opt.value}
                                    type="button"
                                    onClick={() => setIcon(opt.value)}
                                    className={`p-3 rounded-lg border transition-all ${icon === opt.value
                                            ? 'bg-trade-accent/20 border-trade-accent text-white'
                                            : 'bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-500'
                                        }`}
                                >
                                    {opt.icon}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Account Details */}
                    <div className="space-y-2">
                        <label className="block text-sm font-bold text-slate-300 uppercase">
                            {t.account_details}
                        </label>
                        <textarea
                            value={accountDetails}
                            onChange={e => setAccountDetails(e.target.value)}
                            className="w-full bg-slate-900 border border-slate-700 rounded-xl p-4 text-white focus:outline-none focus:border-trade-accent transition-colors min-h-[100px] font-mono text-sm"
                            placeholder="Enter account number, wallet address, or bank details..."
                            required
                        />
                    </div>

                    {/* Enable/Disable Toggle */}
                    <div className="flex items-center justify-between p-4 bg-slate-800/50 rounded-xl border border-slate-700">
                        <div>
                            <div className="font-bold text-white">{enabled ? t.enable_method : t.disable_method}</div>
                            <div className="text-xs text-slate-400">
                                {enabled ? 'Users can see this payment method' : 'Hidden from users'}
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={() => setEnabled(!enabled)}
                            className={`relative w-14 h-7 rounded-full transition-colors ${enabled ? 'bg-green-500' : 'bg-slate-600'
                                }`}
                        >
                            <div className={`absolute top-1 left-1 w-5 h-5 bg-white rounded-full transition-transform ${enabled ? 'translate-x-7' : 'translate-x-0'
                                }`} />
                        </button>
                    </div>

                    {/* Submit Button */}
                    <button
                        type="submit"
                        className="w-full bg-trade-accent hover:bg-blue-600 text-white font-bold py-4 rounded-xl transition-all shadow-lg shadow-blue-900/20 flex items-center justify-center gap-2"
                    >
                        <Save className="w-5 h-5" />
                        {t.save_settings}
                    </button>
                </form>
            </div>
        </div>
    );
};

const TypeButton = ({ active, onClick, icon, label }: any) => (
    <button
        type="button"
        onClick={onClick}
        className={`p-3 rounded-xl border flex flex-col items-center gap-2 transition-all ${active
                ? 'bg-trade-accent/10 border-trade-accent text-white'
                : 'bg-trade-surface border-slate-700 text-slate-400 hover:border-slate-500'
            }`}
    >
        <div className={active ? 'text-trade-accent' : 'text-slate-500'}>{icon}</div>
        <div className="font-bold text-xs text-center">{label}</div>
    </button>
);

export default PaymentMethodEditor;
