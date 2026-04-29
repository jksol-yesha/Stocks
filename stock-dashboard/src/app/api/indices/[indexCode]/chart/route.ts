import { NextResponse } from 'next/server';
import yahooFinance from 'yahoo-finance2';

export const dynamic = 'force-dynamic';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ indexCode: string }> }
) {
  try {
    const { indexCode } = await params;
    const { searchParams } = new URL(request.url);
    const rangeParam = searchParams.get('range') || '1Y';

    let period1Date = new Date();
    let interval: "1m" | "2m" | "5m" | "15m" | "30m" | "60m" | "90m" | "1h" | "1d" | "5d" | "1wk" | "1mo" | "3mo" = '1d';

    switch (rangeParam) {
      case '1D': period1Date.setDate(period1Date.getDate() - 2); interval = '5m'; break;
      case '1W': period1Date.setDate(period1Date.getDate() - 7); interval = '15m'; break;
      case '1M': period1Date.setMonth(period1Date.getMonth() - 1); interval = '1d'; break;
      case '3M': period1Date.setMonth(period1Date.getMonth() - 3); interval = '1d'; break;
      case '1Y': period1Date.setFullYear(period1Date.getFullYear() - 1); interval = '1d'; break;
      case '5Y': period1Date.setFullYear(period1Date.getFullYear() - 5); interval = '1wk'; break;
      case 'All': period1Date.setFullYear(period1Date.getFullYear() - 20); interval = '1mo'; break;
    }

    const YahooFinance = require('yahoo-finance2').default || require('yahoo-finance2');
    const yahooFinance = new YahooFinance();

    const data = await yahooFinance.chart(indexCode, { 
      period1: period1Date.toISOString().split('T')[0], 
      interval 
    } as any);
    
    // Extract precise path points strictly required for SVG graphing
    const quotes = (data.quotes || []).filter(q => q.close !== null).map(q => ({
      date: q.date.toISOString(),
      price: q.close,
      open: q.open || 0,
      high: q.high || 0,
      low: q.low || 0,
      volume: q.volume || 0
    }));

    return NextResponse.json({ quotes });
  } catch (error: any) {
    console.error("Yahoo Chart Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
