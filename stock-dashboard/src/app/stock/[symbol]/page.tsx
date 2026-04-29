import { toTVSymbol } from '@/lib/tvMap';
import { AdvancedChartWidget } from '@/components/tradingview/AdvancedChartWidget';
import { TechnicalAnalysisWidget } from '@/components/tradingview/TechnicalAnalysisWidget';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import YahooFinance from 'yahoo-finance2';

export const dynamic = 'force-dynamic';

type QuoteData = Awaited<ReturnType<YahooFinance['quote']>>;
type QuoteSummaryData = Awaited<ReturnType<YahooFinance['quoteSummary']>>;
type FundamentalsTimeSeriesData = Awaited<ReturnType<YahooFinance['fundamentalsTimeSeries']>>;

type CashFlowRow = {
  date: Date;
  operatingCashFlow?: number;
  freeCashFlow?: number;
  capitalExpenditure?: number;
};

type BalanceSheetRow = {
  date: Date;
  totalAssets?: number;
  stockholdersEquity?: number;
  commonStockEquity?: number;
  totalEquityGrossMinorityInterest?: number;
  shareIssued?: number;
  ordinarySharesNumber?: number;
  totalDebt?: number;
  cashAndCashEquivalents?: number;
  cashCashEquivalentsAndShortTermInvestments?: number;
};

type FinancialsRow = {
  date: Date;
  netIncome?: number;
  netIncomeCommonStockholders?: number;
  totalRevenue?: number;
  EBITDA?: number;
  normalizedEBITDA?: number;
};

function getLatestTimeSeriesRow<T extends { date: Date }>(rows: T[] | null | undefined) {
  if (!rows?.length) return null;
  return [...rows].sort((a, b) => b.date.getTime() - a.date.getTime())[0];
}

function pickFirstNumber(...values: Array<number | null | undefined>) {
  return values.find((value) => typeof value === 'number' && Number.isFinite(value));
}

function ratioOrNull(numerator?: number | null, denominator?: number | null) {
  if (typeof numerator !== 'number' || typeof denominator !== 'number' || denominator === 0) {
    return null;
  }

  return numerator / denominator;
}

export default async function StockPage({ params }: { params: Promise<{ symbol: string }> }) {
  const { symbol } = await params;
  const decodedSymbol = decodeURIComponent(symbol);
  const tvSymbol = toTVSymbol(decodedSymbol);
  
  // Natively bypass TradingView paywall dynamically scraping Yahoo Finance actively!
  let q: QuoteData | null = null;
  let summary: QuoteSummaryData | null = null;
  let annualCashFlow: FundamentalsTimeSeriesData | null = null;
  let annualBalanceSheet: FundamentalsTimeSeriesData | null = null;
  let annualFinancials: FundamentalsTimeSeriesData | null = null;
  try {
     const yahooFinance = new YahooFinance({ suppressNotices: ['yahooSurvey'] });
     [q, summary, annualCashFlow, annualBalanceSheet, annualFinancials] = await Promise.all([
        yahooFinance.quote(decodedSymbol).catch(() => null),
        yahooFinance.quoteSummary(decodedSymbol, { modules: ['assetProfile', 'financialData', 'defaultKeyStatistics', 'summaryDetail'] }).catch(() => null),
        yahooFinance.fundamentalsTimeSeries(decodedSymbol, { module: 'cash-flow', type: 'annual', period1: '2022-01-01' }).catch(() => null),
        yahooFinance.fundamentalsTimeSeries(decodedSymbol, { module: 'balance-sheet', type: 'annual', period1: '2022-01-01' }).catch(() => null),
        yahooFinance.fundamentalsTimeSeries(decodedSymbol, { module: 'financials', type: 'annual', period1: '2022-01-01' }).catch(() => null),
     ]);
  } catch (e) {
     console.error('Failed to fetch quote', e);
  }

  const formatB = (num: number) => num ? (num / 1e12).toFixed(2) + 'T' : '-';
  const formatM = (num: number) => num ? (num).toFixed(2) : '-';
  const formatLarge = (num?: number | null) => {
    if (typeof num !== 'number') return '-';
    const abs = Math.abs(num);
    if (abs >= 1e12) return `${(num / 1e12).toFixed(2)}T`;
    if (abs >= 1e9) return `${(num / 1e9).toFixed(2)}B`;
    if (abs >= 1e6) return `${(num / 1e6).toFixed(2)}M`;
    if (abs >= 1e3) return `${(num / 1e3).toFixed(2)}K`;
    return num.toFixed(2);
  };
  const formatDate = (value?: Date | number | null) => {
    if (value instanceof Date) {
      return new Intl.DateTimeFormat('en-CA', { timeZone: 'UTC' }).format(value);
    }
    if (typeof value === 'number') {
      return new Intl.DateTimeFormat('en-CA', { timeZone: 'UTC' }).format(new Date(value * 1000));
    }
    return '-';
  };
  const formatPercent = (num?: number | null) => typeof num === 'number' ? `${(num * 100).toFixed(2)}%` : '-';
  const formatRatio = (num?: number | null) => typeof num === 'number' ? num.toFixed(2) : '-';
  const formatEmployees = (num?: number | null) => {
    if (typeof num !== 'number') return '-';
    if (num >= 1000) return `${(num / 1000).toFixed(num >= 100000 ? 0 : 1)}K`;
    return num.toLocaleString('en-IN');
  };
  const latestCashFlow = getLatestTimeSeriesRow(annualCashFlow as CashFlowRow[] | null);
  const latestBalanceSheet = getLatestTimeSeriesRow(annualBalanceSheet as BalanceSheetRow[] | null);
  const latestFinancials = getLatestTimeSeriesRow(annualFinancials as FinancialsRow[] | null);
  const latestNetIncome = pickFirstNumber(latestFinancials?.netIncomeCommonStockholders, latestFinancials?.netIncome);
  const latestEquity = pickFirstNumber(
    latestBalanceSheet?.stockholdersEquity,
    latestBalanceSheet?.commonStockEquity,
    latestBalanceSheet?.totalEquityGrossMinorityInterest
  );
  const derivedEnterpriseValue = (() => {
    const marketCap = pickFirstNumber(q?.marketCap, summary?.summaryDetail?.marketCap);
    const totalDebt = latestBalanceSheet?.totalDebt;
    const cash = pickFirstNumber(
      latestBalanceSheet?.cashCashEquivalentsAndShortTermInvestments,
      latestBalanceSheet?.cashAndCashEquivalents
    );

    if (typeof marketCap !== 'number' || typeof totalDebt !== 'number' || typeof cash !== 'number') {
      return null;
    }

    return marketCap + totalDebt - cash;
  })();
  const snapshotFiscalYearEnd = summary?.defaultKeyStatistics?.lastFiscalYearEnd ?? latestFinancials?.date ?? latestBalanceSheet?.date;
  const snapshotLatestPeriod = summary?.defaultKeyStatistics?.mostRecentQuarter ?? latestFinancials?.date ?? latestBalanceSheet?.date;
  const sharesOutstanding = pickFirstNumber(
    summary?.defaultKeyStatistics?.sharesOutstanding,
    latestBalanceSheet?.shareIssued,
    latestBalanceSheet?.ordinarySharesNumber
  );
  const marketCapValue = pickFirstNumber(q?.marketCap, summary?.summaryDetail?.marketCap);
  const enterpriseValue = pickFirstNumber(summary?.defaultKeyStatistics?.enterpriseValue, derivedEnterpriseValue);
  const priceToSales = pickFirstNumber(q?.priceToSalesTrailing12Months, summary?.summaryDetail?.priceToSalesTrailing12Months);
  const operatingCashFlow = pickFirstNumber(summary?.financialData?.operatingCashflow, latestCashFlow?.operatingCashFlow);
  const freeCashFlow = pickFirstNumber(summary?.financialData?.freeCashflow, latestCashFlow?.freeCashFlow);
  const ebitdaValue = pickFirstNumber(summary?.financialData?.ebitda, latestFinancials?.EBITDA, latestFinancials?.normalizedEBITDA);
  const returnOnAssets = pickFirstNumber(
    summary?.financialData?.returnOnAssets,
    ratioOrNull(latestNetIncome, latestBalanceSheet?.totalAssets)
  );
  const returnOnEquity = pickFirstNumber(
    summary?.financialData?.returnOnEquity,
    ratioOrNull(latestNetIncome, latestEquity)
  );
  const panelTitle = q?.symbol?.split('.')[0] || decodedSymbol.split('.')[0];
  const profileFacts = [
    { label: 'Sector', value: summary?.assetProfile?.sector || '-' },
    { label: 'Industry', value: summary?.assetProfile?.industry || '-' },
    { label: 'Employees (FY)', value: formatEmployees(summary?.assetProfile?.fullTimeEmployees) },
  ];
  const financialColumns = [
    [
      {
        title: 'Snapshot',
        items: [
          { label: 'Fiscal year end', value: formatDate(snapshotFiscalYearEnd) },
          { label: 'Last fiscal period', value: formatDate(snapshotLatestPeriod) },
          { label: 'Shares outstanding', value: formatLarge(sharesOutstanding) },
        ],
      },
      {
        title: 'Valuation',
        items: [
          { label: 'Market capitalization', value: formatLarge(marketCapValue) },
          { label: 'Enterprise value', value: formatLarge(enterpriseValue) },
          { label: 'P/E ratio', value: formatRatio(q?.trailingPE) },
          { label: 'P/S ratio', value: formatRatio(priceToSales) },
          { label: 'P/B ratio', value: formatRatio(summary?.defaultKeyStatistics?.priceToBook) },
        ],
      },
    ],
    [
      {
        title: 'Cash Flow',
        items: [
          { label: 'Operating cash flow (TTM)', value: formatLarge(operatingCashFlow) },
          { label: 'Free cash flow (TTM)', value: formatLarge(freeCashFlow) },
          { label: 'EBITDA', value: formatLarge(ebitdaValue) },
        ],
      },
      {
        title: 'Profitability',
        items: [
          { label: 'Gross margin (TTM)', value: formatPercent(summary?.financialData?.grossMargins) },
          { label: 'Operating margin (TTM)', value: formatPercent(summary?.financialData?.operatingMargins) },
          { label: 'Net margin (TTM)', value: formatPercent(summary?.financialData?.profitMargins) },
        ],
      },
      {
        title: 'Efficiency',
        items: [
          { label: 'Return on assets (TTM)', value: formatPercent(returnOnAssets) },
          { label: 'Return on equity (TTM)', value: formatPercent(returnOnEquity) },
        ],
      },
    ],
  ];

  return (
    <div className="min-h-screen bg-[#0a0c10] text-zinc-100 flex flex-col p-4 w-full max-w-[1920px] mx-auto gap-4 custom-scrollbar overflow-y-auto">
      
      {/* Dynamic Navigation Bar */}
      <div className="flex items-center gap-4 shrink-0">
        <Link href="/dashboard" className="p-2 bg-white/5 hover:bg-white/10 rounded-full transition cursor-pointer text-zinc-400 hover:text-white">
          <ArrowLeft size={18} />
        </Link>
        <span className="text-sm font-semibold tracking-wide text-zinc-300">Market Overview</span>
        <span className="text-zinc-600">/</span>
        <span className="text-sm font-bold text-white uppercase tracking-wider">{decodedSymbol}</span>
      </div>

      {/* Main TradingView Workspace Wrapper */}
      <div className="flex-1 rounded-xl border border-white/5 bg-[#14161b] p-4 lg:p-5 flex flex-col shadow-2xl relative min-h-0">

        {/* CSS Grid Content Body identically tracking mockup ratios */}
        <div className="flex-1 grid xl:grid-cols-[2.5fr_1fr] lg:grid-cols-[2fr_1fr] grid-cols-1 gap-5 min-h-0 relative">
          
          {/* Left Block -> Symbol Header + Advanced Candlestick Technical Graph */}
          <div className="flex flex-col gap-4 h-full relative">
             <div className="w-full shrink-0 min-h-[120px] rounded-lg border border-white/5 bg-[#14161b] p-5 flex flex-col justify-between overflow-hidden relative shadow-lg">
                {q ? (
                  <>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center font-bold text-lg text-white shrink-0">
                         {q.shortName ? q.shortName.substring(0,1) : q.symbol.substring(0,1)}
                      </div>
                      <div className="flex flex-col">
                        <span className="text-xl font-bold tracking-tight text-white m-0 leading-tight uppercase">{q.shortName || q.longName}</span>
                        <span className="text-xs text-zinc-500 uppercase tracking-widest">{q.symbol} &bull; {q.fullExchangeName || 'NSE'}</span>
                      </div>
                    </div>
                    
                    <div className="flex items-end gap-12 mt-4">
                       <div className="flex items-baseline gap-2">
                          <span className="text-3xl font-black tabular-nums text-white leading-none">{q.regularMarketPrice?.toFixed(2)}</span>
                          <span className="text-sm text-zinc-500 font-medium">INR</span>
                          <span className={`text-sm font-bold tabular-nums ml-2 ${q.regularMarketChange >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                             {q.regularMarketChange > 0 ? '+' : ''}{q.regularMarketChange?.toFixed(2)} 
                             <span className="opacity-80 ml-1">({q.regularMarketChange > 0 ? '+' : ''}{q.regularMarketChangePercent?.toFixed(2)}%)</span>
                          </span>
                       </div>
                       
                       <div className="flex gap-8 opacity-80 pb-0.5">
                          <div className="flex flex-col items-end hidden lg:flex">
                             <span className="text-[10px] text-zinc-500 font-bold tracking-widest uppercase">MKT CAP</span>
                             <span className="text-sm text-white font-bold tabular-nums">{formatB(q.marketCap)}</span>
                          </div>
                          <div className="flex flex-col items-end hidden lg:flex">
                             <span className="text-[10px] text-zinc-500 font-bold tracking-widest uppercase">P/E</span>
                             <span className="text-sm text-white font-bold tabular-nums">{formatM(q.trailingPE)}</span>
                          </div>
                          <div className="flex flex-col items-end">
                             <span className="text-[10px] text-zinc-500 font-bold tracking-widest uppercase">VOL</span>
                             <span className="text-sm text-white font-bold tabular-nums">{(q.regularMarketVolume / 1000000).toFixed(2)}M</span>
                          </div>
                       </div>
                    </div>
                  </>
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-zinc-500 text-sm">Loading market data...</div>
                )}
             </div>
             
             <div className="flex-1 rounded-lg overflow-hidden border border-white/5 bg-[#0a0b0e] min-h-[450px] relative shadow-inner">
                <AdvancedChartWidget symbol={tvSymbol.replace('NSE:', 'BSE:')} />
             </div>
          </div>

          {/* Right Block -> TradingView-style profile cards */}
          <div className="flex flex-col gap-4 overflow-y-auto custom-scrollbar h-[700px] xl:h-full pr-1 shrink-0 pb-2">
             <button className="w-full shrink-0 rounded-[10px] border border-[#d4a81c] bg-[#f5c842] py-3 text-[13px] font-bold text-[#111214] shadow-[0_10px_24px_rgba(245,200,66,0.22)] transition hover:bg-[#ffd24f]">
               Add to Watchlist
             </button>

             <div className="h-[370px] shrink-0 rounded-[16px] border border-white/[0.06] bg-[#111214] p-3 shadow-[0_18px_36px_rgba(0,0,0,0.28)]">
               <TechnicalAnalysisWidget symbol={tvSymbol} />
             </div>

             <div className="rounded-[16px] border border-white/[0.06] bg-[#111214] p-5 shadow-[0_18px_36px_rgba(0,0,0,0.28)]">
                <div className="mb-4 flex items-start justify-between gap-3">
                  <h2 className="text-[18px] font-semibold tracking-tight text-white">
                    <span className="text-[#2962ff]">{panelTitle}</span> Profile
                  </h2>
                  <span className="flex h-7 w-7 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-[9px] font-bold tracking-[0.18em] text-zinc-400">
                    TV
                  </span>
                </div>

                <div className="space-y-1.5 text-[12px] leading-5 text-zinc-300">
                  {profileFacts.map((item) => (
                    <div key={item.label}>
                      <span className="text-zinc-500">{item.label}: </span>
                      <span className="font-medium text-zinc-100">{item.value}</span>
                    </div>
                  ))}
                </div>

                <div className="mt-5 border-t border-white/[0.06] pt-4">
                  <p className="max-h-[240px] overflow-y-auto pr-1 text-[12.5px] leading-6 text-zinc-300 custom-scrollbar">
                    {summary?.assetProfile?.longBusinessSummary || 'Corporate description is currently not available for this specific entity.'}
                  </p>
                </div>
             </div>

             <div className="rounded-[16px] border border-white/[0.06] bg-[#111214] p-5 shadow-[0_18px_36px_rgba(0,0,0,0.28)]">
                <div className="mb-4 flex items-start justify-between gap-3">
                  <h2 className="text-[18px] font-semibold tracking-tight text-white">
                    <span className="text-[#2962ff]">{panelTitle}</span> Financials
                  </h2>
                  <span className="flex h-7 w-7 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-[9px] font-bold tracking-[0.18em] text-zinc-400">
                    TV
                  </span>
                </div>

                <div className="grid gap-6 md:grid-cols-2">
                  {financialColumns.map((column, columnIndex) => (
                    <div key={`financial-column-${columnIndex}`} className="space-y-5">
                      {column.map((section) => (
                        <div key={section.title}>
                          <h3 className="mb-2 text-[11px] font-bold uppercase tracking-[0.16em] text-zinc-500">
                            {section.title}
                          </h3>
                          <div className="space-y-1.5">
                            {section.items.map((item) => (
                              <div key={item.label} className="flex items-center justify-between gap-4 text-[12.5px]">
                                <span className="min-w-0 truncate text-zinc-500">{item.label}</span>
                                <span className="shrink-0 font-semibold tabular-nums text-zinc-100">{item.value}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
             </div>

          </div>

        </div>

      </div>
    </div>
  );
}
