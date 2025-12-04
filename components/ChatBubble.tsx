import React from 'react';
import { MessageCircle } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

interface ChatBubbleProps {
    onClick: () => void;
    unreadCount?: number;
}

const ChatBubble: React.FC<ChatBubbleProps> = ({ onClick, unreadCount = 0 }) => {
    const { t } = useLanguage();

    return (
        <button
            onClick={onClick}
            className="fixed bottom-20 right-4 z-40 bg-trade-accent hover:bg-blue-600 text-white p-4 rounded-full shadow-lg shadow-blue-900/30 transition-all hover:scale-110 group"
            aria-label={t.support_chat}
        >
            <MessageCircle className="w-6 h-6" />

            {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold w-5 h-5 flex items-center justify-center rounded-full border-2 border-trade-bg">
                    {unreadCount}
                </span>
            )}

            <span className="absolute right-full mr-3 top-1/2 -translate-y-1/2 bg-trade-surface text-white text-sm py-1 px-3 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none shadow-xl border border-slate-700">
                {t.support_chat}
            </span>
        </button>
    );
};

export default ChatBubble;
