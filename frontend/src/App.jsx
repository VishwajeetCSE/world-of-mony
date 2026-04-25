import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import WorldMap3D from './components/WorldMap3D';
import CurrencyPanel from './components/CurrencyPanel';
import { fetchCurrencyData } from './utils/api';
import { Loader2 } from 'lucide-react';

function App() {
  const [baseCurrency, setBaseCurrency] = useState('USD');
  const [currencyData, setCurrencyData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedCountry, setSelectedCountry] = useState(null);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      setError(null);
      try {
        const result = await fetchCurrencyData(baseCurrency);
        setCurrencyData(result.data);
      } catch (err) {
        setError('Failed to load currency data. Please make sure the backend is running.');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [baseCurrency]);

  return (
    <div className="relative w-full h-screen bg-[#0a0f1c] overflow-hidden font-sans">
      {/* 1. Map Layer (Bottom) */}
      <div className="absolute inset-0 z-0">
        {loading && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#0a0f1c]/50 backdrop-blur-sm">
            <Loader2 className="w-10 h-10 text-cyan-400 animate-spin mb-4" />
            <p className="text-slate-300 font-medium tracking-wide">Initializing 3D World...</p>
          </div>
        )}
        
        {error && (
          <div className="absolute inset-0 z-20 flex items-center justify-center">
            <div className="glass-panel p-6 border-red-500/30 text-center max-w-md backdrop-blur-md bg-red-900/20">
              <p className="text-red-400 mb-2">{error}</p>
              <button 
                onClick={() => setBaseCurrency('USD')}
                className="text-sm bg-slate-800 px-4 py-2 rounded mt-2 hover:bg-slate-700 transition-colors text-white"
              >
                Retry
              </button>
            </div>
          </div>
        )}

        {!error && <WorldMap3D data={currencyData} baseCurrency={baseCurrency} onCountrySelect={setSelectedCountry} />}
      </div>

      {/* 2. UI Overlay Layer (Top) */}
      <div className="absolute inset-0 w-full h-full pointer-events-none z-10">
        <Header />
        <CurrencyPanel 
          baseCurrency={baseCurrency} 
          setBaseCurrency={setBaseCurrency} 
          selectedCountry={selectedCountry}
        />
      </div>
    </div>
  );
}

export default App;
