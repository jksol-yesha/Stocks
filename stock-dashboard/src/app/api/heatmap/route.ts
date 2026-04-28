import { NextResponse } from 'next/server';
import YahooFinance from 'yahoo-finance2';
import { HeatmapLeafData, HeatmapRootData } from '@/components/heatmap/types';

export const revalidate = 60; // 60 seconds ISR
export const dynamic = 'force-dynamic';

interface HeatmapStockConfig {
  sym: string;
  id: string;
  sector: string;
}

const HEATMAP_STOCKS = [
  // 1. Banking & Financials
  { sym: 'HDFCBANK.NS', id: 'HDFCBANK', sector: 'Banking & Financials' },
  { sym: 'ICICIBANK.NS', id: 'ICICI', sector: 'Banking & Financials' },
  { sym: 'AXISBANK.NS', id: 'AXIS', sector: 'Banking & Financials' },
  { sym: 'KOTAKBANK.NS', id: 'KOTAK', sector: 'Banking & Financials' },
  { sym: 'SBIN.NS', id: 'SBI', sector: 'Banking & Financials' },
  { sym: 'INDUSINDBK.NS', id: 'INDUSIND', sector: 'Banking & Financials' },
  { sym: 'BAJFINANCE.NS', id: 'BAJFIN', sector: 'Banking & Financials' },
  { sym: 'BAJAJFINSV.NS', id: 'BAJFINSV', sector: 'Banking & Financials' },
  { sym: 'SBILIFE.NS', id: 'SBILIFE', sector: 'Banking & Financials' },
  { sym: 'HDFCLIFE.NS', id: 'HDFCLIFE', sector: 'Banking & Financials' },

  // 2. IT Sector
  { sym: 'TCS.NS', id: 'TCS', sector: 'IT Sector' },
  { sym: 'INFY.NS', id: 'INFY', sector: 'IT Sector' },
  { sym: 'HCLTECH.NS', id: 'HCL', sector: 'IT Sector' },
  { sym: 'WIPRO.NS', id: 'WIPRO', sector: 'IT Sector' },
  { sym: 'TECHM.NS', id: 'TECHM', sector: 'IT Sector' },
  { sym: 'LTIM.NS', id: 'LTIM', sector: 'IT Sector' },

  // 3. Energy & Oil
  { sym: 'RELIANCE.NS', id: 'RELIANCE', sector: 'Energy & Oil' },
  { sym: 'ONGC.NS', id: 'ONGC', sector: 'Energy & Oil' },
  { sym: 'BPCL.NS', id: 'BPCL', sector: 'Energy & Oil' },

  // 4. Auto Sector
  { sym: 'MARUTI.NS', id: 'MARUTI', sector: 'Auto Sector' },
  { sym: 'M&M.NS', id: 'M&M', sector: 'Auto Sector' },
  { sym: 'TATAMOTORS.NS', id: 'TATAMTR', sector: 'Auto Sector' },
  { sym: 'BAJAJ-AUTO.NS', id: 'BAJAJAUT', sector: 'Auto Sector' },
  { sym: 'HEROMOTOCO.NS', id: 'HEROMOTO', sector: 'Auto Sector' },
  { sym: 'EICHERMOT.NS', id: 'EICHER', sector: 'Auto Sector' },

  // 5. FMCG (Consumer Goods)
  { sym: 'HINDUNILVR.NS', id: 'HUL', sector: 'FMCG (Consumer Goods)' },
  { sym: 'ITC.NS', id: 'ITC', sector: 'FMCG (Consumer Goods)' },
  { sym: 'NESTLEIND.NS', id: 'NESTLE', sector: 'FMCG (Consumer Goods)' },
  { sym: 'BRITANNIA.NS', id: 'BRITANNIA', sector: 'FMCG (Consumer Goods)' },
  { sym: 'TATACONSUM.NS', id: 'TATACONSUM', sector: 'FMCG (Consumer Goods)' },

  // 6. Infrastructure & Cement
  { sym: 'LT.NS', id: 'L&T', sector: 'Infrastructure & Cement' },
  { sym: 'ULTRACEMCO.NS', id: 'ULTRACEM', sector: 'Infrastructure & Cement' },
  { sym: 'GRASIM.NS', id: 'GRASIM', sector: 'Infrastructure & Cement' },

  // 7. Pharma & Healthcare
  { sym: 'SUNPHARMA.NS', id: 'SUNPHARMA', sector: 'Pharma & Healthcare' },
  { sym: 'DRREDDY.NS', id: 'DRREDDY', sector: 'Pharma & Healthcare' },
  { sym: 'CIPLA.NS', id: 'CIPLA', sector: 'Pharma & Healthcare' },
  { sym: 'APOLLOHOSP.NS', id: 'APOLLO', sector: 'Pharma & Healthcare' },

  // 8. Telecom & Others
  { sym: 'BHARTIARTL.NS', id: 'BHARTIARTL', sector: 'Telecom & Others' },
  { sym: 'ADANIENT.NS', id: 'ADANIENT', sector: 'Telecom & Others' },
  { sym: 'ADANIPORTS.NS', id: 'ADANIPORT', sector: 'Telecom & Others' },
  { sym: 'POWERGRID.NS', id: 'POWERGRID', sector: 'Telecom & Others' },
  { sym: 'NTPC.NS', id: 'NTPC', sector: 'Telecom & Others' },
  { sym: 'COALINDIA.NS', id: 'COALIND', sector: 'Telecom & Others' },
  { sym: 'JSWSTEEL.NS', id: 'JSWSTEEL', sector: 'Telecom & Others' },
  { sym: 'TATASTEEL.NS', id: 'TATASTEEL', sector: 'Telecom & Others' },
  { sym: 'HINDALCO.NS', id: 'HINDALCO', sector: 'Telecom & Others' },
  { sym: 'DIVISLAB.NS', id: 'DIVISLAB', sector: 'Telecom & Others' },
  { sym: 'ASIANPAINT.NS', id: 'ASIANPNT', sector: 'Telecom & Others' },
  { sym: 'TITAN.NS', id: 'TITAN', sector: 'Telecom & Others' },
  { sym: 'UPL.NS', id: 'UPL', sector: 'Telecom & Others' }
] satisfies HeatmapStockConfig[];

const logoDevToken = process.env.NEXT_PUBLIC_LOGO_DEV_TOKEN || process.env.LOGO_DEV_PUBLISHABLE_KEY;

function toLogoDevTicker(symbol: string) {
  const [rawTicker, rawExchange] = symbol.split('.');
  const ticker = rawTicker.trim().toUpperCase();
  const exchange = rawExchange?.trim().toUpperCase();

  if (!exchange) {
    return ticker;
  }

  if (exchange === 'NS' || exchange === 'NSE') {
    return `${ticker}.IN`;
  }

  return `${ticker}.${exchange}`;
}

function buildLogoDevUrl(tickerSymbol: string) {
  const ticker = encodeURIComponent(tickerSymbol);
  const params = new URLSearchParams({
    format: 'png',
    size: '128',
    retina: 'true',
    fallback: '404',
  });

  if (logoDevToken) {
    params.set('token', logoDevToken);
  }

  return `https://img.logo.dev/ticker/${ticker}?${params.toString()}`;
}

function buildLogoDevCandidates(symbol: string) {
  const [rawTicker, rawExchange] = symbol.split('.');
  const ticker = rawTicker.trim().toUpperCase();
  const exchange = rawExchange?.trim().toUpperCase();
  const candidates = new Set<string>();

  candidates.add(toLogoDevTicker(symbol));

  if (exchange) {
    candidates.add(`${ticker}.${exchange}`);
  }

  candidates.add(ticker);

  return Array.from(candidates).map(buildLogoDevUrl);
}

function deriveMarketCap(price?: number, sharesOutstanding?: number, reportedMarketCap?: number) {
  const calculatedMarketCap =
    typeof price === 'number' &&
    price > 0 &&
    typeof sharesOutstanding === 'number' &&
    sharesOutstanding > 0
      ? price * sharesOutstanding
      : 0;

  if (calculatedMarketCap > 0) {
    return calculatedMarketCap;
  }

  if (typeof reportedMarketCap === 'number' && reportedMarketCap > 0) {
    return reportedMarketCap;
  }

  return 10_000_000;
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const filter = searchParams.get('filter') || 'all'; // 'nifty50' or 'all'

    // Since HEATMAP_STOCKS strictly contains exactly the Nifty 50 constituents now:
    const symbolsToFetch = HEATMAP_STOCKS;

    const yahooFinance = new YahooFinance();
    const rawSymbols = symbolsToFetch.map(s => s.sym);
    
    // Batch query to Yahoo Finance
    const quotes = await yahooFinance.quote(rawSymbols);

    // Grouping nodes hierarchically for D3 Treemap format:
    // Root -> Sectors -> Stocks
    
    // 1. First format all stocks
    const formattedStocks = symbolsToFetch.map((cfg) => {
      const q = quotes.find(q => q.symbol === cfg.sym);
      const price = q?.regularMarketPrice || 0;
      const marketCap = deriveMarketCap(price, q?.sharesOutstanding, q?.marketCap);
      return {
        name: cfg.id,
        symbol: cfg.sym,
        price,
        change: q?.regularMarketChange || 0,
        changePercent: q?.regularMarketChangePercent || 0,
        sector: cfg.sector,
        marketCap,
        logoUrls: buildLogoDevCandidates(cfg.sym),
      };
    });

    // 2. Map into grouped Sectors
    const sectorMap: Record<string, HeatmapLeafData[]> = {};
    formattedStocks.forEach((s) => {
      if (!sectorMap[s.sector]) sectorMap[s.sector] = [];
      sectorMap[s.sector].push({
        name: s.name,
        symbol: s.symbol,
        value: s.marketCap, // Heatmap tile area follows market cap = price * shares outstanding
        price: s.price,
        changePercent: s.changePercent,
        marketCap: s.marketCap,
        sector: s.sector,
        logoUrl: s.logoUrls[0],
        logoUrls: s.logoUrls,
      });
    });

    // 3. Construct Root Hierarchy
    const rootHierarchy: HeatmapRootData = {
      name: 'Indian Market',
      children: Object.keys(sectorMap).map((sectorKey) => {
        return {
          name: sectorKey,
          children: sectorMap[sectorKey],
        };
      }),
    };

    return NextResponse.json(rootHierarchy);
  } catch (error: unknown) {
    console.error('Heatmap API Error:', error);
    return NextResponse.json({ error: 'Failed' }, { status: 500 });
  }
}
