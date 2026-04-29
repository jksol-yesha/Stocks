'use client';

import { useEffect, useState } from 'react';
import { NewsCard } from './NewsCard';

const fetchDashboardData = async () => {
  const res = await fetch(`/api/dashboard?t=${Date.now()}`, { headers: { 'Cache-Control': 'no-cache' } });
  if (!res.ok) throw new Error('Failed to load dynamic news components');
  return res.json();
};

export function LiveNewsWidget({ initialNews }: { initialNews: any[] }) {
  const [news, setNews] = useState(initialNews || []);
  const [lastFetchedAt, setLastFetchedAt] = useState<number>(Date.now());
  const [timeText, setTimeText] = useState('just now');

  useEffect(() => {
    let active = true;
    const fetchDataEngine = async () => {
      try {
        const newData = await fetchDashboardData();
        if (active) {
          setNews(newData.news || []);
          setLastFetchedAt(Date.now());
        }
      } catch (err) {
        console.error("News Poller Error", err);
      }
    };
    const pollingEngine = setInterval(fetchDataEngine, 60000);
    return () => {
      active = false;
      clearInterval(pollingEngine);
    };
  }, []);

  useEffect(() => {
    if (!lastFetchedAt) return;
    const dateStr = new Date(lastFetchedAt).toLocaleTimeString([], { 
        hour: '2-digit', 
        minute: '2-digit'
    });
    setTimeText(`at ${dateStr}`);
  }, [lastFetchedAt]);

  return (
    <div className="flex-1 rounded-lg border border-white/5 bg-[#14161b] p-5 flex flex-col overflow-y-auto shadow-md min-h-0 relative">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold text-white">Top Stories</h2>
        {lastFetchedAt && <span className="text-[10px] text-zinc-500 font-medium">Sync: {timeText}</span>}
      </div>
      <div className="flex flex-col gap-6">
        {news.length > 0 ? news.map((item: any, i: number) => (
          <NewsCard key={i} data={item} />
        )) : <span className="text-sm text-zinc-500 mt-4 h-full flex justify-center items-center">No news available currently.</span>}
      </div>
    </div>
  );
}
