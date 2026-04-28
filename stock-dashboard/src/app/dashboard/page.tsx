import { BarChart3, ChevronDown } from 'lucide-react';
import { Treemap } from '@/components/heatmap/Treemap';
import { IndexCard } from '@/components/dashboard/IndexCard';
import { NewsCard } from '@/components/dashboard/NewsCard';

export const revalidate = 30; // ISR
export const dynamic = 'force-dynamic';

async function getDashboardData() {
  // Use absolute URL for server-side fetching
  const protocol = process.env.NODE_ENV === 'production' ? 'https' : 'http';
  // Attempt to use Vercel URL if present, otherwise default to localhost
  const host = process.env.VERCEL_URL || process.env.NEXT_PUBLIC_APP_URL?.replace(/https?:\/\//, '') || 'localhost:3000';
  
  const res = await fetch(`${protocol}://${host}/api/dashboard`, { 
    next: { revalidate: 30 } 
  });
  
  if (!res.ok) {
    throw new Error('Failed to fetch dashboard data');
  }
  return res.json();
}

async function getHeatmapData() {
  const protocol = process.env.NODE_ENV === 'production' ? 'https' : 'http';
  const host = process.env.VERCEL_URL || process.env.NEXT_PUBLIC_APP_URL?.replace(/https?:\/\//, '') || 'localhost:3000';
  
  const res = await fetch(`${protocol}://${host}/api/heatmap`, { 
    next: { revalidate: 60 } 
  });
  
  if (!res.ok) {
    throw new Error('Failed to fetch heatmap data');
  }
  return res.json();
}

export default async function DashboardPage() {
  const [data, heatmapData] = await Promise.all([
    getDashboardData(),
    getHeatmapData()
  ]);
  const { stocks, indices, news } = data;

  const getLive = (sym: string, field: 'price'|'change'|'changePercent'|'open'|'high'|'low'|'prev', fallback: string) => {
    const list = [...stocks, ...indices];
    const s = list.find(s => s.symbol === sym || s.name === sym);
    return s && s[field] !== undefined ? s[field] : fallback;
  };

  const cv = (sym: string) => {
    const list = [...stocks, ...indices];
    const s = list.find(s => s.symbol === sym || s.name === sym);
    if (!s) return 'text-zinc-500';
    return s.change >= 0 ? 'text-[#089981]' : 'text-[#f23645]';
  };

  const formatNum = (num: any, dec=2) => {
    if (typeof num !== 'number') return num;
    return num.toLocaleString('en-IN', { minimumFractionDigits: dec, maximumFractionDigits: dec });
  };

  const formatPct = (num: any) => {
    if (typeof num !== 'number') return num;
    return num > 0 ? `+${num.toFixed(2)}%` : `${num.toFixed(2)}%`;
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
            <div className="flex-[1.5] rounded-lg border border-white/5 bg-[#14161b] p-4 flex flex-col gap-4 overflow-hidden relative shadow-md">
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

              {/* Index Tracker List - Dynamic via API mapping */}
              <div className="flex flex-col gap-0 border-t border-white/5 pt-2 mt-2">
                {indices.map((idx: any) => (
                  <IndexCard key={idx.symbol} data={idx} />
                ))}
              </div>
            </div>

            {/* 2. Top Stories News Feed - Dynamic via API mapping */}
            <div className="flex-1 rounded-lg border border-white/5 bg-[#14161b] p-5 flex flex-col overflow-y-auto shadow-md min-h-0">
              <h2 className="text-lg font-bold text-white mb-4">Top Stories</h2>
              <div className="flex flex-col gap-6">
                {news.length > 0 ? news.map((item: any, i: number) => (
                  <NewsCard key={i} data={item} />
                )) : <span className="text-sm text-zinc-500 mt-4 h-full flex justify-center items-center">No news available currently.</span>}
              </div>
            </div>
          </div>

          {/* ================================= */}
          {/* ======= RIGHT COLUMN ============ */}
          {/* ================================= */}
          <div className="flex flex-col gap-4 min-h-0 h-full">
            
            {/* 1. Dynamic D3 Treemap Visualization */}
            <div className="flex-[1.5] flex flex-col p-0 overflow-hidden min-h-0">
               <Treemap initialData={heatmapData} />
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
                <div className="flex-1 flex justify-end">Close</div>
              </div>
              
              <div className="overflow-y-auto flex-1 h-full w-full text-zinc-300 custom-scrollbar">
                
                {/* STOCKS rendering map (replaces mockup futures) */}
                <div className="bg-white/[0.02] px-6 py-1.5 text-[10px] font-bold tracking-wider text-white mt-1 border-t border-b border-white/5">TOP EQUITIES</div>
                {stocks.map((r: any, i: number) => (
                  <div key={i} className="flex gap-8 text-[12px] px-6 py-2.5 border-b border-white/[0.03] hover:bg-white/[0.02] cursor-pointer tabular-nums">
                    <div className="w-[30%] flex items-center gap-2">
                       <span className="w-[18px] h-[18px] rounded-full bg-white/10 flex items-center justify-center text-[10px] font-black text-[#2962ff]">
                          {r.name.substring(0,1)}
                       </span>
                       {r.name}
                    </div>
                    <div className="flex-1 flex justify-end font-medium text-white">{formatNum(getLive(r.symbol, 'price', '-'))}</div>
                    <div className={`flex-1 flex justify-end ${cv(r.symbol)}`}>{formatNum(getLive(r.symbol, 'change', '-'))}</div>
                    <div className={`flex-1 flex justify-end ${cv(r.symbol)}`}>{formatPct(getLive(r.symbol, 'changePercent', '-'))}</div>
                    <div className="flex-1 flex justify-end text-zinc-500">{formatNum(getLive(r.symbol, 'open', '-'))}</div>
                    <div className="flex-1 flex justify-end text-zinc-500">{formatNum(getLive(r.symbol, 'high', '-'))}</div>
                    <div className="flex-1 flex justify-end text-zinc-500">{formatNum(getLive(r.symbol, 'low', '-'))}</div>
                    <div className="flex-1 flex justify-end text-zinc-500">{formatNum(getLive(r.symbol, 'prev', '-'))}</div>
                  </div>
                ))}

                <div className="bg-white/[0.02] px-6 py-1.5 text-[10px] font-bold tracking-wider text-white mt-4 border-t border-b border-white/5">INDICES</div>
                {indices.map((r: any, i: number) => (
                  <div key={i} className="flex gap-8 text-[12px] px-6 py-2.5 border-b border-white/[0.03] hover:bg-white/[0.02] cursor-pointer tabular-nums">
                    <div className="w-[30%] flex items-center gap-2">
                       <span className="w-[18px] h-[18px] rounded-full bg-white/10 flex items-center justify-center text-[10px] font-black text-white/70">in</span>
                       {r.name}
                    </div>
                    <div className="flex-1 flex justify-end font-medium text-white">{formatNum(getLive(r.symbol, 'price', '-'))}</div>
                    <div className={`flex-1 flex justify-end ${cv(r.symbol)}`}>{formatNum(getLive(r.symbol, 'change', '-'))}</div>
                    <div className={`flex-1 flex justify-end ${cv(r.symbol)}`}>{formatPct(getLive(r.symbol, 'changePercent', '-'))}</div>
                    <div className="flex-1 flex justify-end text-zinc-500">{formatNum(getLive(r.symbol, 'open', '-'))}</div>
                    <div className="flex-1 flex justify-end text-zinc-500">{formatNum(getLive(r.symbol, 'high', '-'))}</div>
                    <div className="flex-1 flex justify-end text-zinc-500">{formatNum(getLive(r.symbol, 'low', '-'))}</div>
                    <div className="flex-1 flex justify-end text-zinc-500">{formatNum(getLive(r.symbol, 'prev', '-'))}</div>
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
