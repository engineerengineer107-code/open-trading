const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3001;
const DATA_FILE = path.join(__dirname, 'data.json');

app.use(cors());
app.use(bodyParser.json());

// Serve static files from the React frontend app
app.use(express.static(path.join(__dirname, '../dist')));

// Helper to read data
const readData = () => {
    if (!fs.existsSync(DATA_FILE)) {
        return {
            config: {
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
            },
            users: [],
            transactions: [],
            conversations: [],
            messages: []
        };
    }
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
};

// Helper to write data
const writeData = (data) => {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
};

// Initialize data file if not exists
if (!fs.existsSync(DATA_FILE)) {
    writeData(readData());
}

// Routes

// --- Config ---
app.get('/api/config', (req, res) => {
    const data = readData();
    res.json(data.config);
});

app.post('/api/config', (req, res) => {
    const data = readData();
    data.config = req.body;
    writeData(data);
    res.json(data.config);
});

// --- Users ---
app.get('/api/users', (req, res) => {
    const data = readData();
    res.json(data.users);
});

app.post('/api/users', (req, res) => {
    const data = readData();
    data.users = req.body;
    writeData(data);
    res.json(data.users);
});

// --- Transactions ---
app.get('/api/transactions', (req, res) => {
    const data = readData();
    res.json(data.transactions);
});

app.post('/api/transactions', (req, res) => {
    const data = readData();
    data.transactions = req.body;
    writeData(data);
    res.json(data.transactions);
});

// --- Chat ---
app.get('/api/conversations', (req, res) => {
    const data = readData();
    res.json(data.conversations);
});

app.post('/api/conversations', (req, res) => {
    const data = readData();
    data.conversations = req.body;
    writeData(data);
    res.json(data.conversations);
});

app.get('/api/messages', (req, res) => {
    const data = readData();
    res.json(data.messages);
});

app.post('/api/messages', (req, res) => {
    const data = readData();
    data.messages = req.body;
    writeData(data);
    res.json(data.messages);
});


// Anything that doesn't match the above, send back index.html
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../dist/index.html'));
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
