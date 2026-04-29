import { BarChart3, ChevronDown } from 'lucide-react';
import { HeatmapWidget } from '@/components/heatmap/HeatmapWidget';
import { LiveMoversWidget } from '@/components/dashboard/LiveMoversWidget';
import { LiveNewsWidget } from '@/components/dashboard/LiveNewsWidget';
import { MarketGraphWidget } from '@/components/dashboard/MarketGraphWidget';
import { NewsCard } from '@/components/dashboard/NewsCard';
import { GlobalSearchBar } from '@/components/dashboard/GlobalSearchBar';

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
  const [data] = await Promise.all([
    getDashboardData()
  ]);
  const { stocks, indices, news } = data;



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
          <GlobalSearchBar />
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
          <div className="grid grid-rows-[55%_minmax(0,1fr)] gap-4 min-h-0 h-full">
            
            {/* 1. Dynamic Interactive D3 Market Graph Widget */}
            <MarketGraphWidget initialIndices={indices} />

            {/* 2. Top Stories News Feed - Dynamic autonomous live stream */}
            <LiveNewsWidget initialNews={news} />
          </div>

          {/* ================================= */}
          {/* ======= RIGHT COLUMN ============ */}
          {/* ================================= */}
          <div className="grid grid-rows-[55%_minmax(0,1fr)] gap-4 min-h-0 h-full">
            
            {/* 1. Dynamic D3 Treemap Visualization via React Query */}
            <div className="flex flex-col p-0 overflow-hidden min-h-0">
               <HeatmapWidget indexCode="NIFTY50" />
            </div>

            {/* 2. Live React Query Bottom Data Table */}
            <LiveMoversWidget initialStocks={stocks} initialIndices={indices} />

          </div>
        </div>
      </main>
    </div>
  );
}
