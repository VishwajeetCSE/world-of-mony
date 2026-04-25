import React, { useState } from 'react';
import { fetchTravelValue } from '../utils/api';
import { ArrowRight, PlaneTakeoff, Info } from 'lucide-react';

const popularCurrencies = ['USD', 'EUR', 'GBP', 'INR', 'JPY', 'AUD', 'CAD', 'CHF', 'CNY', 'SGD'];

const CurrencyPanel = ({ baseCurrency, setBaseCurrency, selectedCountry }) => {
    const [travelValue, setTravelValue] = useState(null);
    const [loading, setLoading] = useState(false);

    const handleCalculateTravel = async () => {
        if (!selectedCountry || !selectedCountry.currencyCode) return;
        setLoading(true);
        try {
            const data = await fetchTravelValue(baseCurrency, selectedCountry.currencyCode, 1000);
            setTravelValue(data);
        } catch (error) {
            console.error(error);
            setTravelValue({ error: 'Failed to calculate' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="absolute top-24 right-6 w-80 flex flex-col gap-4 max-h-[calc(100vh-8rem)] overflow-y-auto overflow-x-hidden pb-4">
            
            {/* Base Currency Selector */}
            <div className="glass-panel p-5">
                <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-3">Base Currency</h2>
                <select 
                    value={baseCurrency}
                    onChange={(e) => setBaseCurrency(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-600 text-white rounded-lg p-2.5 focus:ring-2 focus:ring-fin-accent focus:border-transparent outline-none transition-all"
                >
                    {popularCurrencies.map(c => (
                        <option key={c} value={c}>{c}</option>
                    ))}
                    <option disabled>───────</option>
                    <option value="BRL">BRL</option>
                    <option value="ZAR">ZAR</option>
                    <option value="MXN">MXN</option>
                    <option value="KRW">KRW</option>
                </select>
                <div className="mt-3 flex items-start gap-2 text-xs text-slate-400">
                    <Info className="w-4 h-4 shrink-0 mt-0.5" />
                    <p>The map heatmap and all calculations are relative to this base currency.</p>
                </div>
            </div>

            {/* Travel Value Calculator */}
            <div className={`glass-panel p-5 transition-all duration-500 ${selectedCountry ? 'opacity-100 translate-x-0' : 'opacity-50 translate-x-4 pointer-events-none'}`}>
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">Travel Value</h2>
                    <PlaneTakeoff className="w-5 h-5 text-fin-accent" />
                </div>

                {selectedCountry ? (
                    <div className="space-y-4">
                        <div className="bg-slate-800/50 p-3 rounded-lg border border-slate-700/50">
                            <p className="text-xs text-slate-400 mb-1">Destination</p>
                            <p className="font-medium">{selectedCountry.name}</p>
                            <p className="text-sm text-slate-300">{selectedCountry.currencyName} ({selectedCountry.currencyCode})</p>
                        </div>

                        <button 
                            onClick={handleCalculateTravel}
                            disabled={loading || selectedCountry.currencyCode === baseCurrency}
                            className="w-full bg-fin-accent hover:bg-fin-accent-hover disabled:bg-slate-700 text-white font-medium py-2.5 rounded-lg transition-colors flex items-center justify-center gap-2"
                        >
                            {loading ? 'Calculating...' : `Convert 1000 ${baseCurrency}`}
                        </button>

                        {travelValue && !travelValue.error && (
                            <div className="mt-4 p-4 rounded-xl bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700">
                                <p className="text-xs text-slate-400 text-center mb-2">Value equivalence</p>
                                <div className="flex items-center justify-center gap-3 text-lg font-bold">
                                    <span>1000 {baseCurrency}</span>
                                    <ArrowRight className="w-4 h-4 text-fin-accent" />
                                    <span className="text-emerald-400">
                                        {travelValue.convertedAmount.toLocaleString(undefined, { maximumFractionDigits: 2 })} {selectedCountry.currencyCode}
                                    </span>
                                </div>
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="text-center py-6 text-sm text-slate-500">
                        Select a country on the map to calculate travel value.
                    </div>
                )}
            </div>

            {/* Legend (Minimal) */}
            <div className="glass-panel p-5">
                <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-3">Map Legend</h2>
                <div className="h-2 w-full rounded-full bg-gradient-to-r from-yellow-200 via-blue-500 to-blue-900 mb-2"></div>
                <div className="flex justify-between text-xs text-slate-400">
                    <span>High Value</span>
                    <span>Low Value</span>
                </div>
            </div>
        </div>
    );
};

export default CurrencyPanel;
