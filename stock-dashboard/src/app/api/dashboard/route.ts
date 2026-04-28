import { NextResponse } from 'next/server';
import YahooFinance from 'yahoo-finance2';

export const revalidate = 30; // 30 seconds ISR

const STOCKS = [
  { sym: 'RELIANCE.NS', id: 'RELIANCE', sector: 'Energy' },
  { sym: 'TCS.NS', id: 'TCS', sector: 'Technology' },
  { sym: 'INFY.NS', id: 'INFY', sector: 'Technology' },
  { sym: 'WIPRO.NS', id: 'WIPRO', sector: 'Technology' },
  { sym: 'TECHM.NS', id: 'TECHM', sector: 'Technology' },
  { sym: 'HCLTECH.NS', id: 'HCLTECH', sector: 'Technology' },
  { sym: 'HDFCBANK.NS', id: 'HDFCBANK', sector: 'Finance' },
  { sym: 'ICICIBANK.NS', id: 'ICICI', sector: 'Finance' },
  { sym: 'AXISBANK.NS', id: 'AXIS', sector: 'Finance' },
  { sym: 'SBIN.NS', id: 'SBI', sector: 'Finance' },
  { sym: 'KOTAKBANK.NS', id: 'KOTAK', sector: 'Finance' },
  { sym: 'BAJFINANCE.NS', id: 'BAJFINANCE', sector: 'Finance' },
  { sym: 'ITC.NS', id: 'ITC', sector: 'Consumer' },
  { sym: 'HUL.NS', id: 'HUL', sector: 'Consumer' },
  { sym: 'TITAN.NS', id: 'TITAN', sector: 'Consumer' },
  { sym: 'NESTLEIND.NS', id: 'NESTLE', sector: 'Consumer' },
  { sym: 'TATAMOTORS.NS', id: 'TATAMOTORS', sector: 'Automotive' },
  { sym: 'M&M.NS', id: 'M&M', sector: 'Automotive' },
  { sym: 'MARUTI.NS', id: 'MARUTI', sector: 'Automotive' },
  { sym: 'BAJAJ-AUTO.NS', id: 'BAJAJAUTO', sector: 'Automotive' },
  { sym: 'LT.NS', id: 'L&T', sector: 'Industrials' },
  { sym: 'ASIANPAINT.NS', id: 'ASIANPAINT', sector: 'Industrials' },
  { sym: 'SUNPHARMA.NS', id: 'SUNPHARMA', sector: 'Healthcare' },
  { sym: 'DRREDDY.NS', id: 'DRREDDY', sector: 'Healthcare' },
  { sym: 'CIPLA.NS', id: 'CIPLA', sector: 'Healthcare' }
];

const INDICES = [
  { sym: '^NSEI', id: 'NIFTY 50' },
  { sym: '^BSESN', id: 'SENSEX' },
  { sym: '^NSEBANK', id: 'BANK NIFTY' },
  { sym: '^CNXIT', id: 'NIFTY IT' },
  { sym: '^CNXAUTO', id: 'NIFTY AUTO' },
];

export async function GET() {
  try {
    const yahooFinance = new YahooFinance();
    
    // Fetch quotes
    const allSymbols = [...STOCKS, ...INDICES].map(s => s.sym);
    const quotes = await yahooFinance.quote(allSymbols);
    
    // Fetch news
    const newsRes = await yahooFinance.search('Indian Stock Market', { newsCount: 6 });
    
    // Process stocks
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
    }).sort((a, b) => b.marketCap - a.marketCap);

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
