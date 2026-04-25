import React, { useState, useEffect, useMemo } from 'react';
import { scaleLog } from 'd3-scale';
import { ComposableMap, Geographies, Geography, ZoomableGroup } from 'react-simple-maps';
import { Tooltip } from 'react-tooltip';

// Using a standard GeoJSON URL for react-simple-maps
const geoUrl = "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";

const MapChart = ({ data, baseCurrency, onCountrySelect }) => {
    const [tooltipContent, setTooltipContent] = useState("");

    // Create a logarithmic color scale. We use log because currency values vary wildly (0.001 to 50000)
    const colorScale = useMemo(() => {
        if (!data || data.length === 0) return () => "#334155"; // Default fallback color

        const rates = data.map(d => d.exchangeRate).filter(r => r !== null && r !== undefined && r > 0);
        if (rates.length === 0) return () => "#334155";

        const min = Math.min(...rates);
        const max = Math.max(...rates);

        // A warm to cool gradient or intensity gradient.
        // Let's use a dynamic range: stronger currency (lower number relative to base) -> brighter
        return scaleLog()
            .domain([min, max])
            .range(["#fef08a", "#1e3a8a"]); // Yellow (strong) to Dark Blue (weak)
    }, [data]);

    return (
        <div className="w-full h-full">
            <ComposableMap
                projectionConfig={{
                    scale: 140,
                    rotation: [-11, 0, 0],
                }}
                className="w-full h-full"
            >
                <ZoomableGroup zoom={1} maxZoom={4}>
                    <Geographies geography={geoUrl}>
                        {({ geographies }) =>
                            geographies.map((geo) => {
                                // Find matching country data
                                // Note: REST countries cca3 usually matches geo.id, but sometimes we need to map names.
                                // React-simple-maps countries-110m uses ISO numeric or alpha-3 in properties.
                                // We'll try to match by ISO A3 or name as a fallback if necessary.
                                // In the topojson, properties.name is usually available.
                                
                                const d = data.find(s => s.name === geo.properties.name || s.id === geo.id);
                                const isBase = d && d.currencyCode === baseCurrency;
                                
                                // Color logic
                                let color = "#334155"; // Base slate-700
                                if (isBase) {
                                    color = "#10b981"; // Emerald green for base currency country
                                } else if (d && d.exchangeRate) {
                                    color = colorScale(d.exchangeRate);
                                }

                                return (
                                    <Geography
                                        key={geo.rsmKey}
                                        geography={geo}
                                        fill={color}
                                        stroke="#0f172a"
                                        strokeWidth={0.5}
                                        style={{
                                            default: { outline: "none", transition: "all 250ms" },
                                            hover: { fill: "#3b82f6", outline: "none", cursor: "pointer", transition: "all 250ms" },
                                            pressed: { fill: "#2563eb", outline: "none" },
                                        }}
                                        onMouseEnter={() => {
                                            if (d) {
                                                const rateText = d.exchangeRate 
                                                    ? `1 ${baseCurrency} = ${d.exchangeRate.toFixed(2)} ${d.currencyCode}`
                                                    : 'No exchange data';
                                                
                                                setTooltipContent(`${d.name}<br/>
                                                    <span class="text-xs text-slate-300">${d.currencyName || 'Unknown Currency'} (${d.currencySymbol || d.currencyCode || 'N/A'})</span><br/>
                                                    <span class="font-bold text-fin-accent">${rateText}</span>`);
                                            } else {
                                                setTooltipContent(`${geo.properties.name} (No data)`);
                                            }
                                        }}
                                        onMouseLeave={() => {
                                            setTooltipContent("");
                                        }}
                                        onClick={() => {
                                            if (d) onCountrySelect(d);
                                        }}
                                        data-tooltip-id="my-tooltip"
                                        data-tooltip-html={tooltipContent}
                                    />
                                );
                            })
                        }
                    </Geographies>
                </ZoomableGroup>
            </ComposableMap>
            <Tooltip id="my-tooltip" className="z-50 glass-panel !bg-fin-card/95 !opacity-100 !p-3 shadow-2xl" />
        </div>
    );
};

export default MapChart;
