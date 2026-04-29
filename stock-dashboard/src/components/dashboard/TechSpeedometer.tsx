export function TechSpeedometer({ rating, ma50, ma200, price, symbol }: { rating?: string, ma50?: number, ma200?: number, price?: number, symbol?: string }) {
  let angle = 0;
  let label = "Neutral";
  let color = "#71717a";

  const r = (rating || '').toLowerCase();

  // Angle mapped from -90 (left) to 90 (right) around center (100, 90)
  if (r.includes('strong_buy') || r === 'strong buy') { angle = 72; label = "Strong buy"; color = "#22c55e"; }
  else if (r.includes('buy')) { angle = 36; label = "Buy"; color = "#4ade80"; }
  else if (r.includes('strong_sell') || r === 'strong sell') { angle = -72; label = "Strong sell"; color = "#ef4444"; }
  else if (r.includes('sell')) { angle = -36; label = "Sell"; color = "#f87171"; }

  // Generate deterministic "dummy" indicator aggregate numbers based on angle
  const total = 26;
  let sellCount = 13, neutralCount = 10, buyCount = 3;
  if (angle > 0) { sellCount = 2; neutralCount = 8; buyCount = 16; }
  else if (angle < 0) { sellCount = 16; neutralCount = 9; buyCount = 1; }

  return (
    <div className="flex flex-col w-full h-full bg-[#1e222d] rounded shadow-md overflow-hidden p-5">

      {/* TradingView Identical Header Wrapper */}
      <h3 className="text-sm font-medium text-white text-center mb-5 shrink-0">
        Technical Analysis for <span className="text-[#2962ff]">{symbol ? symbol.split('.')[0] : 'AAPL'}</span>
      </h3>

      {/* TradingView Identical Toggle Buttons */}
      <div className="flex items-center gap-1.5 mb-8">
        <button className="bg-[#2a2e39] text-white text-[12px] font-semibold px-3 py-1.5 rounded transition">1 minute</button>
        <button className="bg-transparent hover:bg-white/5 text-zinc-400 text-[12px] font-semibold px-3 py-1.5 rounded transition">5 minutes</button>
        <button className="bg-transparent hover:bg-white/5 text-zinc-400 text-[12px] font-semibold px-3 py-1.5 rounded transition">15 minutes</button>
        <button className="bg-transparent hover:bg-white/5 text-zinc-400 text-[12px] font-semibold px-2 py-1.5 rounded transition flex items-center gap-1">More <span className="text-[8px]">▼</span></button>
      </div>

      {/* Identical Geometric Speedometer Interface */}
      <div className="flex-1 flex flex-col items-center justify-center relative w-full mb-4">
        <svg viewBox="0 0 200 130" className="w-[280px] max-w-full drop-shadow-xl overflow-visible">

          {/* Radial Text Labels Positioned Identically */}
          <text x="25" y="75" textAnchor="end" className={`text-[9px] font-bold ${angle <= -54 ? 'fill-[#ef4444]' : 'fill-[#50535e]'}`}>Strong sell</text>
          <text x="60" y="45" textAnchor="end" className={`text-[9px] font-bold ${angle > -54 && angle <= -18 ? 'fill-[#f87171]' : 'fill-[#50535e]'}`}>Sell</text>
          <text x="100" y="25" textAnchor="middle" className={`text-[9px] font-bold ${angle > -18 && angle <= 18 ? 'fill-[#71717a]' : 'fill-[#50535e]'}`}>Neutral</text>
          <text x="140" y="45" textAnchor="start" className={`text-[9px] font-bold ${angle > 18 && angle <= 54 ? 'fill-[#4ade80]' : 'fill-[#50535e]'}`}>Buy</text>
          <text x="175" y="75" textAnchor="start" className={`text-[9px] font-bold ${angle > 54 ? 'fill-[#22c55e]' : 'fill-[#50535e]'}`}>Strong buy</text>

          {/* Thin Grey Arc Track */}
          <path d="M 30 100 A 70 70 0 0 1 170 100" fill="none" stroke="#2a2e39" strokeWidth="4" strokeLinecap="round" />

          {/* Highlighting specific colored active segment overlying the track cleanly */}
          {angle <= -54 && <path d="M 30 100 A 70 70 0 0 1 43.4 59.5" fill="none" stroke="#ef4444" strokeWidth="4" strokeLinecap="round" />}
          {angle > -54 && angle <= -18 && <path d="M 43.4 59.5 A 70 70 0 0 1 78.4 33.4" fill="none" stroke="#f87171" strokeWidth="4" strokeLinecap="round" />}
          {angle > -18 && angle <= 18 && <path d="M 78.4 33.4 A 70 70 0 0 1 121.6 33.4" fill="none" stroke="#71717a" strokeWidth="4" strokeLinecap="round" />}
          {angle > 18 && angle <= 54 && <path d="M 121.6 33.4 A 70 70 0 0 1 156.6 59.5" fill="none" stroke="#4ade80" strokeWidth="4" strokeLinecap="round" />}
          {angle > 54 && <path d="M 156.6 59.5 A 70 70 0 0 1 170 100" fill="none" stroke="#22c55e" strokeWidth="4" strokeLinecap="round" />}

          {/* Thin White Needle matching exact mockup styling */}
          <g transform={`rotate(${angle}, 100, 100)`} className="transition-transform duration-[1200ms] ease-out drop-shadow-md">
            <line x1="100" y1="100" x2="100" y2="40" stroke="#d1d4dc" strokeWidth="1.5" strokeLinecap="round" />
            <circle cx="100" cy="100" r="3" fill="#d1d4dc" />
            <circle cx="100" cy="100" r="1.5" fill="#1e222d" />
          </g>

          <text x="100" y="125" textAnchor="middle" fill={color} className="text-[13px] font-bold">
            {label}
          </text>
        </svg>
      </div>

      {/* Footer Numbers matching screenshot precisely */}
      <div className="flex justify-center gap-6 mt-2 mb-2 pb-2">
        <div className="flex flex-col items-center">
          <span className="text-[11px] text-zinc-300 font-medium tracking-wide">Sell</span>
          <span className="text-sm font-semibold text-[#f87171] leading-none mt-1">{sellCount}</span>
        </div>
        <div className="flex flex-col items-center">
          <span className="text-[11px] text-zinc-300 font-medium tracking-wide">Neutral</span>
          <span className="text-sm font-semibold text-[#71717a] leading-none mt-1">{neutralCount}</span>
        </div>
        <div className="flex flex-col items-center">
          <span className="text-[11px] text-zinc-300 font-medium tracking-wide">Buy</span>
          <span className="text-sm font-semibold text-[#4ade80] leading-none mt-1">{buyCount}</span>
        </div>
      </div>

    </div>
  );
}
