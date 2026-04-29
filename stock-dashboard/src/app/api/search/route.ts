import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q');
    
    if (!query || query.length < 2) {
      return NextResponse.json({ results: [] });
    }

    const YahooFinance = require('yahoo-finance2').default || require('yahoo-finance2');
    const yahooFinance = new YahooFinance();

    // Query dynamically explicitly mapping to backend proxy logic mathematically requesting global matching entities safely!
    const res = await yahooFinance.search(query, { quotesCount: 8, newsCount: 0 });
    
    // Safely parse strictly structurally identifying symbols avoiding un-renderable garbage queries!
    const matches = (res.quotes || [])
      .filter((q: any) => q.isYahooFinance === true && q.symbol)
      .map((q: any) => ({
        symbol: q.symbol,
        name: q.shortname || q.longname || q.symbol,
        exchange: q.exchDisp || q.exchange || 'Unknown',
        type: q.quoteType || 'Equity'
      }));

    return NextResponse.json({ results: matches });

  } catch (error: any) {
    console.error("Search API Crash:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
