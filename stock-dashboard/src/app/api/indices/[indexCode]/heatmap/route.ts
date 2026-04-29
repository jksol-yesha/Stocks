import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

export const dynamic = 'force-dynamic';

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
      return NextResponse.json({ name: 'root', children: [] });
    }

    const prices = await prisma.stockPrice.findMany({
      where: { symbol: { in: records.map(r => r.symbol) } }
    });

    const enriched = records.map(r => {
      const p = prices.find(price => price.symbol === r.symbol);
      return {
        sym: r.symbol,
        name: r.companyName,
        sector: r.sector,
        price: p?.price || 0,
        change: p?.changePercent || 0, // D3 layout maps 'change' numerically directly as changePercent 
        marketCap: p?.marketCap || 1 // 1 fallback to avoid area 0 division
      };
    });

    // Dynamically group into sectors for the D3 Treemap schema
    const sectors = Array.from(new Set(enriched.map(s => s.sector)));
    
    const hierarchyData = {
      name: 'root',
      children: sectors.map(sectorName => ({
        name: sectorName,
        children: enriched
          .filter(s => s.sector === sectorName)
          .map(s => ({
            name: s.name,
            symbol: s.sym,
            sector: s.sector,
            value: s.marketCap,
            price: s.price,
            changePercent: s.change,
            marketCap: s.marketCap,
          }))
          .sort((a, b) => b.marketCap - a.marketCap)
      }))
    };

    return NextResponse.json(hierarchyData);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
