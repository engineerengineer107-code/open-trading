
import { Asset, AssetType } from '../types';

type PriceCallback = (price: number, timestamp: number) => void;

class MarketDataService {
    private ws: WebSocket | null = null;
    private subscribers: Map<string, Set<PriceCallback>> = new Map();
    private activeAssets: Set<string> = new Set();
    private simulationIntervals: Map<string, NodeJS.Timeout> = new Map();
    private currentPrices: Map<string, number> = new Map();

    constructor() {
        this.connect();
    }

    private connect() {
        // Binance WebSocket URL
        this.ws = new WebSocket('wss://stream.binance.com:9443/ws');

        this.ws.onopen = () => {
            console.log('Connected to Binance WS');
            this.resubscribe();
        };

        this.ws.onmessage = (event) => {
            try {
                const data = JSON.parse(event.data);
                // Handle trade stream: {"e":"trade","E":123456789,"s":"BNBBTC","p":"0.001","q":"100","m":true}
                if (data.e === 'trade') {
                    // Binance symbol is like BTCUSDT
                    // We need to map it back to our symbol format if possible, or store mapping
                    // For simplicity, we'll assume we can construct the map key or iterate
                    const binanceSymbol = data.s.toLowerCase();
                    const price = parseFloat(data.p);
                    const time = data.E;

                    // Find matching asset symbol (e.g. BTC/USD -> btcusdt)
                    // This is a bit inefficient, better to have a map
                    this.notifyBinanceUpdate(binanceSymbol, price, time);
                }
            } catch (e) {
                console.error('Error parsing WS message', e);
            }
        };

        this.ws.onclose = () => {
            console.log('Binance WS closed, reconnecting...');
            setTimeout(() => this.connect(), 5000);
        };

        this.ws.onerror = (err) => {
            console.error('Binance WS error', err);
            this.ws?.close();
        };
    }

    private notifyBinanceUpdate(binanceSymbol: string, price: number, time: number) {
        // Map binance symbol back to our asset symbol
        // e.g. btcusdt -> BTC/USD
        // We can iterate subscribers and check
        for (const [symbol, callbacks] of this.subscribers.entries()) {
            if (symbol.replace('/', '').toLowerCase() + 't' === binanceSymbol ||
                symbol.replace('/', '').toLowerCase() === binanceSymbol) {

                this.currentPrices.set(symbol, price);
                callbacks.forEach(cb => cb(price, time));
            }
        }
    }

    private resubscribe() {
        if (this.activeAssets.size > 0 && this.ws?.readyState === WebSocket.OPEN) {
            const params: string[] = [];
            this.activeAssets.forEach(symbol => {
                // Check if crypto
                // We need to know type here, but we only stored symbol string
                // We'll rely on the subscribe method to handle initial sub
                // Ideally we should store metadata about active assets
            });
        }
    }

    subscribe(asset: Asset, callback: PriceCallback) {
        const symbol = asset.symbol;

        if (!this.subscribers.has(symbol)) {
            this.subscribers.set(symbol, new Set());
        }
        this.subscribers.get(symbol)?.add(callback);
        this.activeAssets.add(symbol);

        if (asset.type === AssetType.CRYPTO) {
            const binanceSymbol = asset.symbol.replace('/', '').toLowerCase();
            // Binance usually uses USDT, so BTC/USD -> btcusdt
            // Note: Binance symbols are like btcusdt. Our symbol is BTC/USD.
            // We'll assume USDT for USD pairs.
            const streamName = `${binanceSymbol}t@trade`; // btcusdt@trade

            if (this.ws?.readyState === WebSocket.OPEN) {
                this.ws.send(JSON.stringify({
                    method: "SUBSCRIBE",
                    params: [streamName],
                    id: 1
                }));
            }
        } else {
            // Start simulation if not already running
            if (!this.simulationIntervals.has(symbol)) {
                this.startSimulation(symbol, 100); // Default start price, ideally passed in
            }
        }
    }

    unsubscribe(asset: Asset, callback: PriceCallback) {
        const symbol = asset.symbol;
        const callbacks = this.subscribers.get(symbol);
        if (callbacks) {
            callbacks.delete(callback);
            if (callbacks.size === 0) {
                this.subscribers.delete(symbol);
                this.activeAssets.delete(symbol);

                if (asset.type === AssetType.CRYPTO) {
                    const binanceSymbol = symbol.replace('/', '').toLowerCase();
                    const streamName = `${binanceSymbol}t@trade`;
                    if (this.ws?.readyState === WebSocket.OPEN) {
                        this.ws.send(JSON.stringify({
                            method: "UNSUBSCRIBE",
                            params: [streamName],
                            id: 1
                        }));
                    }
                } else {
                    this.stopSimulation(symbol);
                }
            }
        }
    }

    private startSimulation(symbol: string, startPrice: number) {
        let currentPrice = this.currentPrices.get(symbol) || startPrice;

        const interval = setInterval(() => {
            const change = (Math.random() - 0.5) * (currentPrice * 0.002); // 0.2% volatility
            currentPrice += change;
            this.currentPrices.set(symbol, currentPrice);

            const callbacks = this.subscribers.get(symbol);
            if (callbacks) {
                const time = Date.now();
                callbacks.forEach(cb => cb(currentPrice, time));
            }
        }, 1000);

        this.simulationIntervals.set(symbol, interval);
    }

    private stopSimulation(symbol: string) {
        const interval = this.simulationIntervals.get(symbol);
        if (interval) {
            clearInterval(interval);
            this.simulationIntervals.delete(symbol);
        }
    }
}

export const marketDataService = new MarketDataService();
