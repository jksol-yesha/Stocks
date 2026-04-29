import { NextResponse } from 'next/server';
import YahooFinance from 'yahoo-finance2';

export const dynamic = 'force-dynamic';

const STOCKS = [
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
];

const INDICES = [
  { sym: '^NSEI', id: 'NIFTY 50' },
  { sym: '^BSESN', id: 'SENSEX' },
  { sym: '^NSEBANK', id: 'BANK NIFTY' }
];

export async function GET() {
  try {
    const yahooFinance = new YahooFinance();
    
    // Fetch quotes
    const allSymbols = [...STOCKS, ...INDICES].map(s => s.sym);
    const quotes = await yahooFinance.quote(allSymbols);
    
    // Fetch news
    const newsRes = await yahooFinance.search('Indian Stock Market', { newsCount: 6 });
    
    // Strictly enforce Indian Equities by mapping pristine Nifty 50 constituents structurally directly avoiding US Screener contamination
    const stocks = STOCKS.map(cfg => {
      const q = quotes.find(q => q.symbol === cfg.sym);
      return {
        name: cfg.id,
        symbol: cfg.sym,
        price: q?.regularMarketPrice || 0,
        change: q?.regularMarketChange || 0,
        changePercent: q?.regularMarketChangePercent || 0,
        sector: cfg.sector,
        marketCap: q?.marketCap || 0,
        open: q?.regularMarketOpen || 0,
        high: q?.regularMarketDayHigh || 0,
        low: q?.regularMarketDayLow || 0,
        prev: q?.regularMarketPreviousClose || 0
      };
    }).sort((a, b) => Math.abs(b.changePercent) - Math.abs(a.changePercent));

    // Process indices
    const indices = INDICES.map(cfg => {
      const q = quotes.find(q => q.symbol === cfg.sym);
      return {
        name: cfg.id,
        symbol: cfg.sym,
        price: q?.regularMarketPrice || 0,
        change: q?.regularMarketChange || 0,
        changePercent: q?.regularMarketChangePercent || 0,
        open: q?.regularMarketOpen || 0,
        high: q?.regularMarketDayHigh || 0,
        low: q?.regularMarketDayLow || 0,
        prev: q?.regularMarketPreviousClose || 0
      };
    });

    // Process news
    const news = (newsRes.news || []).map(n => ({
      title: n.title,
      url: n.link,
      publisher: n.publisher,
      publishedAt: n.providerPublishTime ? new Date(n.providerPublishTime * 1000).toISOString() : new Date().toISOString()
    }));

    return NextResponse.json({ stocks, indices, news });

  } catch (error) {
    console.error('Yahoo Finance API Error:', error);
    return NextResponse.json({ error: 'Failed to fetch dashboard data' }, { status: 500 });
  }
}
