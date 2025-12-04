import React, { useState, useEffect, useRef } from 'react';
import { X, Send, User, Shield } from 'lucide-react';
import { ChatMessage } from '../types';
import { useLanguage } from '../contexts/LanguageContext';

interface ChatModalProps {
    isOpen: boolean;
    onClose: () => void;
    messages: ChatMessage[];
    onSendMessage: (message: string) => void;
    currentUserId: string;
}

const ChatModal: React.FC<ChatModalProps> = ({
    isOpen,
    onClose,
    messages,
    onSendMessage,
    currentUserId
}) => {
    const [newMessage, setNewMessage] = useState('');
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const { t } = useLanguage();

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        if (isOpen) {
            scrollToBottom();
        }
    }, [messages, isOpen]);

    const handleSend = (e?: React.FormEvent) => {
        e?.preventDefault();
        if (newMessage.trim()) {
            onSendMessage(newMessage);
            setNewMessage('');
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed bottom-24 right-4 z-50 w-80 md:w-96 bg-trade-panel border border-slate-700 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[600px] h-[500px]">
            {/* Header */}
            <div className="p-4 bg-trade-surface border-b border-slate-700 flex justify-between items-center">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-trade-accent/20 rounded-full flex items-center justify-center">
                        <Shield className="w-5 h-5 text-trade-accent" />
                    </div>
                    <div>
                        <h3 className="font-bold text-white">{t.support_chat}</h3>
                        <p className="text-xs text-green-400 flex items-center gap-1">
                            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                            Online
                        </p>
                    </div>
                </div>
                <button
                    onClick={onClose}
                    className="text-slate-400 hover:text-white p-2 rounded-full hover:bg-slate-700 transition-colors"
                >
                    <X className="w-5 h-5" />
                </button>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-trade-bg/50">
                {messages.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-slate-500 space-y-2">
                        <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mb-2">
                            <Shield className="w-8 h-8 opacity-20" />
                        </div>
                        <p>{t.no_messages}</p>
                        <p className="text-xs">{t.start_conversation}</p>
                    </div>
                ) : (
                    messages.map((msg) => {
                        const isMe = msg.senderId === currentUserId;
                        return (
                            <div
                                key={msg.id}
                                className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
                            >
                                <div
                                    className={`max-w-[80%] p-3 rounded-2xl ${isMe
                                            ? 'bg-trade-accent text-white rounded-br-none'
                                            : 'bg-slate-700 text-slate-200 rounded-bl-none'
                                        }`}
                                >
                                    {!isMe && (
                                        <p className="text-[10px] text-slate-400 mb-1 font-bold flex items-center gap-1">
                                            <Shield className="w-3 h-3" /> Support
                                        </p>
                                    )}
                                    <p className="text-sm">{msg.message}</p>
                                    <p className={`text-[10px] mt-1 ${isMe ? 'text-blue-200' : 'text-slate-400'} text-right`}>
                                        {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </p>
                                </div>
                            </div>
                        );
                    })
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <form onSubmit={handleSend} className="p-3 bg-trade-surface border-t border-slate-700 flex gap-2">
                <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder={t.type_message}
                    className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-trade-accent transition-colors"
                />
                <button
                    type="submit"
                    disabled={!newMessage.trim()}
                    className="bg-trade-accent hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed text-white p-2 rounded-xl transition-colors"
                >
                    <Send className="w-5 h-5" />
                </button>
            </form>
        </div>
    );
};

export default ChatModal;
