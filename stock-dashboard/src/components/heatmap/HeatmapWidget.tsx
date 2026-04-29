'use client';

import { Treemap, HeatmapHierarchyData } from './Treemap';
import { useEffect, useState } from 'react';

const fetchHeatmapData = async (indexCode: string): Promise<HeatmapHierarchyData> => {
  const res = await fetch(`/api/indices/${indexCode}/heatmap?t=${Date.now()}`, { headers: { 'Cache-Control': 'no-cache' } });
  if (!res.ok) throw new Error('Failed to load dynamic heatmap components');
  return res.json();
};

export function HeatmapWidget({ indexCode = 'NIFTY50' }: { indexCode?: string }) {
  const [data, setData] = useState<HeatmapHierarchyData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    const engine = async () => {
      try {
        // Fire scraper to securely update backend DB
        await fetch(`/api/cron/sync-prices?t=${Date.now()}`, { method: 'GET', headers: { 'Cache-Control': 'no-cache' } }).catch(() => {});
        // Fetch new DB payload directly
        const newData = await fetchHeatmapData(indexCode);
        if (active) {
          setData(newData);
          setError(false);
          setIsLoading(false);
        }
      } catch (err) {
        if (active) setError(true);
      }
    };

    engine();
    const ticker = setInterval(engine, 60000);
    return () => {
      active = false;
      clearInterval(ticker);
    };
  }, [indexCode]);

  if (isLoading) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-[#0e1015] border border-white/5 rounded-lg">
        <div className="w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin mb-3"></div>
        <span className="text-xs text-zinc-500 font-medium">Synchronizing live components...</span>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-[#0e1015] border border-red-900/30 rounded-lg">
        <span className="text-xs text-red-500 font-medium">Data Sync Error</span>
      </div>
    );
  }

  return <Treemap initialData={data} />;
}
