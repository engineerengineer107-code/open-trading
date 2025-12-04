
export enum TradeDirection {
  UP = 'UP',
  DOWN = 'DOWN',
}

export enum AssetType {
  CRYPTO = 'Crypto',
  FOREX = 'Forex',
  STOCKS = 'Stocks',
}

export type ViewType = 'TRADE' | 'TRADES' | 'HISTORY' | 'EVENTS' | 'HELP' | 'SETTINGS' | 'ADMIN' | 'MARKET' | 'DASHBOARD' | 'SOCIAL' | 'WALLET';
export type Theme = 'dark' | 'light';

export interface Asset {
  symbol: string;
  name: string;
  type: AssetType;
  payout: number; // e.g., 82%
}

export interface DataPoint {
  time: string; // HH:mm:ss
  price: number;
  timestamp: number;
}

export interface Trade {
  id: string;
  asset: Asset;
  direction: TradeDirection;
  amount: number;
  entryPrice: number;
  startTime: number;
  durationSeconds: number;
  payout: number;
  status: 'ACTIVE' | 'WON' | 'LOST';
  exitPrice?: number;
  stopLoss?: number;
  takeProfit?: number;
}

export type NotificationType = 'success' | 'error' | 'info' | 'warning';

export interface Notification {
  id: string;
  type: NotificationType;
  message: string;
  duration?: number;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  joinDate: number;
  balance: number;
  isAdmin?: boolean;
  password?: string; // In a real app, this would be hashed
}

export interface Transaction {
  id: string;
  userId?: string; // Link transaction to a user
  userName?: string; // Denormalized for display
  type: 'DEPOSIT' | 'WITHDRAWAL' | 'ADMIN_ADJUSTMENT';
  amount: number;
  method: string;
  status: 'COMPLETED' | 'PENDING' | 'FAILED' | 'REJECTED';
  date: number;
  proofImage?: string; // Base64 string of the uploaded receipt
}

export interface ChatMessage {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  senderRole: 'USER' | 'ADMIN';
  message: string;
  timestamp: number;
  read: boolean;
}

export interface Conversation {
  id: string;
  userId: string;
  userName: string;
  lastMessage: string;
  lastMessageTime: number;
  unreadCount: number;
  status: 'OPEN' | 'CLOSED';
}

export interface ThemeColors {
  id: string;
  name: string;
  primary: string;      // Main brand color
  accent: string;       // Accent/highlight color
  background: string;   // Background color
  surface: string;      // Card/panel background
  success: string;      // Success/up color
  danger: string;       // Danger/down color
}

export interface PaymentMethod {
  id: string;
  name: string;                    // e.g., "Vodafone Cash", "Binance"
  type: 'BANK' | 'CRYPTO' | 'EWALLET' | 'EXCHANGE';
  accountDetails: string;          // Account number, wallet address, etc.
  icon?: string;                   // Icon identifier or custom upload
  enabled: boolean;
  order: number;                   // Display order
  createdAt: number;
}

export interface SystemConfig {
  bankInfo: string;
  btcAddress: string;
  usdtAddress: string;
  cashWalletNumber: string; // e.g. Vodafone Cash
  activeTheme: ThemeColors;
  customThemes: ThemeColors[];
  paymentMethods: PaymentMethod[];
}
