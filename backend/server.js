const express = require('express');
const cors = require('cors');
const axios = require('axios');
const dotenv = require('dotenv');
const mongoose = require('mongoose');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// MongoDB Connection
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/worldofmoney';
mongoose.connect(MONGO_URI)
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('MongoDB connection error:', err));

// User Preference Schema
const preferenceSchema = new mongoose.Schema({
  userId: { type: String, required: true, unique: true },
  baseCurrency: { type: String, default: 'USD' },
  history: [{ type: String }], // Array of country IDs viewed
  theme: { type: String, default: 'dark' }
}, { timestamps: true });

const Preference = mongoose.model('Preference', preferenceSchema);

// Preferences Routes
app.get('/api/preferences/:userId', async (req, res) => {
    try {
        const pref = await Preference.findOne({ userId: req.params.userId });
        res.json(pref || { baseCurrency: 'USD', history: [] });
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch preferences' });
    }
});

app.post('/api/preferences', async (req, res) => {
    try {
        const { userId, baseCurrency, historyItem, theme } = req.body;
        let pref = await Preference.findOne({ userId });
        
        if (!pref) {
            pref = new Preference({ userId });
        }
        
        if (baseCurrency) pref.baseCurrency = baseCurrency;
        if (theme) pref.theme = theme;
        if (historyItem) {
            // keep last 10
            pref.history = [historyItem, ...pref.history.filter(i => i !== historyItem)].slice(0, 10);
        }
        
        await pref.save();
        res.json(pref);
    } catch (error) {
        res.status(500).json({ error: 'Failed to save preferences' });
    }
});

// In-memory cache for REST Countries data (as it rarely changes)
let cachedCountries = null;
let lastCountryFetch = null;

const getCountries = async () => {
    // Cache for 24 hours
    if (cachedCountries && lastCountryFetch && (Date.now() - lastCountryFetch) < 24 * 60 * 60 * 1000) {
        return cachedCountries;
    }
    const response = await axios.get('https://restcountries.com/v3.1/all?fields=cca3,name,currencies');
    cachedCountries = response.data;
    lastCountryFetch = Date.now();
    return cachedCountries;
};

app.get('/api/currency-data', async (req, res) => {
    try {
        const base = (req.query.base || 'USD').toUpperCase();
        
        // 1. Fetch exchange rates
        // Frankfurter API is free and doesn't require a key
        let rates = {};
        try {
            const ratesResponse = await axios.get(`https://api.frankfurter.app/latest?from=${base}`);
            rates = ratesResponse.data.rates;
            rates[base] = 1; // Add base currency itself
        } catch (error) {
            console.error("Exchange rate fetch error:", error.message);
            // Fallback or handle error. Some currencies might not be supported by Frankfurter as a base.
            if (error.response && error.response.status === 404) {
                 return res.status(400).json({ error: `Base currency ${base} not supported by exchange API.` });
            }
            throw error;
        }

        // 2. Fetch country data
        const countries = await getCountries();

        // 3. Map the data
        const mappedData = countries.map(country => {
            let currencyCode = null;
            let currencyName = null;
            let currencySymbol = null;
            let exchangeRate = null;

            if (country.currencies) {
                const codes = Object.keys(country.currencies);
                if (codes.length > 0) {
                    currencyCode = codes[0];
                    currencyName = country.currencies[currencyCode].name;
                    currencySymbol = country.currencies[currencyCode].symbol;
                    
                    if (rates[currencyCode]) {
                        exchangeRate = rates[currencyCode];
                    }
                }
            }

            return {
                id: country.cca3, // ISO A3 code (used by GeoJSON usually)
                name: country.name.common,
                currencyCode,
                currencyName,
                currencySymbol,
                exchangeRate
            };
        });

        res.json({
            base,
            data: mappedData
        });

    } catch (error) {
        console.error("Error generating currency data:", error.message);
        res.status(500).json({ error: 'Failed to fetch currency data' });
    }
});

// Basic travel value calculator endpoint
app.get('/api/travel-value', async (req, res) => {
    const { from, to, amount } = req.query;
    if (!from || !to || !amount) {
        return res.status(400).json({ error: 'Missing from, to, or amount parameter' });
    }

    try {
        const ratesResponse = await axios.get(`https://api.frankfurter.app/latest?from=${from.toUpperCase()}`);
        const rates = ratesResponse.data.rates;
        rates[from.toUpperCase()] = 1;

        const targetRate = rates[to.toUpperCase()];
        if (!targetRate) {
            return res.status(400).json({ error: `Currency ${to} not found relative to ${from}` });
        }

        const convertedAmount = parseFloat(amount) * targetRate;
        res.json({
            from,
            to,
            originalAmount: parseFloat(amount),
            convertedAmount,
            rate: targetRate
        });

    } catch (error) {
         console.error("Travel value error:", error.message);
         res.status(500).json({ error: 'Failed to calculate travel value' });
    }
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
