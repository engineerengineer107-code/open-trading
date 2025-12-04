import React, { useEffect } from 'react';
import { Notification } from '../types';
import { CheckCircle, XCircle, Info, AlertTriangle, X } from 'lucide-react';

interface ToastProps {
    notification: Notification;
    onDismiss: (id: string) => void;
}

const Toast: React.FC<ToastProps> = ({ notification, onDismiss }) => {
    useEffect(() => {
        const timer = setTimeout(() => {
            onDismiss(notification.id);
        }, notification.duration || 5000);

        return () => clearTimeout(timer);
    }, [notification, onDismiss]);

    const getIcon = () => {
        switch (notification.type) {
            case 'success': return <CheckCircle className="text-green-400 w-6 h-6" />;
            case 'error': return <XCircle className="text-red-400 w-6 h-6" />;
            case 'warning': return <AlertTriangle className="text-orange-400 w-6 h-6" />;
            default: return <Info className="text-blue-400 w-6 h-6" />;
        }
    };

    const getStyles = () => {
        switch (notification.type) {
            case 'success': return 'border-green-500/20 bg-slate-900/90';
            case 'error': return 'border-red-500/20 bg-slate-900/90';
            case 'warning': return 'border-orange-500/20 bg-slate-900/90';
            default: return 'border-blue-500/20 bg-slate-900/90';
        }
    };

    return (
        <div className={`flex items-center gap-3 p-4 rounded-xl border shadow-2xl backdrop-blur-md min-w-[300px] animate-slide-in ${getStyles()}`}>
            {getIcon()}
            <p className="text-white text-sm font-medium flex-1">{notification.message}</p>
            <button onClick={() => onDismiss(notification.id)} className="text-slate-400 hover:text-white transition-colors">
                <X size={16} />
            </button>
        </div>
    );
};

export default Toast;
