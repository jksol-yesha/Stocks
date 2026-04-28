import { NextResponse } from 'next/server';
import YahooFinance from 'yahoo-finance2';

// Force dynamic execution for live data
export const dynamic = 'force-dynamic';

const SYMBOLS = [
  // Indices
  { sym: '^NSEI', id: 'NIFTY 50' },
  { sym: '^BSESN', id: 'SENSEX' },
  { sym: '^NSEBANK', id: 'BANK NIFTY' },
  { sym: '^CNXIT', id: 'NIFTY IT' },
  { sym: '^CNXAUTO', id: 'NIFTY AUTO' },
  // Stocks
  { sym: 'RELIANCE.NS', id: 'RELIANCE' },
  { sym: 'TCS.NS', id: 'TCS' },
  { sym: 'HDFCBANK.NS', id: 'HDFCBANK' },
  { sym: 'INFY.NS', id: 'INFY' },
  { sym: 'ICICIBANK.NS', id: 'ICICI' },
  { sym: 'AXISBANK.NS', id: 'AXIS' },
  { sym: 'SBIN.NS', id: 'SBI' },
  { sym: 'ITC.NS', id: 'ITC' },
  { sym: 'TATAMOTORS.NS', id: 'TATAMOTORS' },
  { sym: 'LT.NS', id: 'L&T' },
  // Futures / Commodities
  { sym: 'INR=X', id: 'USDINR' },
  { sym: 'GC=F', id: 'GOLD' },
  { sym: 'CL=F', id: 'CRUDEOIL' }
];

export async function GET() {
  try {
    const rawSymbols = SYMBOLS.map(s => s.sym);
    // Initialize YahooFinance
    const yahooFinance = new YahooFinance();
    // Batch query to Yahoo Finance
    const quotes = await yahooFinance.quote(rawSymbols);

    // Map output safely back to pure string metrics formatted specifically for the UI
    const mappedData = quotes.reduce((acc, q) => {
      // Formatting helpers
      const formatNum = (num: number | undefined, dec = 2, isCurrency = false) => {
        if (num === undefined || num === null) return '-';
        const str = num.toLocaleString('en-IN', { minimumFractionDigits: dec, maximumFractionDigits: dec });
        return str;
      };

      const formatChg = (num: number | undefined) => {
        if (num === undefined || num === null) return '-';
        return num > 0 ? `+${num.toFixed(2)}` : num.toFixed(2);
      };

      const formatPct = (num: number | undefined) => {
        if (num === undefined || num === null) return '-%';
        return num > 0 ? `+${num.toFixed(2)}%` : `${num.toFixed(2)}%`;
      };

      // Determine the internal symbol ID
      const internalID = SYMBOLS.find(s => s.sym === q.symbol)?.id || q.symbol;

      acc[internalID] = {
         price: formatNum(q.regularMarketPrice),
         change: formatChg(q.regularMarketChange),
         changePercent: formatPct(q.regularMarketChangePercent),
         open: formatNum(q.regularMarketOpen),
         high: formatNum(q.regularMarketDayHigh),
         low: formatNum(q.regularMarketDayLow),
         prev: formatNum(q.regularMarketPreviousClose),
         isPositive: (q.regularMarketChange || 0) >= 0
      };
      return acc;
    }, {} as Record<string, any>);

    return NextResponse.json(mappedData);
  } catch (error: any) {
    console.error('Yahoo Finance API Error:', error);
    return NextResponse.json({ error: 'Failed to fetch market data' }, { status: 500 });
  }
}
