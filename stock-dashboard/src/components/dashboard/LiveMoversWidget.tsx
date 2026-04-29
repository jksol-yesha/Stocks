'use client';

import { Loader2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import Link from 'next/link';

const fetchDashboardData = async () => {
  const res = await fetch(`/api/dashboard?t=${Date.now()}`, { headers: { 'Cache-Control': 'no-cache' } });
  if (!res.ok) throw new Error('Failed to load dynamic table components');
  return res.json();
};

export function LiveMoversWidget({ initialStocks, initialIndices }: { initialStocks: any[], initialIndices: any[] }) {
  const [data, setData] = useState({ stocks: initialStocks, indices: initialIndices, news: [] });
  const [isFetching, setIsFetching] = useState(false);
  const [lastFetchedAt, setLastFetchedAt] = useState<number>(Date.now());
  const [timeText, setTimeText] = useState('<1 min ago');

  useEffect(() => {
    const fetchDataEngine = async () => {
      setIsFetching(true);
      try {
        const newData = await fetchDashboardData();
        setData(newData);
        setLastFetchedAt(Date.now());
      } catch (err) {
        console.error("Poller Error", err);
      } finally {
        setIsFetching(false);
      }
    };
    const pollingEngine = setInterval(fetchDataEngine, 60000);
    return () => clearInterval(pollingEngine);
  }, []);

  useEffect(() => {
    if (!lastFetchedAt) return;
    const dateStr = new Date(lastFetchedAt).toLocaleTimeString([], { 
        hour: '2-digit', 
        minute: '2-digit'
    });
    setTimeText(`at ${dateStr}`);
  }, [lastFetchedAt]);

  const stocks = data?.stocks || [];
  const indices = data?.indices || [];

  const getLive = (sym: string, key: string, fallback: any) => {
    const list = [...stocks, ...indices];
    const s = list.find(s => s.symbol === sym || s.name === sym);
    return s ? s[key] : fallback;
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
    <div className="flex-1 rounded-lg border border-white/5 bg-[#14161b] shadow-md flex flex-col min-h-0 overflow-hidden relative">
      <div className="flex gap-8 text-[11px] font-semibold text-white/50 uppercase px-6 py-3 border-b border-white/5 bg-[#111318] sticky top-0 z-10 w-full shrink-0 items-center">
        <div className="w-[30%] flex items-center gap-2">
          Name
          {lastFetchedAt ? (
            <span className="text-[10px] text-zinc-500 lowercase font-normal tracking-normal ml-1">
              (updated {timeText})
            </span>
          ) : null}
        </div>
        <div className="flex-1 flex justify-end">Value</div>
        <div className="flex-1 flex justify-end">Change</div>
        <div className="flex-1 flex justify-end">Chg%</div>
        <div className="flex-1 flex justify-end">Open</div>
        <div className="flex-1 flex justify-end">High</div>
        <div className="flex-1 flex justify-end">Low</div>
        <div className="flex-1 flex justify-end">Close</div>
      </div>
      
      <div className="overflow-y-auto flex-1 h-full w-full text-zinc-300 custom-scrollbar relative">
        <div className="bg-white/[0.02] px-6 py-1.5 text-[10px] font-bold tracking-wider text-white mt-1 border-t border-b border-white/5">TOP EQUITIES (ALL MARKET MOVERS)</div>
        {stocks.map((r: any, i: number) => (
          <Link href={`/stock/${r.symbol}`} key={i} className="flex gap-8 text-[12px] px-6 py-2.5 border-b border-white/[0.03] hover:bg-white/[0.02] cursor-pointer tabular-nums block">
            <div className="w-[30%] flex items-center gap-2">
                <span className="w-[18px] h-[18px] rounded-full bg-white/10 flex items-center justify-center text-[10px] font-black text-[#2962ff]">
                  {r.name.substring(0,1)}
                </span>
                <span className="truncate">{r.name}</span>
            </div>
            <div className="flex-1 flex justify-end font-medium text-white">{formatNum(getLive(r.symbol, 'price', '-'))}</div>
            <div className={`flex-1 flex justify-end ${cv(r.symbol)}`}>{formatNum(getLive(r.symbol, 'change', '-'))}</div>
            <div className={`flex-1 flex justify-end ${cv(r.symbol)}`}>{formatPct(getLive(r.symbol, 'changePercent', '-'))}</div>
            <div className="flex-1 flex justify-end text-zinc-500">{formatNum(getLive(r.symbol, 'open', '-'))}</div>
            <div className="flex-1 flex justify-end text-zinc-500">{formatNum(getLive(r.symbol, 'high', '-'))}</div>
            <div className="flex-1 flex justify-end text-zinc-500">{formatNum(getLive(r.symbol, 'low', '-'))}</div>
            <div className="flex-1 flex justify-end text-zinc-500">{formatNum(getLive(r.symbol, 'prev', '-'))}</div>
          </Link>
        ))}

        <div className="bg-white/[0.02] px-6 py-1.5 text-[10px] font-bold tracking-wider text-white mt-4 border-t border-b border-white/5">INDICES</div>
        {indices.map((r: any, i: number) => (
          <Link href={`/stock/${r.symbol}`} key={i} className="flex gap-8 text-[12px] px-6 py-2.5 border-b border-white/[0.03] hover:bg-white/[0.02] cursor-pointer tabular-nums block">
            <div className="w-[30%] flex items-center gap-2">
                <span className="w-[18px] h-[18px] rounded-full bg-white/10 flex items-center justify-center text-[10px] font-black text-white/70">in</span>
                <span className="truncate">{r.name}</span>
            </div>
            <div className="flex-1 flex justify-end font-medium text-white">{formatNum(getLive(r.symbol, 'price', '-'))}</div>
            <div className={`flex-1 flex justify-end ${cv(r.symbol)}`}>{formatNum(getLive(r.symbol, 'change', '-'))}</div>
            <div className={`flex-1 flex justify-end ${cv(r.symbol)}`}>{formatPct(getLive(r.symbol, 'changePercent', '-'))}</div>
            <div className="flex-1 flex justify-end text-zinc-500">{formatNum(getLive(r.symbol, 'open', '-'))}</div>
            <div className="flex-1 flex justify-end text-zinc-500">{formatNum(getLive(r.symbol, 'high', '-'))}</div>
            <div className="flex-1 flex justify-end text-zinc-500">{formatNum(getLive(r.symbol, 'low', '-'))}</div>
            <div className="flex-1 flex justify-end text-zinc-500">{formatNum(getLive(r.symbol, 'prev', '-'))}</div>
          </Link>
        ))}

        <div className="h-6"></div>
      </div>
    </div>
  );
}
