import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET(
  request: Request,
  { params }: { params: Promise<{ indexCode: string }> }
) {
  try {
    const { indexCode } = await params;
    const records = await prisma.indexConstituent.findMany({
      where: { index: { code: indexCode }, active: true },
    });

    if (records.length === 0) {
      return NextResponse.json({ error: 'Index not found or has no constituents' }, { status: 404 });
    }

    // Fetch the joined prices for mapping
    const prices = await prisma.stockPrice.findMany({
      where: { symbol: { in: records.map(r => r.symbol) } }
    });

    const enriched = records.map(r => {
      const p = prices.find(price => price.symbol === r.symbol);
      return {
        symbol: r.symbol,
        company_name: r.companyName,
        sector: r.sector,
        weightage: r.weightage,
        price: p?.price || 0,
        change: p?.change || 0,
        change_percent: p?.changePercent || 0,
        market_cap: p?.marketCap || 0
      };
    });

    return NextResponse.json(enriched);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
