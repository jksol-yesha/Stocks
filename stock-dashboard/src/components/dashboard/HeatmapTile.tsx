import React from 'react';
import { cn } from '@/lib/utils'; // Assuming shadcn/utils are here or tailwind-merge

interface StockData {
  name: string;
  symbol: string;
  price: number;
  change: number;
  changePercent: number;
  sector: string;
  marketCap: number;
}

interface HeatmapTileProps extends React.HTMLAttributes<HTMLDivElement> {
  stock: StockData;
  size?: 'xl' | 'lg' | 'md' | 'sm' | 'xs';
}

export function HeatmapTile({ stock, size = 'md', className, ...props }: HeatmapTileProps) {
  const isPositive = stock.change >= 0;
  
  // Tailwind variants for background
  const bgClass = isPositive ? 'bg-[#089981]' : 'bg-[#f23645]';

  // Different typography scales based on the tile size
  const typography = {
    xl: { title: 'text-3xl md:text-4xl', val: 'text-lg' },
    lg: { title: 'text-2xl md:text-3xl', val: 'text-md' },
    md: { title: 'text-xl', val: 'text-sm' },
    sm: { title: 'text-sm md:text-lg', val: 'text-xs' },
    xs: { title: 'text-xs md:text-sm', val: 'text-[9px]' },
  };

  const formatPct = (num: number) => {
    return num > 0 ? `+${num.toFixed(2)}%` : `${num.toFixed(2)}%`;
  };

  return (
    <div 
      className={cn(
        `flex flex-col items-center justify-center relative p-2 shadow-inner hover:brightness-110 cursor-pointer overflow-hidden group uppercase ${bgClass}`,
        className
      )}
      {...props}
    >
      <div className="flex flex-col items-center transform group-hover:scale-105 transition duration-300">
        <span className={cn(`font-black text-white px-1 leading-none drop-shadow-sm`, typography[size].title)}>
          {stock.name}
        </span>
        <span className={cn(`font-semibold text-white/90 mt-1`, typography[size].val)}>
          {formatPct(stock.changePercent)}
        </span>
      </div>
    </div>
  );
}
