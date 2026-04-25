import axios from 'axios';

// Use VITE_API_URL for production, fallback to localhost for local development
const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const fetchCurrencyData = async (baseCurrency = 'USD') => {
    try {
        const response = await axios.get(`${API_BASE}/currency-data`, {
            params: { base: baseCurrency }
        });
        return response.data;
    } catch (error) {
        console.error("Error fetching currency data:", error);
        throw error;
    }
};

export const fetchTravelValue = async (from, to, amount = 1000) => {
    try {
        const response = await axios.get(`${API_BASE}/travel-value`, {
            params: { from, to, amount }
        });
        return response.data;
    } catch (error) {
        console.error("Error fetching travel value:", error);
        throw error;
    }
};
