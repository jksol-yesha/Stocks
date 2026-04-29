import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { rgb } from 'd3-color';
import { HeatmapLeafData } from './types';
import { STOCK_DOMAINS, STOCK_LOGO_OVERRIDES } from '@/lib/stockLogos';

export interface TreemapNodeProps {
  x: number;
  y: number;
  width: number;
  height: number;
  data: HeatmapLeafData;
  colorScale: (val: number) => string;
  onMouseEnter: (e: React.MouseEvent, data: HeatmapLeafData) => void;
  onMouseLeave: () => void;
}

export const TreemapNode: React.FC<TreemapNodeProps> = ({ x, y, width, height, data, colorScale, onMouseEnter, onMouseLeave }) => {
  const ticker = data.symbol?.split('.')[0] || data.name || '';
  
  const domain = STOCK_DOMAINS[ticker];
  const overrideLogo = STOCK_LOGO_OVERRIDES[ticker];
  const hunterLogo = domain ? `https://logos.hunter.io/${domain}` : null;
  const originalLogos = data.logoUrls?.length ? data.logoUrls : data.logoUrl ? [data.logoUrl] : [];
  
  const logoCandidates = [
    ...(overrideLogo ? [overrideLogo] : []),
    ...(hunterLogo ? [hunterLogo] : []),
    ...originalLogos
  ];
  
  const [logoIndex, setLogoIndex] = useState(0);
  const area = width * height;
  const changePercent = data.changePercent || 0;
  const baseColor = rgb(colorScale(changePercent));
  const topTint = baseColor.brighter(0.35).formatHex();
  const bottomTint = baseColor.darker(0.25).formatHex();
  const aspectRatio = width / Math.max(height, 1);
  const minSide = Math.min(width, height);

  let density: 'hero' | 'large' | 'medium' | 'small' | 'micro' = 'micro';
  if (area > 22000 && width > 120 && height > 110) {
    density = 'hero';
  } else if (area > 9500 && width > 90 && height > 74) {
    density = 'large';
  } else if (area > 3800 && width > 52 && height > 40) {
    density = 'medium';
  } else if (area > 1200 && width > 32 && height > 24) {
    density = 'small';
  }

  const formatPct = (num: number) => `${num > 0 ? '+' : ''}${num.toFixed(2)}%`;
  const symbolFontSize = (() => {
    if (density === 'hero') return Math.max(22, Math.min(width * 0.14, height * 0.18, 42));
    if (density === 'large') return Math.max(15, Math.min(width * 0.13, height * 0.16, 26));
    if (density === 'medium') return Math.max(10, Math.min(width * 0.105, height * 0.13, 15));
    return Math.max(8, Math.min(width * 0.082, height * 0.1, 11));
  })();
  const changeFontSize = density === 'micro' ? 0 : Math.max(7, Math.min(symbolFontSize * 0.6, 20));
  const badgeSize = (() => {
    if (density === 'hero') return Math.max(52, Math.min(Math.min(width, height) * 0.34, 88));
    if (density === 'large') return Math.max(34, Math.min(Math.min(width, height) * 0.3, 58));
    if (density === 'medium') return Math.max(24, Math.min(Math.min(width, height) * 0.28, 36));
    return Math.max(16, Math.min(Math.min(width, height) * 0.28, 22));
  })();
  const maxTickerChars = width > 200 ? 12 : width > 150 ? 10 : width > 110 ? 8 : width > 85 ? 7 : width > 68 ? 6 : width > 56 ? 5 : 4;
  const displayTicker = ticker.length > maxTickerChars ? `${ticker.slice(0, maxTickerChars - 1)}…` : ticker;
  const formattedChange = formatPct(changePercent);
  const activeLogoUrl = logoCandidates[logoIndex];
  const hasVisibleLogo = Boolean(activeLogoUrl);
  const baseGap = density === 'hero' ? 10 : density === 'large' ? 7 : density === 'medium' ? 4 : 2;
  const baseVerticalPadding = density === 'micro' ? 8 : density === 'small' ? 4 : 16;
  const estimatedTickerWidth = displayTicker.length * symbolFontSize * 0.62;
  const estimatedChangeWidth = formattedChange.length * Math.max(7, changeFontSize) * 0.58;
  const textOnlyHeightNeed = symbolFontSize + baseVerticalPadding;
  const textPercentHeightNeed = symbolFontSize + changeFontSize + 4 + baseVerticalPadding;
  const fullBadgeSize = Math.max(16, Math.min(badgeSize, width - 12, height * 0.36));
  const logoOnlyBadgeSize = Math.max(16, Math.min(badgeSize, width - 8, height - 8));
  const canShowLogo = hasVisibleLogo && minSide >= 20 && area >= 480 && logoOnlyBadgeSize >= 16;
  const canShowTextOnly =
    width >= 40 &&
    height >= 20 &&
    area >= 700 &&
    estimatedTickerWidth <= width - 6 &&
    textOnlyHeightNeed <= height;
    
  const canShowTextAndPercent =
    width >= 56 &&
    height >= 34 &&
    area >= 1100 &&
    Math.max(estimatedTickerWidth, estimatedChangeWidth) <= width - 8 &&
    textPercentHeightNeed <= height;

  const canShowFull =
    canShowLogo &&
    canShowTextAndPercent &&
    width >= 64 && 
    Math.max(estimatedTickerWidth, estimatedChangeWidth, fullBadgeSize) <= width - 10 &&
    fullBadgeSize + symbolFontSize + changeFontSize + baseGap * 2 + baseVerticalPadding <= height;

  const canShowLogoAndText = 
    canShowLogo &&
    width >= 45 &&
    estimatedTickerWidth <= width - 6 &&
    fullBadgeSize + symbolFontSize + baseGap + baseVerticalPadding <= height;

  const displayMode: 'full' | 'logoText' | 'logo' | 'textPercent' | 'text' | 'none' = canShowFull
    ? 'full'
    : canShowLogoAndText
      ? 'logoText'
      : canShowLogo
        ? 'logo'
        : canShowTextAndPercent
          ? 'textPercent'
          : canShowTextOnly
            ? 'text'
            : 'none';

  const showBadge = displayMode === 'full' || displayMode === 'logo' || displayMode === 'logoText';
  const showTicker = displayMode === 'full' || displayMode === 'textPercent' || displayMode === 'text' || displayMode === 'logoText';
  const showChange = displayMode === 'full' || displayMode === 'textPercent';
  const isShallowTextTile = showTicker && height < 64;
  const contentGap = showBadge ? baseGap : 1;
  const compactText = density === 'small' || width < 115 || (width / Math.max(height, 1)) < 0.85;
  const visibleBadgeSize = showBadge
    ? displayMode === 'logo'
      ? logoOnlyBadgeSize
      : fullBadgeSize
    : 0;

  if (width <= 0 || height <= 0) return null;

  const handleLogoError = () => {
    setLogoIndex((currentIndex) => currentIndex + 1);
  };

  return (
    <button
      type="button"
      className={cn(
        'absolute isolate overflow-hidden border border-[#0b0d10] text-white group cursor-pointer',
        'transition-[transform,border-color,box-shadow] duration-200 hover:z-10 hover:border-white/25'
      )}
      style={{
        left: x,
        top: y,
        width,
        height,
        background: `linear-gradient(180deg, ${topTint} 0%, ${baseColor.formatHex()} 52%, ${bottomTint} 100%)`,
        boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.03), inset 0 -18px 28px rgba(0,0,0,0.18)',
      }}
      onMouseEnter={(e) => onMouseEnter(e, data)}
      onMouseLeave={onMouseLeave}
      onClick={() => {
        if (data.symbol) window.open(`https://finance.yahoo.com/quote/${data.symbol}`, '_blank');
      }}
    >
      <div 
        className="absolute inset-0 pointer-events-none opacity-0 transition-opacity duration-200 group-hover:opacity-100"
        style={{ background: 'linear-gradient(180deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0) 55%)' }}
      />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.08),transparent_38%)] opacity-70 pointer-events-none" />

      <div
        className={cn(
          'relative flex h-full w-full flex-col items-center justify-center overflow-hidden px-2 text-center font-sans tracking-tight',
          density === 'micro' ? 'py-1' : density === 'small' || isShallowTextTile ? 'py-0.5' : 'py-2'
        )}
        style={{ gap: contentGap }}
      >
        {showBadge ? (
          <div
            className="flex shrink-0 items-center justify-center"
            style={{ 
              width: visibleBadgeSize,
              height: visibleBadgeSize,
            }}
          >
            {hasVisibleLogo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={activeLogoUrl}
                alt={`${data.name} logo`}
                className="h-full w-full rounded-full bg-white p-[6%] object-contain shadow-[0_8px_18px_rgba(0,0,0,0.28)] ring-1 ring-white/15"
                loading="lazy"
                referrerPolicy="no-referrer"
                onError={handleLogoError}
              />
            ) : null}
          </div>
        ) : null}

        {showTicker ? (
          <span
            className="max-w-full truncate font-bold leading-none text-white"
            style={{ 
              fontSize: symbolFontSize, 
              fontFamily: 'system-ui, -apple-system, sans-serif'
            }}
          >
            {displayTicker}
          </span>
        ) : null}

        {showChange ? (
          <span 
            className="max-w-full truncate text-white/90 font-medium leading-none" 
            style={{ 
              fontSize: compactText ? Math.max(7, changeFontSize - 1) : changeFontSize, 
              fontFamily: 'system-ui, -apple-system, sans-serif' 
            }}
          >
            {formattedChange}
          </span>
        ) : null}

      </div>
    </button>
  );
};
