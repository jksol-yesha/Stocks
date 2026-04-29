import React from 'react';

interface NewsData {
  title: string;
  url: string;
  publisher: string;
  publishedAt: string;
}

export function NewsCard({ data }: { data: NewsData }) {
  const timeDisplay = () => {
    const pubDate = new Date(data.publishedAt);
    const now = new Date();
    const diff = now.getTime() - pubDate.getTime();
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(minutes / 60);
    
    if (minutes < 1) return '<1 minute ago';
    if (minutes < 60) return `${minutes} minutes ago`;
    if (hours < 24) return `${hours} hours ago`;
    const days = Math.floor(hours / 24);
    if (days === 1) return 'yesterday';
    return `${days} days ago`;
  };

  return (
    <a href={data.url} target="_blank" rel="noreferrer" className="flex flex-col gap-1.5 cursor-pointer group hover:bg-white/[0.02] p-2 -mx-2 rounded transition">
      <span className="text-[10px] text-zinc-500 font-medium tracking-wide">
        {data.publisher} • {timeDisplay()}
      </span>
      <p className="text-[13px] font-medium text-zinc-300 leading-snug group-hover:text-yellow-400 transition">
        {data.title}
      </p>
    </a>
  );
}
