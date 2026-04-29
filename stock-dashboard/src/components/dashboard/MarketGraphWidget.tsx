'use client';

import { useState, useEffect } from 'react';
import { scaleTime, scaleLinear } from 'd3-scale';
import { IndexCard } from './IndexCard';
import { Loader2 } from 'lucide-react';

interface Quote {
  date: string;
  price: number;
  open: number;
  low: number;
  high: number;
  volume: number;
}

export function MarketGraphWidget({ initialIndices }: { initialIndices: any[] }) {
  const [activeIndex, setActiveIndex] = useState(initialIndices[0]?.symbol || '^NSEI');
  const [activeRange, setActiveRange] = useState('1Y');
  
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  // Fetch Chart Timeline Data
  useEffect(() => {
    let active = true;
    const fetchChart = async () => {
      setIsLoading(true);
      try {
        const res = await fetch(`/api/indices/${activeIndex}/chart?range=${activeRange}`);
        if (!res.ok) throw new Error("Chart fetch failed");
        const data = await res.json();
        if (active) {
          setQuotes(data.quotes || []);
        }
      } catch (err) {
        console.error(err);
      } finally {
        if (active) setIsLoading(false);
      }
    };
    fetchChart();
    return () => { active = false; };
  }, [activeIndex, activeRange]);

  // Compute SVG Points Logically
  const svgWidth = 400;
  const svgHeight = 150;
  let pathD = "";
  let fillPathD = "";
  let displayMin = 0;
  let displayMax = 0;

  let hoverX = 0;
  let hoverY = 0;
  let hoverQuote: Quote | null = null;

  if (quotes.length > 1) {
    const minDate = Math.min(...quotes.map((q) => new Date(q.date).getTime()));
    const maxDate = Math.max(...quotes.map((q) => new Date(q.date).getTime()));
    
    // Fallback exactly to minimum logical height boundaries strictly preventing flat scale breakdown
    const rawMinPrice = Math.min(...quotes.map((q) => q.price));
    const rawMaxPrice = Math.max(...quotes.map((q) => q.price));
    const priceDiff = rawMaxPrice - rawMinPrice;
    
    displayMin = rawMinPrice;
    displayMax = rawMaxPrice;

    const minPrice = rawMinPrice - (priceDiff * 0.1);
    const maxPrice = rawMaxPrice + (priceDiff * 0.1);

    const padding = 10;
    const xScale = scaleTime().domain([minDate, maxDate]).range([0, svgWidth]);
    const yScale = scaleLinear().domain([minPrice, maxPrice]).range([svgHeight - padding, padding]);

    pathD = quotes.map((q, i) => {
      const x = xScale(new Date(q.date).getTime());
      const y = yScale(q.price);
      return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
    }).join(' ');

    if (pathD) {
       fillPathD = `${pathD} L${svgWidth},${svgHeight} L0,${svgHeight} Z`;
    }

    if (hoverIndex !== null && hoverIndex >= 0 && hoverIndex < quotes.length) {
      hoverQuote = quotes[hoverIndex];
      hoverX = xScale(new Date(hoverQuote.date).getTime());
      hoverY = yScale(hoverQuote.price);
    }
  }

  // Active Symbol Object Ref
  const activeSymbolObj = initialIndices.find(idx => idx.symbol === activeIndex);
  const isPositive = activeSymbolObj ? activeSymbolObj.change >= 0 : true;
  const strokeColor = isPositive ? "#00e676" : "#f23645";

  return (
    <div className="rounded-lg border border-white/5 bg-[#14161b] p-4 flex flex-col gap-4 overflow-hidden relative shadow-md h-full">
      <div className="flex gap-4 border-b border-white/5 pb-2 shrink-0">
        <span className="text-[11px] font-medium text-zinc-100 bg-white/5 px-3 py-1 rounded">Indices</span>
        <span className="text-[11px] font-medium text-zinc-500 hover:text-zinc-300 cursor-pointer px-1 py-1">Futures</span>
        <span className="text-[11px] font-medium text-zinc-500 hover:text-zinc-300 cursor-pointer px-1 py-1">Bonds</span>
        <span className="text-[11px] font-medium text-zinc-500 hover:text-zinc-300 cursor-pointer px-1 py-1">Forex</span>
      </div>
      
      {/* Dynamic SVG Line Graph */}
      <div className="flex-1 relative flex items-center justify-center w-full min-h-[100px]">
        {isLoading ? (
          <Loader2 className="w-5 h-5 animate-spin text-zinc-500" />
        ) : quotes.length === 0 ? (
           <span className="text-xs text-zinc-500">No active chart data</span>
        ) : (
          <>
            <span className="absolute top-1 left-2 text-[10px] text-zinc-500/70 font-mono z-10 pointer-events-none transition-opacity duration-200" style={{ opacity: hoverIndex !== null ? 0 : 1 }}>H: {Math.round(displayMax).toLocaleString('en-IN')}</span>
            <span className="absolute bottom-1 left-2 text-[10px] text-zinc-500/70 font-mono z-10 pointer-events-none transition-opacity duration-200" style={{ opacity: hoverIndex !== null ? 0 : 1 }}>L: {Math.round(displayMin).toLocaleString('en-IN')}</span>
            
            <div className="absolute inset-0 z-20"
                 onMouseLeave={() => setHoverIndex(null)}
                 onMouseMove={(e) => {
                   if (quotes.length < 2) return;
                   const rect = e.currentTarget.getBoundingClientRect();
                   const xProp = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
                   setHoverIndex(Math.round(xProp * (quotes.length - 1)));
                 }}
            />

            <svg viewBox={`0 0 ${svgWidth} ${svgHeight}`} className="w-full h-full preserve-3d absolute inset-0 pointer-events-none" preserveAspectRatio="none">
              <path d={pathD} fill="none" stroke={strokeColor} strokeWidth="2" vectorEffect="non-scaling-stroke" />
              <path d={fillPathD} fill="url(#grad)" stroke="none" />
              
              {hoverIndex !== null && hoverQuote && (
                <>
                  <line x1={hoverX} y1={0} x2={hoverX} y2={svgHeight} stroke="#52525b" strokeWidth="1" strokeDasharray="3 3" vectorEffect="non-scaling-stroke" />
                  <line x1={0} y1={hoverY} x2={svgWidth} y2={hoverY} stroke="#52525b" strokeWidth="1" strokeDasharray="3 3" vectorEffect="non-scaling-stroke" />
                </>
              )}

              <defs>
                <linearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={strokeColor} stopOpacity="0.2" />
                  <stop offset="100%" stopColor={strokeColor} stopOpacity="0" />
                </linearGradient>
              </defs>
            </svg>

            {hoverIndex !== null && hoverQuote && (
              <div 
                className="absolute z-30 bg-[#1e2025] border border-white/10 rounded-lg p-3 shadow-xl pointer-events-none flex flex-col gap-1.5 min-w-[140px]"
                style={{
                  top: '5px',
                  ...(hoverX > svgWidth / 2 ? { right: '10px' } : { left: '10px' })
                }}
              >
                 <div className="flex justify-between items-center text-[11px] mb-1">
                   <span className="text-zinc-400">Date:</span>
                   <span className="text-white font-medium">{new Date(hoverQuote.date).toLocaleDateString([], { month: 'short', day: 'numeric', year:'numeric' })}</span>
                 </div>
                 <div className="flex justify-between items-center text-[11px]">
                   <span className="text-zinc-400">Close:</span>
                   <span className="text-white font-mono">{hoverQuote.price.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</span>
                 </div>
                 <div className="flex justify-between items-center text-[11px]">
                   <span className="text-zinc-400">Open:</span>
                   <span className="text-white font-mono">{hoverQuote.open.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</span>
                 </div>
                 <div className="flex justify-between items-center text-[11px]">
                   <span className="text-zinc-400">High:</span>
                   <span className="text-white font-mono">{hoverQuote.high.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</span>
                 </div>
                 <div className="flex justify-between items-center text-[11px]">
                   <span className="text-zinc-400">Low:</span>
                   <span className="text-white font-mono">{hoverQuote.low.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</span>
                 </div>
                 <div className="flex justify-between items-center text-[11px]">
                   <span className="text-zinc-400">Volume:</span>
                   <span className="text-white font-mono">{hoverQuote.volume.toLocaleString('en-IN')}</span>
                 </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Time Filters */}
      <div className="flex items-center justify-between px-2 text-[10px] text-zinc-500 font-medium shrink-0">
        {['1D', '1W', '1M', '3M', '1Y', '5Y', 'All'].map(range => (
            <span 
               key={range} 
               onClick={() => setActiveRange(range)}
               className={`cursor-pointer px-2 py-0.5 rounded transition ${activeRange === range ? 'bg-white/10 text-white' : 'hover:text-zinc-300'}`}
            >
               {range}
            </span>
        ))}
      </div>

      {/* Index Tracker List */}
      <div className="flex flex-col gap-0 border-t border-white/5 pt-2 mt-2 overflow-y-auto min-h-0">
        {initialIndices.map((idx: any) => (
          <IndexCard 
             key={idx.symbol} 
             data={idx} 
             active={activeIndex === idx.symbol} 
             onClick={() => setActiveIndex(idx.symbol)} 
          />
        ))}
      </div>
    </div>
  );
}
