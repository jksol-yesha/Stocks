import { PrismaClient } from '@prisma/client';
import { DefaultIndexProvider } from './providers/IndexProvider';
import YahooFinance from 'yahoo-finance2';

const prisma = new PrismaClient();
const provider = new DefaultIndexProvider();

export class DataSyncer {
  
  static async syncIndexConstituents(indexCode: string, indexName: string = 'NIFTY 50') {
    // 1. Ensure the Index exists in the DB
    const indexRecord = await prisma.stockIndex.upsert({
      where: { code: indexCode },
      update: {},
      create: { code: indexCode, name: indexName, exchange: 'NSE' }
    });

    // 2. Fetch fresh constituents from our extensible provider
    const constituents = await provider.getConstituents(indexCode);

    // 3. Upsert them securely into Prisma to preserve historical references
    const ops = constituents.map((c) => {
      return prisma.indexConstituent.upsert({
        where: { indexId_symbol: { indexId: indexRecord.id, symbol: c.symbol } },
        update: { weightage: c.weightage, companyName: c.companyName, sector: c.sector },
        create: {
          indexId: indexRecord.id,
          symbol: c.symbol,
          companyName: c.companyName,
          sector: c.sector,
          weightage: c.weightage,
        }
      });
    });

    await prisma.$transaction(ops);
    return { success: true, count: constituents.length };
  }

  static async syncLivePrices(indexCode: string) {
    const indexRecord = await prisma.stockIndex.findUnique({
      where: { code: indexCode },
      include: { constituents: true }
    });

    if (!indexRecord) throw new Error(`Index ${indexCode} not found in DB`);

    const symbols = indexRecord.constituents.map(c => c.symbol);
    if (symbols.length === 0) return { updated: 0 };

    const yahooFinance = new YahooFinance();
    const quotes = await yahooFinance.quote(symbols);

    const priceOps = quotes.map(q => {
      return prisma.stockPrice.upsert({
        where: { symbol: q.symbol },
        update: {
          price: q.regularMarketPrice || 0,
          change: q.regularMarketChange || 0,
          changePercent: q.regularMarketChangePercent || 0,
          marketCap: q.marketCap || 0
        },
        create: {
          symbol: q.symbol,
          price: q.regularMarketPrice || 0,
          change: q.regularMarketChange || 0,
          changePercent: q.regularMarketChangePercent || 0,
          marketCap: q.marketCap || 0
        }
      });
    });

    await prisma.$transaction(priceOps);
    return { success: true, updated: quotes.length };
  }
}
