import { Asset, AssetType } from './types';

export const ASSETS: Asset[] = [
  { symbol: 'EUR/USD', name: 'Euro / US Dollar', type: AssetType.FOREX, payout: 82 },
  { symbol: 'GBP/USD', name: 'Great Britain Pound / US Dollar', type: AssetType.FOREX, payout: 80 },
  { symbol: 'USD/JPY', name: 'US Dollar / Japanese Yen', type: AssetType.FOREX, payout: 85 },
  { symbol: 'AUD/CAD', name: 'Australian Dollar / Canadian Dollar', type: AssetType.FOREX, payout: 75 },
  { symbol: 'BTC/USD', name: 'Bitcoin', type: AssetType.CRYPTO, payout: 90 },
  { symbol: 'ETH/USD', name: 'Ethereum', type: AssetType.CRYPTO, payout: 88 },
  { symbol: 'SOL/USD', name: 'Solana', type: AssetType.CRYPTO, payout: 85 },
  { symbol: 'AAPL', name: 'Apple Inc.', type: AssetType.STOCKS, payout: 78 },
  { symbol: 'TSLA', name: 'Tesla Inc.', type: AssetType.STOCKS, payout: 75 },
  { symbol: 'GOLD', name: 'Gold Spot', type: AssetType.STOCKS, payout: 70 },
];

export const INITIAL_BALANCE = 10000.00; // Demo money
export const CHART_HISTORY_LENGTH = 60; // Keep last 60 ticks visible