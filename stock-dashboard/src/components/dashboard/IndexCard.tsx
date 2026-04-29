import React from 'react';

interface IndexData {
  name: string;
  symbol: string;
  price: number;
  change: number;
  changePercent: number;
}

export function IndexCard({ data, active, onClick }: { data: IndexData, active?: boolean, onClick?: () => void }) {
  const isPositive = data.change >= 0;
  const tc = isPositive ? 'text-[#089981]' : 'text-[#f23645]';
  const bg = isPositive ? 'bg-[#089981]' : 'bg-[#f23645]';
  const activeStyles = active ? 'bg-white/5 border-l-2 border-[#00e676]' : 'hover:bg-white/[0.02] border-l-2 border-transparent';

  const formatNum = (num: number, dec = 2) => num.toLocaleString('en-IN', { minimumFractionDigits: dec, maximumFractionDigits: dec });

  return (
    <div onClick={onClick} className={`flex justify-between items-center py-2.5 px-2 rounded cursor-pointer transition ${activeStyles}`}>
      <div className="flex items-center gap-3">
        <div className={`h-6 w-6 rounded-full flex items-center justify-center text-[10px] font-bold text-white shadow-sm ${bg}`}>
          {data.name.substring(0, 2).toUpperCase()}
        </div>
        <div className="flex flex-col">
          <span className="text-[12px] font-bold text-zinc-200">{data.name}</span>
          <span className="text-[10px] text-zinc-500 leading-none mt-0.5">{data.symbol}</span>
        </div>
      </div>
      <div className="flex flex-col items-end">
        <span className="text-[12px] font-semibold text-zinc-200">{formatNum(data.price)}</span>
        <div className="flex items-center gap-1.5 leading-none mt-1">
          <span className={`text-[10px] ${tc}`}>{isPositive ? '+' : ''}{formatNum(data.change)}</span>
          <span className={`text-[10px] ${tc}`}>{isPositive ? '+' : ''}{formatNum(data.changePercent)}%</span>
        </div>
      </div>
    </div>
  );
}
