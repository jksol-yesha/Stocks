'use client';

import { useState, useEffect } from 'react';
import { ChevronDown, BarChart3 } from 'lucide-react';

export default function DashboardPage() {
  const [marketData, setMarketData] = useState<any>(null);

  useEffect(() => {
    const fetchMarket = async () => {
      try {
        const res = await fetch('/api/market');
        if (res.ok) {
           const data = await res.json();
           setMarketData(data);
        }
      } catch (err) {
        console.error('Failed to fetch live data', err);
      }
    };
    fetchMarket();
    const interval = setInterval(fetchMarket, 30000);
    return () => clearInterval(interval);
  }, []);

  const getLive = (id: string, field: 'price'|'change'|'changePercent'|'open'|'high'|'low'|'prev', fallback: string) => {
    if (!marketData || !marketData[id] || !marketData[id][field]) return fallback;
    return marketData[id][field];
  };

  const cv = (id: string, fallbackDir: 'up'|'down') => {
    if (!marketData || !marketData[id]) return fallbackDir === 'up' ? 'text-[#089981]' : 'text-[#f23645]';
    return marketData[id].isPositive ? 'text-[#089981]' : 'text-[#f23645]';
  };

  const bgv = (id: string, fallbackDir: 'up'|'down') => {
    if (!marketData || !marketData[id]) return fallbackDir === 'up' ? 'bg-[#089981]' : 'bg-[#f23645]';
    return marketData[id].isPositive ? 'bg-[#089981]' : 'bg-[#f23645]';
  };

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-[#0e1117] text-zinc-300 font-sans tracking-tight">
      
      {/* Navbar */}
      <header className="flex h-[56px] items-center justify-between border-b border-white/5 bg-[#14161b] px-6 shrink-0 z-10">
        <div className="flex items-center gap-3">
          <BarChart3 className="h-6 w-6 text-yellow-400 stroke-[2.5]" />
          <span className="text-xl font-extrabold tracking-tight text-white">Signalist</span>
        </div>
        
        <nav className="flex items-center gap-8 text-[13px] font-medium text-zinc-400">
          <span className="text-zinc-100 cursor-pointer font-semibold">Dashboard</span>
          <span className="cursor-pointer hover:text-zinc-200 transition">Search</span>
          <span className="cursor-pointer hover:text-zinc-200 transition">Watchlist</span>
        </nav>
        
        <div className="flex items-center gap-3 cursor-pointer group">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 text-xs font-semibold text-white ring-2 ring-[#0e1117]">
            JS
          </div>
          <span className="text-[13px] font-medium text-zinc-200 group-hover:text-white transition">Jane Smith</span>
          <ChevronDown className="h-4 w-4 text-zinc-500 group-hover:text-zinc-300 transition" />
        </div>
      </header>

      {/* Main Grid Workspace */}
      <main className="flex-1 w-full h-[calc(100vh-56px)] overflow-hidden p-4">
        <div className="max-w-[1920px] mx-auto w-full h-full grid grid-cols-[1.1fr_2.5fr] gap-4 min-h-0">
          
          {/* ================================= */}
          {/* ======== LEFT COLUMN ============ */}
          {/* ================================= */}
          <div className="flex flex-col gap-4 min-h-0 h-full">
            
            {/* 1. Market Graph Widget */}
            <div className="flex-[1.2] rounded-lg border border-white/5 bg-[#14161b] p-4 flex flex-col gap-4 overflow-hidden relative shadow-md">
              <div className="flex gap-4 border-b border-white/5 pb-2">
                <span className="text-[11px] font-medium text-zinc-100 bg-white/5 px-3 py-1 rounded">Indices</span>
                <span className="text-[11px] font-medium text-zinc-500 hover:text-zinc-300 cursor-pointer px-1 py-1">Futures</span>
                <span className="text-[11px] font-medium text-zinc-500 hover:text-zinc-300 cursor-pointer px-1 py-1">Bonds</span>
                <span className="text-[11px] font-medium text-zinc-500 hover:text-zinc-300 cursor-pointer px-1 py-1">Forex</span>
              </div>
              
              {/* SVG Line Graph Mockup */}
              <div className="flex-1 relative flex items-center w-full min-h-[100px]">
                <svg viewBox="0 0 400 150" className="w-full h-full preserve-3d" preserveAspectRatio="none">
                  <path d="M0,120 L20,100 L40,110 L60,80 L80,90 L100,50 L120,60 L140,20 L160,30 L180,10 L200,40 L220,10 L240,40 L260,20 L280,60 L300,50 L320,120 L340,90 L360,30 L380,50 L400,10" fill="none" stroke="#00e676" strokeWidth="2" vectorEffect="non-scaling-stroke" />
                  <path d="M0,120 L20,100 L40,110 L60,80 L80,90 L100,50 L120,60 L140,20 L160,30 L180,10 L200,40 L220,10 L240,40 L260,20 L280,60 L300,50 L320,120 L340,90 L360,30 L380,50 L400,10 L400,150 L0,150 Z" fill="url(#grad)" stroke="none" />
                  <defs>
                    <linearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#00e676" stopOpacity="0.2" />
                      <stop offset="100%" stopColor="#00e676" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                </svg>
              </div>

              {/* Time Filters */}
              <div className="flex items-center justify-between px-2 text-[10px] text-zinc-500 font-medium">
                <span className="cursor-pointer hover:text-zinc-300">1D</span>
                <span className="cursor-pointer hover:text-zinc-300">1M</span>
                <span className="cursor-pointer hover:text-zinc-300">3M</span>
                <span className="bg-white/10 text-white px-2 py-0.5 rounded cursor-pointer">1Y</span>
                <span className="cursor-pointer hover:text-zinc-300">5Y</span>
                <span className="cursor-pointer hover:text-zinc-300">All</span>
              </div>

              {/* Index Tracker List */}
              <div className="flex flex-col gap-0 border-t border-white/5 pt-2 mt-2">
                {[
                  { tag: '50', sym: 'NIFTY 50', desc: 'NSE Index', val: getLive('NIFTY 50', 'price', '24,834.85'), chg: getLive('NIFTY 50', 'change', '-11.60'), pct: getLive('NIFTY 50', 'changePercent', '-0.18%'), bg: bgv('NIFTY 50', 'down'), tc: cv('NIFTY 50', 'down') },
                  { tag: '30', sym: 'SENSEX', desc: 'BSE Sensex', val: getLive('SENSEX', 'price', '81,332.72'), chg: getLive('SENSEX', 'change', '-44.20'), pct: getLive('SENSEX', 'changePercent', '-0.19%'), bg: bgv('SENSEX', 'up'), tc: cv('SENSEX', 'down') },
                  { tag: '12', sym: 'BANK NIFTY', desc: 'NSE Bank Index', val: getLive('BANK NIFTY', 'price', '51,248.30'), chg: getLive('BANK NIFTY', 'change', '-99.30'), pct: getLive('BANK NIFTY', 'changePercent', '-0.21%'), bg: bgv('BANK NIFTY', 'down'), tc: cv('BANK NIFTY', 'down') },
                ].map(idx => (
                  <div key={idx.sym} className="flex justify-between items-center py-2.5 px-2 hover:bg-white/[0.02] rounded cursor-pointer transition">
                    <div className="flex items-center gap-3">
                      <div className={`h-6 w-6 rounded-full flex items-center justify-center text-[10px] font-bold text-white shadow-sm ${idx.bg}`}>
                        {idx.tag}
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[12px] font-bold text-zinc-200">{idx.sym}</span>
                        <span className="text-[10px] text-zinc-500 leading-none mt-0.5">{idx.desc}</span>
                      </div>
                    </div>
                    <div className="flex flex-col items-end">
                      <span className="text-[12px] font-semibold text-zinc-200">{idx.val}</span>
                      <div className="flex items-center gap-1.5 leading-none mt-1">
                        <span className={`text-[10px] ${idx.tc}`}>{idx.chg}</span>
                        <span className={`text-[10px] ${idx.tc}`}>{idx.pct}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 2. Top Stories News Feed */}
            <div className="flex-1 rounded-lg border border-white/5 bg-[#14161b] p-5 flex flex-col overflow-y-auto shadow-md min-h-0">
              <h2 className="text-lg font-bold text-white mb-4">Top Stories</h2>
              <div className="flex flex-col gap-6">
                {[
                  { tag: '🇮🇳 ET • yesterday', title: 'RBI Monetary Policy: Repo Rate Kept Unchanged, Inflation Outlook Stable. Markets React Positively.' },
                  { tag: '💸 MC • yesterday', title: 'Reliance Industries Hits Market Cap Milestone Near ₹20 Trillion as Quarter Earnings Approach.' },
                  { tag: '📊 CNBC • today', title: 'FIIs Dump Indian Equities: ₹3,000 Crore Pulled Out Amid Global Volatility. What\'s Next?' },
                  { tag: '🏭 RE • 2 hours ago', title: 'L&T Secures Massive Middle East Civil Contract. Shares Surge 4% in Early Trading Session.' },
                ].map((news, i) => (
                  <div key={i} className="flex flex-col gap-1.5 cursor-pointer group">
                    <span className="text-[10px] text-zinc-500 font-medium">{news.tag}</span>
                    <p className="text-[13px] font-medium text-zinc-300 leading-snug group-hover:text-yellow-400 transition">
                      {news.title}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ================================= */}
          {/* ======= RIGHT COLUMN ============ */}
          {/* ================================= */}
          <div className="flex flex-col gap-4 min-h-0 h-full">
            
            {/* 1. Heatmap / Treemap Mockup */}
            <div className="flex-[1.5] rounded-lg border border-white/5 bg-[#14161b] shadow-md flex flex-col p-2 overflow-hidden min-h-0">
              {/* Complex Responsive CSS Grid matching the Heatmap visual density */}
              <div className="w-full h-full grid grid-cols-12 grid-rows-6 gap-0.5">
                
                {/* Tech Sector - Top Left Massive Block */}
                <div className={`col-span-5 row-span-4 ${bgv('TCS', 'up')} flex flex-col items-center justify-center relative p-2 shadow-inner hover:brightness-110 cursor-pointer overflow-hidden group rounded-tl uppercase`}>
                  <span className="absolute top-1 left-2 text-[10px] font-semibold text-white/70">Technology Services</span>
                  <div className="flex flex-col items-center transform group-hover:scale-105 transition duration-300">
                    <span className="text-4xl font-black text-white px-2">TCS</span>
                    <span className="text-lg font-semibold text-white">{getLive('TCS', 'changePercent', '+1.02%')}</span>
                  </div>
                </div>

                {/* Energy Sector - Top Middle */}
                <div className={`col-span-4 row-span-3 ${bgv('RELIANCE', 'down')} flex flex-col items-center justify-center relative p-2 shadow-inner hover:brightness-110 cursor-pointer overflow-hidden group uppercase`}>
                  <span className="absolute top-1 left-2 text-[10px] font-semibold text-white/70">Energy Minerals</span>
                  <div className="flex flex-col items-center transform group-hover:scale-105 transition duration-300">
                    <span className="text-3xl font-black text-white px-2">RELIANCE</span>
                    <span className="text-md font-semibold text-white">{getLive('RELIANCE', 'changePercent', '-0.26%')}</span>
                  </div>
                </div>

                {/* Smaller Tech Blocks under Energy */}
                <div className={`col-span-2 row-span-1 ${bgv('INFY', 'up')} flex flex-col items-center justify-center relative shadow-inner hover:brightness-110 cursor-pointer overflow-hidden uppercase`}>
                  <span className="text-sm font-bold text-white">INFY</span>
                  <span className="text-[9px] text-white">{getLive('INFY', 'changePercent', '+0.08%')}</span>
                </div>
                <div className={`col-span-2 row-span-1 ${bgv('WIPRO', 'down')} flex flex-col items-center justify-center relative shadow-inner hover:brightness-110 cursor-pointer overflow-hidden uppercase`}>
                  <span className="text-sm font-bold text-white">WIPRO</span>
                  <span className="text-[9px] text-white">-0.41%</span>
                </div>

                {/* Financial Sector - Right Column Master Block */}
                <div className={`col-span-3 row-span-6 ${bgv('HDFCBANK', 'down')} flex flex-col relative p-1 shadow-inner gap-0.5 overflow-hidden rounded-tr uppercase`}>
                  <span className="ml-1 mt-1 text-[10px] font-semibold text-white/70 mb-1 leading-none">Finance</span>
                  <div className="grid grid-cols-2 grid-rows-5 gap-0.5 h-full w-full">
                    <div className="col-span-2 row-span-2 bg-black/20 flex flex-col items-center justify-center cursor-pointer hover:bg-black/30">
                      <span className="text-2xl font-bold text-white">HDFCBANK</span>
                      <span className="text-xs text-white">{getLive('HDFCBANK', 'changePercent', '-0.58%')}</span>
                    </div>
                    <div className="col-span-1 row-span-2 bg-black/20 flex flex-col items-center justify-center cursor-pointer hover:bg-black/30">
                      <span className="text-lg font-bold text-white">ICICI</span>
                      <span className="text-[10px] text-white">{getLive('ICICI', 'changePercent', '-0.45%')}</span>
                    </div>
                    <div className="col-span-1 row-span-2 bg-black/20 flex flex-col items-center justify-center cursor-pointer hover:bg-black/30">
                      <span className="text-lg font-bold text-white">AXIS</span>
                      <span className="text-[10px] text-white">{getLive('AXIS', 'changePercent', '-0.96%')}</span>
                    </div>
                    <div className={`col-span-1 row-span-1 ${bgv('SBI', 'up')} flex flex-col items-center justify-center cursor-pointer hover:bg-black/30`}>
                      <span className="text-[10px] font-bold text-white">SBIN</span>
                    </div>
                    <div className="col-span-1 row-span-1 bg-black/20 flex flex-col items-center justify-center cursor-pointer hover:bg-black/30">
                      <span className="text-[10px] font-bold text-white">KOTAK</span>
                    </div>
                  </div>
                </div>

                {/* Bottom Left Blocks - Consumer / Automotives */}
                <div className={`col-span-3 row-span-2 ${bgv('ITC', 'down')} flex flex-col items-center justify-center relative shadow-inner hover:brightness-110 cursor-pointer overflow-hidden group rounded-bl uppercase`}>
                  <span className="absolute top-1 left-2 text-[9px] font-semibold text-white/70">Consumer Non-Durables</span>
                  <div className="flex flex-col items-center transform group-hover:scale-105 transition duration-300">
                    <span className="text-2xl font-black text-white">ITC</span>
                    <span className="text-sm font-semibold text-white">{getLive('ITC', 'changePercent', '-0.59%')}</span>
                  </div>
                </div>
                <div className={`col-span-2 row-span-2 ${bgv('TATAMOTORS', 'up')} flex flex-col items-center justify-center relative shadow-inner hover:brightness-110 cursor-pointer overflow-hidden group uppercase`}>
                  <span className="absolute top-1 left-2 text-[9px] font-semibold text-white/70">Automotive</span>
                  <div className="flex flex-col items-center transform group-hover:scale-105 transition duration-300">
                    <span className="text-xl font-black text-white">TATAMOTORS</span>
                    <span className="text-[10px] font-semibold text-white">{getLive('TATAMOTORS', 'changePercent', '+1.16%')}</span>
                  </div>
                </div>

                <div className="col-span-4 row-span-2 bg-[#089981] grid grid-cols-4 grid-rows-2 gap-0.5 p-0.5 shadow-inner uppercase">
                  <div className="col-span-2 row-span-2 bg-black/20 flex flex-col items-center justify-center cursor-pointer hover:bg-black/30">
                    <span className="text-xl font-bold text-white">L&T</span>
                    <span className="text-[9px] text-white">+1.94%</span>
                  </div>
                  <div className="bg-black/20 flex items-center justify-center cursor-pointer hover:bg-black/30"><span className="text-xs text-white font-bold">M&M</span></div>
                  <div className="bg-black/20 flex items-center justify-center cursor-pointer hover:bg-black/30"><span className="text-xs text-white font-bold">MARUTI</span></div>
                  <div className="bg-[#f23645]/80 flex items-center justify-center cursor-pointer hover:bg-black/30"><span className="text-xs text-white font-bold">TITAN</span></div>
                  <div className="bg-[#f23645]/80 flex items-center justify-center cursor-pointer hover:bg-black/30"><span className="text-[10px] text-white font-bold">SUNPHARMA</span></div>
                </div>

              </div>
              
              {/* Heatmap Legend */}
              <div className="h-4 mt-2 flex justify-between items-end pb-1 px-1">
                <div className="flex gap-px h-2.5 w-32 items-end">
                  <div className="bg-[#f23645] flex-1 h-2.5"></div>
                  <div className="bg-[#f23645]/80 flex-1 h-2"></div>
                  <div className="bg-[#f23645]/60 flex-1 h-1.5"></div>
                  <div className="bg-zinc-700 flex-1 h-1"></div>
                  <div className="bg-[#089981]/60 flex-1 h-1.5"></div>
                  <div className="bg-[#089981]/80 flex-1 h-2"></div>
                  <div className="bg-[#089981] flex-1 h-2.5"></div>
                </div>
                <div className="flex gap-2 text-[9px] text-white/50 tracking-wider font-semibold">
                  <span>-3%</span>
                  <span>-2%</span>
                  <span>-1%</span>
                  <span>0%</span>
                  <span>1%</span>
                  <span>2%</span>
                  <span>3%</span>
                </div>
              </div>
            </div>

            {/* 2. Bottom Data Table */}
            <div className="flex-1 rounded-lg border border-white/5 bg-[#14161b] shadow-md flex flex-col min-h-0 overflow-hidden relative">
              <div className="flex gap-8 text-[11px] font-semibold text-white/50 uppercase px-6 py-3 border-b border-white/5 bg-[#111318] sticky top-0 z-10 w-full shrink-0">
                <div className="w-[30%]">Name</div>
                <div className="flex-1 flex justify-end">Value</div>
                <div className="flex-1 flex justify-end">Change</div>
                <div className="flex-1 flex justify-end">Chg%</div>
                <div className="flex-1 flex justify-end">Open</div>
                <div className="flex-1 flex justify-end">High</div>
                <div className="flex-1 flex justify-end">Low</div>
                <div className="flex-1 flex justify-end">Prev</div>
              </div>
              
              <div className="overflow-y-auto flex-1 h-full w-full text-zinc-300 custom-scrollbar">
                <div className="bg-white/[0.02] px-6 py-1.5 text-[10px] font-bold tracking-wider text-white mt-1 border-t border-b border-white/5">INDICES</div>
                {[
                  { id: 'NIFTY 50', name: 'NIFTY 50', val: '24,834.85', chg: '-11.10', pct: '-0.17%', opn: '24,843.6', hi: '24,848.0', lo: '24,815.0', pr: '24,843.6', d: 'down' as const },
                  { id: 'SENSEX', name: 'SENSEX', val: '81,392.20', chg: '-42.40', pct: '-0.18%', opn: '81,434.6', hi: '81,454.9', lo: '81,306.4', pr: '81,434.6', d: 'down' as const },
                  { id: 'BANK NIFTY', name: 'BANK NIFTY', val: '51,226.40', chg: '-95.30', pct: '-0.21%', opn: '51,321.7', hi: '51,352.4', lo: '51,130.9', pr: '51,321.7', d: 'down' as const },
                  { id: 'NIFTY IT', name: 'NIFTY IT', val: '42,807.00', chg: '174.53', pct: '0.41%', opn: '42,977.2', hi: '43,201.4', lo: '42,681.3', pr: '42,633.2', d: 'up' as const },
                  { id: 'NIFTY AUTO', name: 'NIFTY AUTO', val: '24,273.00', chg: '-89.97', pct: '-0.37%', opn: '24,232.0', hi: '24,377.3', lo: '24,224.1', pr: '24,363.0', d: 'down' as const },
                ].map((r, i) => (
                  <div key={i} className="flex gap-8 text-[12px] px-6 py-2.5 border-b border-white/[0.03] hover:bg-white/[0.02] cursor-pointer tabular-nums">
                    <div className="w-[30%] flex items-center gap-2">
                       <span className="w-[18px] h-[18px] rounded-full bg-white/10 flex items-center justify-center text-[10px] font-black text-white/70">in</span>
                       {r.name}
                    </div>
                    <div className="flex-1 flex justify-end font-medium text-white">{getLive(r.id, 'price', r.val)}</div>
                    <div className={`flex-1 flex justify-end ${cv(r.id, r.d)}`}>{getLive(r.id, 'change', r.chg)}</div>
                    <div className={`flex-1 flex justify-end ${cv(r.id, r.d)}`}>{getLive(r.id, 'changePercent', r.pct)}</div>
                    <div className="flex-1 flex justify-end text-zinc-500">{getLive(r.id, 'open', r.opn)}</div>
                    <div className="flex-1 flex justify-end text-zinc-500">{getLive(r.id, 'high', r.hi)}</div>
                    <div className="flex-1 flex justify-end text-zinc-500">{getLive(r.id, 'low', r.lo)}</div>
                    <div className="flex-1 flex justify-end text-zinc-500">{getLive(r.id, 'prev', r.pr)}</div>
                  </div>
                ))}

                <div className="bg-white/[0.02] px-6 py-1.5 text-[10px] font-bold tracking-wider text-white mt-4 border-t border-b border-white/5">FUTURES</div>
                {[
                  { id: 'USDINR', name: 'USDINR', val: '83.3075', chg: '-0.12', pct: '-0.13%', opn: '83.307', hi: '83.307', lo: '83.307', pr: '84.033', d: 'down' as const },
                  { id: 'GOLD', name: 'GOLD MCX', val: '71,377.35', chg: '111.63', pct: '0.35%', opn: '71,365.8', hi: '71,386.6', lo: '71,351.3', pr: '71,365.7', d: 'up' as const },
                  { id: 'CRUDEOIL', name: 'CRUDEOIL MCX', val: '6,554.23', chg: '-181.27', pct: '-2.69%', opn: '6,735.5', hi: '6,749.5', lo: '6,503.4', pr: '6,735.5', d: 'down' as const },
                ].map((r, i) => (
                  <div key={i} className="flex gap-8 text-[12px] px-6 py-2.5 border-b border-white/[0.03] hover:bg-white/[0.02] cursor-pointer tabular-nums">
                    <div className="w-[30%] flex items-center gap-2">
                       <span className="w-[18px] h-[18px] rounded-full bg-white/10 flex items-center justify-center text-[10px] font-black text-[#2962ff]">f</span>
                       {r.name}
                    </div>
                    <div className="flex-1 flex justify-end font-medium text-white">{getLive(r.id, 'price', r.val)}</div>
                    <div className={`flex-1 flex justify-end ${cv(r.id, r.d)}`}>{getLive(r.id, 'change', r.chg)}</div>
                    <div className={`flex-1 flex justify-end ${cv(r.id, r.d)}`}>{getLive(r.id, 'changePercent', r.pct)}</div>
                    <div className="flex-1 flex justify-end text-zinc-500">{getLive(r.id, 'open', r.opn)}</div>
                    <div className="flex-1 flex justify-end text-zinc-500">{getLive(r.id, 'high', r.hi)}</div>
                    <div className="flex-1 flex justify-end text-zinc-500">{getLive(r.id, 'low', r.lo)}</div>
                    <div className="flex-1 flex justify-end text-zinc-500">{getLive(r.id, 'prev', r.pr)}</div>
                  </div>
                ))}
                <div className="h-6"></div>
              </div>
            </div>

          </div>
        </div>
      </main>

    </div>
  );
}
