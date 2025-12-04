import React, { useState, useEffect, useRef } from 'react';
import { Search, Send, User, Check, Clock, MessageSquare } from 'lucide-react';
import { Conversation, ChatMessage } from '../types';
import { useLanguage } from '../contexts/LanguageContext';

interface AdminChatPanelProps {
    conversations: Conversation[];
    messages: ChatMessage[];
    onSendMessage: (userId: string, text: string) => void;
    onMarkAsRead: (userId: string) => void;
}

const AdminChatPanel: React.FC<AdminChatPanelProps> = ({
    conversations,
    messages,
    onSendMessage,
    onMarkAsRead
}) => {
    const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
    const [replyText, setReplyText] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const { t } = useLanguage();

    const filteredConversations = conversations.filter(c =>
        c.userName.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const selectedMessages = selectedUserId
        ? messages.filter(m => m.conversationId === selectedUserId)
        : [];

    useEffect(() => {
        if (selectedUserId) {
            messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
            onMarkAsRead(selectedUserId);
        }
    }, [selectedMessages.length, selectedUserId]);

    const handleSend = (e: React.FormEvent) => {
        e.preventDefault();
        if (selectedUserId && replyText.trim()) {
            onSendMessage(selectedUserId, replyText);
            setReplyText('');
        }
    };

    return (
        <div className="flex h-[600px] bg-trade-panel border border-slate-800 rounded-xl overflow-hidden shadow-xl">
            {/* Sidebar - Conversations List */}
            <div className="w-1/3 border-r border-slate-800 flex flex-col bg-trade-surface">
                <div className="p-4 border-b border-slate-800">
                    <h3 className="font-bold text-white mb-4 flex items-center gap-2">
                        <MessageSquare className="w-5 h-5 text-blue-500" />
                        {t.conversations}
                    </h3>
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                        <input
                            type="text"
                            placeholder="Search users..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-9 pr-4 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
                        />
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto">
                    {filteredConversations.length === 0 ? (
                        <div className="p-8 text-center text-slate-500">
                            <p>{t.no_messages}</p>
                        </div>
                    ) : (
                        filteredConversations.map(conv => (
                            <button
                                key={conv.id}
                                onClick={() => setSelectedUserId(conv.userId)}
                                className={`w-full p-4 flex items-start gap-3 border-b border-slate-800 transition-colors ${selectedUserId === conv.userId
                                        ? 'bg-blue-500/10 border-l-4 border-l-blue-500'
                                        : 'hover:bg-slate-800 border-l-4 border-l-transparent'
                                    }`}
                            >
                                <div className="relative">
                                    <div className="w-10 h-10 bg-slate-700 rounded-full flex items-center justify-center">
                                        <User className="w-5 h-5 text-slate-400" />
                                    </div>
                                    {conv.isOnline && (
                                        <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-trade-surface"></div>
                                    )}
                                </div>
                                <div className="flex-1 text-left overflow-hidden">
                                    <div className="flex justify-between items-center mb-1">
                                        <span className={`font-bold truncate ${selectedUserId === conv.userId ? 'text-blue-400' : 'text-white'}`}>
                                            {conv.userName}
                                        </span>
                                        {conv.lastMessageTime && (
                                            <span className="text-[10px] text-slate-500">
                                                {new Date(conv.lastMessageTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </span>
                                        )}
                                    </div>
                                    <p className="text-xs text-slate-400 truncate">
                                        {conv.lastMessage}
                                    </p>
                                </div>
                                {conv.unreadCount > 0 && (
                                    <div className="w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
                                        <span className="text-[10px] font-bold text-white">{conv.unreadCount}</span>
                                    </div>
                                )}
                            </button>
                        ))
                    )}
                </div>
            </div>

            {/* Main Content - Chat Area */}
            <div className="flex-1 flex flex-col bg-trade-bg/50">
                {selectedUserId ? (
                    <>
                        {/* Chat Header */}
                        <div className="p-4 border-b border-slate-800 bg-trade-surface flex justify-between items-center">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-slate-700 rounded-full flex items-center justify-center">
                                    <User className="w-5 h-5 text-slate-400" />
                                </div>
                                <div>
                                    <h3 className="font-bold text-white">
                                        {conversations.find(c => c.userId === selectedUserId)?.userName}
                                    </h3>
                                    <p className="text-xs text-slate-400 flex items-center gap-1">
                                        User ID: {selectedUserId}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Messages */}
                        <div className="flex-1 overflow-y-auto p-6 space-y-4">
                            {selectedMessages.map((msg) => {
                                const isAdmin = msg.senderRole === 'ADMIN';
                                return (
                                    <div
                                        key={msg.id}
                                        className={`flex ${isAdmin ? 'justify-end' : 'justify-start'}`}
                                    >
                                        <div
                                            className={`max-w-[70%] p-4 rounded-2xl ${isAdmin
                                                    ? 'bg-blue-600 text-white rounded-br-none'
                                                    : 'bg-slate-700 text-slate-200 rounded-bl-none'
                                                }`}
                                        >
                                            <p className="text-sm">{msg.message}</p>
                                            <div className="flex items-center justify-end gap-1 mt-1">
                                                <p className={`text-[10px] ${isAdmin ? 'text-blue-200' : 'text-slate-400'}`}>
                                                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </p>
                                                {isAdmin && (
                                                    <Check className={`w-3 h-3 ${msg.read ? 'text-blue-200' : 'text-blue-400'}`} />
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                            <div ref={messagesEndRef} />
                        </div>

                        {/* Input Area */}
                        <form onSubmit={handleSend} className="p-4 bg-trade-surface border-t border-slate-800 flex gap-3">
                            <input
                                type="text"
                                value={replyText}
                                onChange={(e) => setReplyText(e.target.value)}
                                placeholder={t.type_message}
                                className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500 transition-colors"
                            />
                            <button
                                type="submit"
                                disabled={!replyText.trim()}
                                className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white px-6 rounded-xl font-bold transition-colors flex items-center gap-2"
                            >
                                <Send className="w-4 h-4" />
                                {t.send}
                            </button>
                        </form>
                    </>
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-slate-500">
                        <div className="w-20 h-20 bg-slate-800 rounded-full flex items-center justify-center mb-4">
                            <MessageSquare className="w-10 h-10 opacity-20" />
                        </div>
                        <p className="text-lg font-medium">Select a conversation</p>
                        <p className="text-sm">Choose a user from the sidebar to start chatting</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminChatPanel;
