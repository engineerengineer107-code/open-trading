import React, { useState, useEffect, useRef, useCallback } from 'react';
import Navbar from './components/Navbar';
import MobileNavbar from './components/MobileNavbar';
import TradingChart from './components/TradingChart';
import TradingPanel from './components/TradingPanel';
import MarketPage from './components/MarketPage';
import DashboardPage from './components/DashboardPage';
import SocialPage from './components/SocialPage';
import GeminiAssistant from './components/GeminiAssistant';
import OnboardingTour from './components/OnboardingTour';
import AuthModal from './components/AuthModal';
import ChatBubble from './components/ChatBubble';
import ChatModal from './components/ChatModal';
import AdminPanel from './components/AdminPanel';
import WalletPage from './components/WalletPage';
import { NotificationProvider, useNotification } from './contexts/NotificationContext';
import { marketDataService } from './services/marketData';
import { Asset, DataPoint, Trade, TradeDirection, ViewType, UserProfile, Transaction, Theme, SystemConfig } from './types';
import { INITIAL_BALANCE, CHART_HISTORY_LENGTH, ASSETS } from './constants';
import { playSound } from './services/soundService';
import { TRANSLATIONS, Language } from './translations';
import { LanguageProvider, useLanguage } from './contexts/LanguageContext';
import { Wallet, Clock, ChevronDown, History as HistoryIcon, X, Settings as SettingsIcon, HelpCircle, LogOut, Moon, Sun } from 'lucide-react';

const App: React.FC = () => {
    return (
        <LanguageProvider>
            <NotificationProvider>
                <AppContent />
            </NotificationProvider>
        </LanguageProvider>
    );
};

const AppContent: React.FC = () => {
    // --- State ---
    const { showNotification } = useNotification();
    const { t, language: lang, setLanguage: setLang } = useLanguage();

    const [currentView, setCurrentView] = useState<ViewType>('TRADE');
    const [selectedAsset, setSelectedAsset] = useState<Asset>(ASSETS[0]);
    const [marketData, setMarketData] = useState<DataPoint[]>([]);

    // App Config State
    const [theme, setTheme] = useState<Theme>('dark');
    // lang state managed by context


    // User Database State
    const [users, setUsers] = useState<UserProfile[]>([]);
    const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
    const [transactions, setTransactions] = useState<Transaction[]>([]);

    // System Settings State (Deposit Addresses)
    const [systemConfig, setSystemConfig] = useState<SystemConfig>({
        bankInfo: 'BANK OF OPEN TRADING - IBAN: US89 3704 0044 0532 0130 00',
        btcAddress: '1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa',
        usdtAddress: 'T9yD14Nj9j7xAB4dbGeiX9h8zzC73RJrhd',
        cashWalletNumber: '01000000000',
        activeTheme: {
            id: 'default',
            name: 'Default Blue',
            primary: '#3b82f6',
            accent: '#60a5fa',
            background: '#0f172a',
            surface: '#1e293b',
            success: '#10b981',
            danger: '#ef4444'
        },
        customThemes: [],
        paymentMethods: [
            {
                id: '1',
                name: 'Bank Transfer',
                type: 'BANK',
                accountDetails: 'BANK OF OPEN TRADING - IBAN: US89 3704 0044 0532 0130 00',
                icon: 'bank',
                enabled: true,
                order: 1,
                createdAt: Date.now()
            },
            {
                id: '2',
                name: 'Vodafone Cash',
                type: 'EWALLET',
                accountDetails: '01000000000',
                icon: 'phone',
                enabled: true,
                order: 2,
                createdAt: Date.now()
            },
            {
                id: '3',
                name: 'Bitcoin (BTC)',
                type: 'CRYPTO',
                accountDetails: '1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa',
                icon: 'bitcoin',
                enabled: true,
                order: 3,
                createdAt: Date.now()
            },
            {
                id: '4',
                name: 'Tether (USDT)',
                type: 'CRYPTO',
                accountDetails: 'T9yD14Nj9j7xAB4dbGeiX9h8zzC73RJrhd',
                icon: 'usdt',
                enabled: true,
                order: 4,
                createdAt: Date.now()
            }
        ]
    });


    const [activeTrades, setActiveTrades] = useState<Trade[]>([]);
    const [tradeHistory, setTradeHistory] = useState<Trade[]>([]);
    const [showAccountMenu, setShowAccountMenu] = useState(false);

    // Modals
    const [isAuthOpen, setIsAuthOpen] = useState(false);
    const [isChatOpen, setIsChatOpen] = useState(false);

    // Tour State
    const [showTour, setShowTour] = useState(false);

    // Chat State
    const [conversations, setConversations] = useState<import('./types').Conversation[]>([]);
    const [messages, setMessages] = useState<import('./types').ChatMessage[]>([]);
    const [activeChatId, setActiveChatId] = useState<string | null>(null);




    // t is now from context


    // --- Market Simulation Engine ---
    const currentPriceRef = useRef<number>(1.10500);
    const volatilityRef = useRef<number>(0.00015);

    // --- API Helpers ---
    // Dynamically determine API URL: Use env var if set, otherwise assume backend is on the same host at port 3001
    const API_URL = import.meta.env.VITE_API_URL || `${window.location.protocol}//${window.location.hostname}:3001/api`;

    const fetchConfig = async () => {
        try {
            const res = await fetch(`${API_URL}/config`);
            if (!res.ok) throw new Error('Failed to fetch config');
            return await res.json();
        } catch (error) {
            console.error(error);
            return null;
        }
    };

    const saveConfig = async (config: SystemConfig) => {
        try {
            await fetch(`${API_URL}/config`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(config)
            });
        } catch (error) {
            console.error('Failed to save config', error);
        }
    };

    const fetchUsers = async () => {
        try {
            const res = await fetch(`${API_URL}/users`);
            if (!res.ok) throw new Error('Failed to fetch users');
            return await res.json();
        } catch (error) {
            console.error(error);
            return [];
        }
    };

    const saveUsers = async (users: UserProfile[]) => {
        try {
            await fetch(`${API_URL}/users`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(users)
            });
        } catch (error) {
            console.error('Failed to save users', error);
        }
    };

    const fetchTransactions = async () => {
        try {
            const res = await fetch(`${API_URL}/transactions`);
            if (!res.ok) throw new Error('Failed to fetch transactions');
            return await res.json();
        } catch (error) {
            console.error(error);
            return [];
        }
    };

    const saveTransactions = async (txs: Transaction[]) => {
        try {
            await fetch(`${API_URL}/transactions`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(txs)
            });
        } catch (error) {
            console.error('Failed to save transactions', error);
        }
    };

    const fetchConversations = async () => {
        try {
            const res = await fetch(`${API_URL}/conversations`);
            if (!res.ok) throw new Error('Failed to fetch conversations');
            return await res.json();
        } catch (error) {
            console.error(error);
            return [];
        }
    };

    const saveConversations = async (convs: import('./types').Conversation[]) => {
        try {
            await fetch(`${API_URL}/conversations`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(convs)
            });
        } catch (error) {
            console.error('Failed to save conversations', error);
        }
    };

    const fetchMessages = async () => {
        try {
            const res = await fetch(`${API_URL}/messages`);
            if (!res.ok) throw new Error('Failed to fetch messages');
            return await res.json();
        } catch (error) {
            console.error(error);
            return [];
        }
    };

    const saveMessages = async (msgs: import('./types').ChatMessage[]) => {
        try {
            await fetch(`${API_URL}/messages`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(msgs)
            });
        } catch (error) {
            console.error('Failed to save messages', error);
        }
    };


    // --- Initialization ---
    useEffect(() => {
        // Load Config
        const storedTheme = localStorage.getItem('olympus_theme') as Theme;
        if (storedTheme) setTheme(storedTheme);

        // Load Data from Backend
        const loadData = async () => {
            const configData = await fetchConfig();
            if (configData) setSystemConfig(configData);

            const usersData = await fetchUsers();
            setUsers(usersData);

            const txData = await fetchTransactions();
            setTransactions(txData);

            const convData = await fetchConversations();
            setConversations(convData);

            const msgData = await fetchMessages();
            setMessages(msgData);

            // Load Active Session
            const storedSessionEmail = localStorage.getItem('olympus_session_email');
            if (storedSessionEmail && usersData) {
                const foundUser = usersData.find((u: UserProfile) => u.email === storedSessionEmail);
                if (foundUser) {
                    setCurrentUser(foundUser);
                }
            } else if (storedSessionEmail === 'admin') {
                // Restore admin session
                const adminUser: UserProfile = {
                    id: 'admin-master',
                    name: 'Administrator',
                    email: 'admin',
                    balance: 0,
                    joinDate: Date.now(),
                    isAdmin: true,
                    password: 'admin'
                };
                setCurrentUser(adminUser);
            }
        };

        loadData();

        // Poll for updates (Simple Sync)
        const interval = setInterval(() => {
            loadData();
        }, 5000); // Sync every 5 seconds

        return () => clearInterval(interval);

        // Load Tour
        const hasSeenTour = localStorage.getItem('hasSeenOlympusTour');
        if (!hasSeenTour) {
            setTimeout(() => setShowTour(true), 1000);
        }
    }, []);

    // --- Theme & Lang Effects ---
    const LIGHT_THEME = {
        primary: '#3b82f6',
        accent: '#2962ff',
        background: '#f3f4f6',
        surface: '#ffffff',
        success: '#00e396',
        danger: '#ff4560'
    };

    useEffect(() => {
        const root = window.document.documentElement;
        root.classList.remove('dark', 'light');
        root.classList.add(theme);
        localStorage.setItem('olympus_theme', theme);
    }, [theme]);

    // Apply Theme Colors
    useEffect(() => {
        const root = document.documentElement;
        const activeColors = theme === 'light' ? LIGHT_THEME : systemConfig.activeTheme;

        if (activeColors) {
            root.style.setProperty('--color-primary', activeColors.primary);
            root.style.setProperty('--color-accent', activeColors.accent);
            root.style.setProperty('--color-background', activeColors.background);
            root.style.setProperty('--color-surface', activeColors.surface);
            root.style.setProperty('--color-success', activeColors.success);
            root.style.setProperty('--color-danger', activeColors.danger);
        }
    }, [systemConfig.activeTheme, theme]);
    // Language effect moved to context


    const handleTourComplete = () => {
        setShowTour(false);
        localStorage.setItem('hasSeenOlympusTour', 'true');
    };

    // --- Persistence Helpers ---
    const updateUserRecord = (updatedUser: UserProfile) => {
        const newUsers = users.map(u => u.id === updatedUser.id ? updatedUser : u);
        setUsers(newUsers);
        saveUsers(newUsers);

        if (currentUser && currentUser.id === updatedUser.id) {
            setCurrentUser(updatedUser);
        }
    };

    const updateSystemConfig = (newConfig: SystemConfig) => {
        setSystemConfig(newConfig);
        saveConfig(newConfig);
    };

    const addTransaction = (tx: Transaction) => {
        const newTxs = [tx, ...transactions];
        setTransactions(newTxs);
        saveTransactions(newTxs);
    };

    const updateTransactionStatus = (txId: string, status: Transaction['status']) => {
        const newTxs = transactions.map(tx => tx.id === txId ? { ...tx, status } : tx);
        setTransactions(newTxs);
        saveTransactions(newTxs);
    };

    const checkTrades = useCallback((currentPrice: number, currentTime: number) => {
        setActiveTrades(currentTrades => {
            const finishedTrades: Trade[] = [];
            const ongoingTrades: Trade[] = [];
            let hasWin = false;
            let hasLoss = false;
            let totalProfit = 0;

            currentTrades.forEach(trade => {
                const endTime = trade.startTime + (trade.durationSeconds * 1000);
                let isFinished = false;
                let won = false;

                // Check SL/TP
                if (trade.stopLoss && ((trade.direction === TradeDirection.UP && currentPrice <= trade.stopLoss) || (trade.direction === TradeDirection.DOWN && currentPrice >= trade.stopLoss))) {
                    isFinished = true;
                    won = false; // SL hit = Loss
                } else if (trade.takeProfit && ((trade.direction === TradeDirection.UP && currentPrice >= trade.takeProfit) || (trade.direction === TradeDirection.DOWN && currentPrice <= trade.takeProfit))) {
                    isFinished = true;
                    won = true; // TP hit = Win
                } else if (currentTime >= endTime) {
                    isFinished = true;
                    if (trade.direction === TradeDirection.UP) {
                        won = currentPrice > trade.entryPrice;
                    } else {
                        won = currentPrice < trade.entryPrice;
                    }
                }

                if (isFinished) {
                    const finalTrade = { ...trade, status: won ? 'WON' : 'LOST', exitPrice: currentPrice } as Trade;
                    finishedTrades.push(finalTrade);

                    if (won) {
                        hasWin = true;
                        const profit = trade.amount + (trade.amount * (trade.payout / 100));
                        totalProfit += profit;
                    } else {
                        hasLoss = true;
                    }

                } else {
                    ongoingTrades.push(trade);
                }
            });

            if (hasWin) {
                playSound('WIN');
                showNotification('success', 'Trade Won! Profit added to balance.');
            } else if (hasLoss) {
                playSound('LOSS');
                showNotification('error', 'Trade Lost.');
            }

            if (totalProfit > 0 && currentUser) {
                const updatedUser = { ...currentUser, balance: currentUser.balance + totalProfit };
                updateUserRecord(updatedUser);
            }

            if (finishedTrades.length > 0) {
                setTradeHistory(prev => [...finishedTrades, ...prev]);
            }

            return ongoingTrades;
        });
    }, [currentUser, users]);

    // --- Market Data (Real-time) ---
    useEffect(() => {
        // Subscribe to the selected asset
        const handlePriceUpdate = (price: number, timestamp: number) => {
            const timeString = new Date(timestamp).toLocaleTimeString('en-US', { hour12: false });
            const newDataPoint = { time: timeString, price, timestamp };

            setMarketData(prev => {
                const newData = [...prev, newDataPoint];
                return newData.length > CHART_HISTORY_LENGTH + 50 ? newData.slice(newData.length - (CHART_HISTORY_LENGTH + 50)) : newData;
            });

            // Update current price ref for trading logic
            currentPriceRef.current = price;

            // Check active trades
            checkTrades(price, timestamp);
        };

        // Clear existing data when switching assets (optional, or keep history)
        // For now, we keep it but maybe we should fetch historical data?
        // Resetting for cleaner transition
        setMarketData([]);

        marketDataService.subscribe(selectedAsset, handlePriceUpdate);

        return () => {
            marketDataService.unsubscribe(selectedAsset, handlePriceUpdate);
        };
    }, [selectedAsset, checkTrades]);

    // Initial Data Population (Simulated History for Chart fill)
    useEffect(() => {
        // If we don't have data, generate some history ending at current price (or random)
        // This is just for visual fill before real data comes in
        const initialData: DataPoint[] = [];
        let price = 100; // Default fallback
        // Ideally we get the last price from service if available

        const now = Date.now();
        for (let i = CHART_HISTORY_LENGTH; i > 0; i--) {
            price += (Math.random() - 0.5) * 0.5;
            initialData.push({
                time: new Date(now - i * 1000).toLocaleTimeString('en-US', { hour12: false }),
                price: price,
                timestamp: now - i * 1000
            });
        }
        setMarketData(initialData);
        currentPriceRef.current = price;
    }, [selectedAsset]); // Re-run on asset change to reset chart


    // --- Trading Logic ---
    const handleTrade = (direction: TradeDirection, amount: number, duration: number, sl?: number, tp?: number) => {
        if (!currentUser) {
            setIsAuthOpen(true);
            return;
        }

        if (currentUser.balance < amount) {
            showNotification('error', t.insufficient_balance);
            return;
        }

        const updatedUser = { ...currentUser, balance: currentUser.balance - amount };
        updateUserRecord(updatedUser);

        const newTrade: Trade = {
            id: Math.random().toString(36).substr(2, 9),
            asset: selectedAsset,
            direction,
            amount,
            entryPrice: currentPriceRef.current,
            startTime: Date.now(),
            durationSeconds: duration,
            payout: selectedAsset.payout,
            status: 'ACTIVE',
            stopLoss: sl,
            takeProfit: tp
        };

        setActiveTrades(prev => [...prev, newTrade]);
    };



    // --- Auth & Banking ---
    const handleAuth = (userAttempt: UserProfile, isRegister: boolean) => {
        console.log('App: handleAuth called', { userAttempt, isRegister });
        // Admin Check (Fixed credentials)
        if (userAttempt.email === 'admin' && userAttempt.password === 'admin') {
            const adminUser: UserProfile = {
                id: 'admin-master',
                name: 'Administrator',
                email: 'admin',
                balance: 0,
                joinDate: Date.now(),
                isAdmin: true,
                password: 'admin'
            };
            setCurrentUser(adminUser);
            localStorage.setItem('olympus_session_email', 'admin');
            // No need to set currentView, we will render conditionally
            setIsAuthOpen(false);
            return;
        }

        const existingUser = users.find(u => u.email === userAttempt.email);

        if (isRegister) {
            // REGISTER FLOW
            if (existingUser) {
                alert("Account already exists. Please sign in.");
                return;
            }

            // Register new user
            const newUser = { ...userAttempt, balance: 0 };
            const newUsersList = [...users, newUser];
            setUsers(newUsersList);
            saveUsers(newUsersList);
            setCurrentUser(newUser);
            localStorage.setItem('olympus_session_email', newUser.email);
            setIsAuthOpen(false);

        } else {
            // LOGIN FLOW
            if (existingUser) {
                if (userAttempt.password && existingUser.password === userAttempt.password) {
                    setCurrentUser(existingUser);
                    localStorage.setItem('olympus_session_email', existingUser.email);
                    setIsAuthOpen(false);
                } else {
                    alert("Invalid credentials");
                }
            } else {
                alert("Account not found. Please register first.");
            }
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('olympus_session_email');
        setCurrentUser(null);
        setShowAccountMenu(false);
        setCurrentView('TRADE');
    };

    const handleAdminUpdateBalance = (userId: string, amount: number) => {
        const targetUser = users.find(u => u.id === userId);
        if (targetUser) {
            const updatedUser = { ...targetUser, balance: targetUser.balance + amount };
            updateUserRecord(updatedUser);
            addTransaction({
                id: Math.random().toString(36).substr(2, 9),
                userId: targetUser.id,
                userName: targetUser.name,
                type: 'ADMIN_ADJUSTMENT',
                amount,
                method: 'Admin Panel',
                status: 'COMPLETED',
                date: Date.now()
            });
        }
    };

    const handleDeposit = (amount: number, method: string, proofImage?: string) => {
        if (!currentUser) return;

        addTransaction({
            id: Math.random().toString(36).substr(2, 9),
            userId: currentUser.id,
            userName: currentUser.name,
            type: 'DEPOSIT',
            amount,
            method,
            status: 'PENDING',
            date: Date.now(),
            proofImage
        });
    };

    const handleWithdraw = (amount: number, method: string) => {
        if (!currentUser || currentUser.balance < amount) return;
        const updatedUser = { ...currentUser, balance: currentUser.balance - amount };
        updateUserRecord(updatedUser);

        addTransaction({
            id: Math.random().toString(36).substr(2, 9),
            userId: currentUser.id,
            userName: currentUser.name,
            type: 'WITHDRAWAL',
            amount,
            method,
            status: 'PENDING',
            date: Date.now()
        });
    };

    const handleApproveTransaction = (tx: Transaction) => {
        if (tx.status !== 'PENDING') return;

        // Find User
        const targetUser = users.find(u => u.id === tx.userId);
        if (targetUser) {
            // Add Funds
            const updatedUser = { ...targetUser, balance: targetUser.balance + tx.amount };
            updateUserRecord(updatedUser);

            // Update Transaction
            updateTransactionStatus(tx.id, 'COMPLETED');
            playSound('WIN'); // Reuse success sound
        } else {
            // User maybe deleted? still complete tx for record
            updateTransactionStatus(tx.id, 'COMPLETED');
        }
    };

    const handleRejectTransaction = (tx: Transaction) => {
        if (tx.status !== 'PENDING') return;
        updateTransactionStatus(tx.id, 'REJECTED');
    };

    const openWallet = () => {
        if (!currentUser) {
            setIsAuthOpen(true);
        } else {
            setCurrentView('WALLET');
        }
    };

    // Chat Handlers
    const handleSendMessage = (text: string) => {
        if (!currentUser) return;

        const newMessage: import('./types').ChatMessage = {
            id: Date.now().toString(),
            conversationId: currentUser.id,
            senderId: currentUser.id,
            senderName: currentUser.name,
            senderRole: 'USER',
            message: text,
            timestamp: Date.now(),
            read: false
        };

        setMessages(prev => {
            const newMsgs = [...prev, newMessage];
            saveMessages(newMsgs);
            return newMsgs;
        });

        // Update or create conversation
        setConversations(prev => {
            let newConvs;
            const existing = prev.find(c => c.userId === currentUser.id);
            if (existing) {
                newConvs = prev.map(c => c.userId === currentUser.id ? {
                    ...c,
                    lastMessage: text,
                    lastMessageTime: Date.now(),
                    unreadCount: c.unreadCount + 1 // Admin sees unread
                } : c);
            } else {
                newConvs = [...prev, {
                    id: currentUser.id,
                    userId: currentUser.id,
                    userName: currentUser.name,
                    lastMessage: text,
                    lastMessageTime: Date.now(),
                    unreadCount: 1,
                    isOnline: true
                }];
            }
            saveConversations(newConvs);
            return newConvs;
        });

        // Simulate Admin Reply (Demo only)
        /*
        setTimeout(() => {
            const reply: import('./types').ChatMessage = {
                id: (Date.now() + 1).toString(),
                conversationId: currentUser.id,
                senderId: 'admin',
                senderName: 'Support',
                senderRole: 'ADMIN',
                message: 'Thanks for contacting support. How can we help you?',
                timestamp: Date.now(),
                read: false
            };
            setMessages(prev => [...prev, reply]);
        }, 2000);
        */
    };

    const handleAdminSendMessage = (userId: string, text: string) => {
        const newMessage: import('./types').ChatMessage = {
            id: Date.now().toString(),
            conversationId: userId,
            senderId: 'admin',
            senderName: 'Support',
            senderRole: 'ADMIN',
            message: text,
            timestamp: Date.now(),
            read: false
        };

        setMessages(prev => {
            const newMsgs = [...prev, newMessage];
            saveMessages(newMsgs);
            return newMsgs;
        });

        setConversations(prev => {
            const newConvs = prev.map(c => c.userId === userId ? {
                ...c,
                lastMessage: text,
                lastMessageTime: Date.now()
            } : c);
            saveConversations(newConvs);
            return newConvs;
        });
    };

    const handleMarkAsRead = (userId: string) => {
        // Mark messages as read
        setMessages(prev => {
            const newMsgs = prev.map(m =>
                m.conversationId === userId && m.senderRole === 'USER'
                    ? { ...m, read: true }
                    : m
            );
            saveMessages(newMsgs);
            return newMsgs;
        });

        // Reset unread count
        setConversations(prev => {
            const newConvs = prev.map(c => c.userId === userId ? {
                ...c,
                unreadCount: 0
            } : c);
            saveConversations(newConvs);
            return newConvs;
        });
    };

    // ------------------------------------------
    // RENDER: ADMIN VIEW
    // ------------------------------------------
    if (currentUser?.isAdmin) {
        return (
            <div className="min-h-screen bg-trade-bg text-trade-text font-sans">
                <AdminPanel
                    users={users}
                    onUpdateBalance={handleAdminUpdateBalance}
                    config={systemConfig}
                    onUpdateConfig={updateSystemConfig}
                    transactions={transactions}
                    onApproveTransaction={handleApproveTransaction}
                    onRejectTransaction={handleRejectTransaction}
                    onLogout={handleLogout}
                    conversations={conversations}
                    messages={messages}
                    onSendMessage={handleAdminSendMessage}
                    onMarkAsRead={handleMarkAsRead}
                />
            </div>
        );
    }


    // ------------------------------------------
    // RENDER: TRADER VIEW
    // ------------------------------------------

    const renderSidebarContent = () => {
        if (currentView === 'TRADE') return null;
        // ADMIN view removed from here as it's now a separate full screen state

        let title = '';
        let content = null;

        switch (currentView) {
            case 'TRADES':
                title = t.active_trades;
                content = (
                    <div className="flex flex-col gap-2 p-4">
                        {activeTrades.length === 0 ? (
                            <div className="text-center text-slate-500 py-10 flex flex-col items-center gap-3">
                                <Clock className="w-10 h-10 opacity-50" />
                                <p>{t.no_active_trades}</p>
                            </div>
                        ) : (
                            activeTrades.map(trade => {
                                const elapsed = (Date.now() - trade.startTime) / 1000;
                                const progress = Math.min(100, (elapsed / trade.durationSeconds) * 100);
                                const isWinning = trade.direction === TradeDirection.UP
                                    ? currentPriceRef.current > trade.entryPrice
                                    : currentPriceRef.current < trade.entryPrice;

                                return (
                                    <div key={trade.id} className="bg-trade-surface p-3 rounded-lg border border-slate-700 relative overflow-hidden">
                                        <div className="absolute bottom-0 left-0 h-1 bg-trade-accent transition-all duration-1000 ease-linear" style={{ width: `${progress}%` }} />
                                        <div className="flex justify-between items-center mb-2">
                                            <span className="font-bold text-white">{trade.asset.symbol}</span>
                                            <span className={`text-xs font-bold px-1.5 py-0.5 rounded ${trade.direction === TradeDirection.UP ? 'bg-trade-up/20 text-trade-up' : 'bg-trade-down/20 text-trade-down'}`}>
                                                {trade.direction === TradeDirection.UP ? t.up : t.down}
                                            </span>
                                        </div>
                                        <div className="flex justify-between text-xs text-slate-400">
                                            <span>${trade.amount}</span>
                                            <span className={isWinning ? 'text-trade-up' : 'text-trade-down'}>
                                                {isWinning ? `+$${(trade.amount * (1 + trade.payout / 100)).toFixed(2)}` : '$0.00'}
                                            </span>
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>
                );
                break;

            case 'HISTORY':
                title = t.trade_history;
                content = (
                    <div className="flex flex-col gap-2 p-4">
                        {tradeHistory.length === 0 ? (
                            <div className="text-center text-slate-500 py-10 flex flex-col items-center gap-3">
                                <HistoryIcon className="w-10 h-10 opacity-50" />
                                <p>{t.no_history}</p>
                            </div>
                        ) : (
                            tradeHistory.map(trade => (
                                <div key={trade.id} className="bg-trade-surface p-3 rounded-lg border border-slate-700 flex justify-between items-center">
                                    <div>
                                        <div className="font-bold text-white text-sm">{trade.asset.symbol}</div>
                                        <div className="text-xs text-slate-500">{new Date(trade.startTime).toLocaleTimeString()}</div>
                                    </div>
                                    <div className="text-right">
                                        <div className={`font-bold ${trade.status === 'WON' ? 'text-trade-up' : 'text-trade-down'}`}>
                                            {trade.status === 'WON' ? `+$${(trade.amount * (trade.payout / 100)).toFixed(2)}` : `-$${trade.amount}`}
                                        </div>
                                        <div className={`text-[10px] font-bold uppercase ${trade.direction === TradeDirection.UP ? 'text-green-500' : 'text-red-500'}`}>
                                            {trade.direction === TradeDirection.UP ? 'UP' : 'DOWN'}
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                );
                break;

            case 'SETTINGS':
                title = t.settings;
                content = (
                    <div className="p-4 space-y-6">
                        {/* Language Settings */}
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-400 uppercase">{t.language}</label>
                            <div className="grid grid-cols-2 gap-2">
                                <button
                                    onClick={() => setLang('en')}
                                    className={`p-3 rounded-lg border flex items-center justify-center gap-2 transition-all ${lang === 'en' ? 'bg-trade-accent text-white border-trade-accent' : 'bg-trade-surface border-slate-700 text-slate-400'}`}
                                >
                                    <span className="font-bold">English</span>
                                </button>
                                <button
                                    onClick={() => setLang('ar')}
                                    className={`p-3 rounded-lg border flex items-center justify-center gap-2 transition-all ${lang === 'ar' ? 'bg-trade-accent text-white border-trade-accent' : 'bg-trade-surface border-slate-700 text-slate-400'}`}
                                >
                                    <span className="font-bold">العربية</span>
                                </button>
                            </div>
                        </div>

                        {/* Theme Settings */}
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-400 uppercase">{t.theme}</label>
                            <div className="grid grid-cols-2 gap-2">
                                <button
                                    onClick={() => setTheme('dark')}
                                    className={`p-3 rounded-lg border flex items-center justify-center gap-2 transition-all ${theme === 'dark' ? 'bg-trade-accent text-white border-trade-accent' : 'bg-trade-surface border-slate-700 text-slate-400'}`}
                                >
                                    <Moon className="w-4 h-4" />
                                    <span className="font-bold">{t.dark}</span>
                                </button>
                                <button
                                    onClick={() => setTheme('light')}
                                    className={`p-3 rounded-lg border flex items-center justify-center gap-2 transition-all ${theme === 'light' ? 'bg-trade-accent text-white border-trade-accent' : 'bg-trade-surface border-slate-700 text-slate-400'}`}
                                >
                                    <Sun className="w-4 h-4" />
                                    <span className="font-bold">{t.light}</span>
                                </button>
                            </div>
                        </div>
                    </div>
                );
                break;

            case 'HELP':
                title = t.help;
                content = (
                    <div className="p-4 space-y-4">
                        <div className="bg-trade-surface p-4 rounded-xl border border-slate-700 text-center">
                            <HelpCircle className="w-10 h-10 text-trade-accent mx-auto mb-2" />
                            <h3 className="font-bold text-white mb-1">{t.need_help}</h3>
                            <p className="text-xs text-slate-400 mb-3">Contact our support team 24/7</p>
                            <button className="w-full py-2 bg-slate-700 hover:bg-slate-600 rounded-lg text-sm text-white transition-colors">
                                {t.support}
                            </button>
                        </div>

                        <button
                            onClick={() => setShowTour(true)}
                            className="w-full py-3 border border-trade-accent text-trade-accent rounded-xl text-sm font-bold hover:bg-trade-accent/10 transition-colors"
                        >
                            {t.restart_tour}
                        </button>
                    </div>
                );
                break;

            case 'EVENTS':
                title = t.events;
                content = (
                    <div className="p-4 text-center text-slate-500">
                        <p>No upcoming economic events.</p>
                    </div>
                );
                break;
        }

        return (
            <div className="w-full md:w-80 bg-trade-panel border-l border-slate-800/50 flex flex-col h-full z-40 shadow-2xl animate-in slide-in-from-right duration-300 absolute md:relative right-0 top-0 bottom-0">
                <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-trade-surface/30">
                    <h2 className="font-bold text-white">{title}</h2>
                    <button onClick={() => setCurrentView('TRADE')} className="md:hidden text-slate-400">
                        <X className="w-5 h-5" />
                    </button>
                </div>
                <div className="flex-1 overflow-y-auto custom-scrollbar">
                    {content}
                </div>
            </div>
        );
    };

    return (
        <div className="flex h-screen bg-trade-bg text-trade-text overflow-hidden font-sans selection:bg-trade-accent/30">

            <main className="flex-1 flex flex-col relative overflow-hidden">
                {/* Header Bar */}
                <header className="h-16 bg-trade-panel border-b border-slate-800/50 flex items-center justify-between px-6 z-20 shrink-0">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-gradient-to-br from-trade-accent to-blue-600 rounded-lg flex items-center justify-center shadow-lg shadow-blue-500/20">
                            <span className="font-black text-white text-sm">O</span>
                        </div>
                        <h1 className="text-xl font-black tracking-tight text-white hidden sm:block">
                            OPEN <span className="text-trade-accent">TRADING</span>
                        </h1>
                    </div>

                    <div className="flex items-center gap-4">
                        {/* Balance Display */}
                        <div className="flex flex-col items-end mr-2">
                            <span className="text-[10px] text-trade-muted font-bold uppercase tracking-wider">{currentUser?.isAdmin ? t.administrator : t.live_account}</span>
                            <div className="flex items-baseline gap-1">
                                <span className="text-lg font-mono font-bold text-trade-up">${currentUser ? currentUser.balance.toFixed(2) : '0.00'}</span>
                            </div>
                        </div>

                        {/* User Profile / Auth Button */}
                        {currentUser ? (
                            <div className="relative">
                                <button
                                    onClick={() => setShowAccountMenu(!showAccountMenu)}
                                    className="flex items-center gap-3 px-3 py-1.5 rounded-full bg-trade-surface border border-slate-700 hover:border-trade-accent transition-all"
                                >
                                    <div className="w-8 h-8 rounded-full bg-gradient-to-r from-slate-700 to-slate-600 flex items-center justify-center text-xs font-bold text-white shadow-inner">
                                        {currentUser.name.charAt(0)}
                                    </div>
                                    <ChevronDown className="w-4 h-4 text-slate-400" />
                                </button>

                                {showAccountMenu && (
                                    <div className="absolute top-full right-0 mt-2 w-48 bg-trade-panel border border-slate-700 rounded-xl shadow-2xl z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                                        <div className="p-3 border-b border-slate-800">
                                            <div className="font-bold text-white truncate">{currentUser.name}</div>
                                            <div className="text-xs text-slate-500 truncate">{currentUser.email}</div>
                                        </div>
                                        <button onClick={() => setCurrentView('WALLET')} className="w-full text-left px-4 py-3 text-sm text-slate-300 hover:bg-slate-800 hover:text-white transition-colors flex items-center gap-2">
                                            <Wallet className="w-4 h-4" /> {t.wallet}
                                        </button>
                                        <button onClick={() => setCurrentView('SETTINGS')} className="w-full text-left px-4 py-3 text-sm text-slate-300 hover:bg-slate-800 hover:text-white transition-colors flex items-center gap-2">
                                            <SettingsIcon className="w-4 h-4" /> {t.settings}
                                        </button>
                                        <div className="border-t border-slate-800 my-1"></div>
                                        <button onClick={handleLogout} className="w-full text-left px-4 py-3 text-sm text-red-400 hover:bg-slate-800 hover:text-red-300 transition-colors flex items-center gap-2">
                                            <LogOut className="w-4 h-4" /> {t.logout}
                                        </button>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <button
                                onClick={() => setIsAuthOpen(true)}
                                className="bg-trade-accent hover:bg-blue-600 text-white text-sm font-bold px-6 py-2.5 rounded-full shadow-lg shadow-blue-900/20 transition-all active:scale-95"
                            >
                                {t.signin}
                            </button>
                        )}
                    </div>
                </header>

                {/* Navbar (Top Navigation - Desktop) */}
                <Navbar
                    currentView={currentView}
                    onViewChange={setCurrentView}
                    onOpenWallet={openWallet}
                    isAdmin={currentUser?.isAdmin}
                />

                <div className="flex-1 relative flex flex-col md:flex-row overflow-hidden pb-20 md:pb-0">
                    {currentView === 'MARKET' ? (
                        <MarketPage
                            onAssetSelect={setSelectedAsset}
                            onViewChange={setCurrentView}
                        />
                    ) : currentView === 'DASHBOARD' ? (
                        <DashboardPage
                            currentUser={currentUser || { name: 'Guest', email: '', balance: 0, joinDate: Date.now() } as UserProfile}
                            trades={tradeHistory}
                            onNavigate={setCurrentView}
                        />
                    ) : currentView === 'SOCIAL' ? (
                        <SocialPage />
                    ) : currentView === 'WALLET' ? (
                        <WalletPage
                            balance={currentUser ? currentUser.balance : 0}
                            onDeposit={handleDeposit}
                            onWithdraw={handleWithdraw}
                            transactions={transactions}
                            systemConfig={systemConfig}
                            userId={currentUser ? currentUser.id : undefined}
                        />
                    ) : (
                        <>
                            {/* Chart Area */}
                            <div className="flex-1 relative z-10">
                                <TradingChart
                                    data={marketData}
                                    symbol={selectedAsset.symbol}
                                    activeTrades={activeTrades}
                                    theme={theme}
                                />
                                <GeminiAssistant symbol={selectedAsset.symbol} history={marketData} />
                            </div>

                            {/* Right Panel (Trading or Sidebar Content) */}
                            {currentView === 'TRADE' ? (
                                <div className="w-full md:w-80 h-auto md:h-full shrink-0 border-t md:border-t-0 md:border-l border-slate-800/50">
                                    <TradingPanel
                                        selectedAsset={selectedAsset}
                                        onAssetChange={setSelectedAsset}
                                        onTrade={handleTrade}
                                        balance={currentUser ? currentUser.balance : 0}
                                    />
                                </div>
                            ) : (
                                renderSidebarContent()
                            )}
                        </>
                    )}
                </div>

                {/* Mobile Bottom Navigation */}
                <MobileNavbar
                    currentView={currentView}
                    onViewChange={setCurrentView}
                    onOpenWallet={openWallet}
                    onToggleMenu={() => setCurrentView('SETTINGS')} // Simple toggle for now
                />
            </main>

            {/* Chat System */}
            {currentUser && !currentUser.isAdmin && (
                <>
                    <ChatBubble
                        onClick={() => setIsChatOpen(prev => !prev)}
                        unreadCount={messages.filter(m => m.senderRole === 'ADMIN' && !m.read).length}
                    />
                    <ChatModal
                        isOpen={isChatOpen}
                        onClose={() => setIsChatOpen(false)}
                        messages={messages.filter(m => m.conversationId === currentUser.id)}
                        onSendMessage={handleSendMessage}
                        currentUserId={currentUser.id}
                    />
                </>
            )}

            {/* Modals */}
            <AuthModal
                isOpen={isAuthOpen}
                onClose={() => setIsAuthOpen(false)}
                onLogin={handleAuth}
            />

            <OnboardingTour
                run={showTour}
                onFinish={handleTourComplete}
            />
        </div>
    );
};

export default App;
