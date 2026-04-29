export function toTVSymbol(yahooSymbol: string): string {
  if (!yahooSymbol) return 'NASDAQ:AAPL';

  // Explicit global index mappings perfectly structurally configured
  const indexMap: Record<string, string> = {
    '^NSEI': 'NSE:NIFTY',
    '^BSESN': 'BSE:SENSEX',
    '^NSEBANK': 'NSE:BANKNIFTY',
    '^CNXAUTO': 'NSE:CNXAUTO',
    '^CNXIT': 'NSE:CNXIT'
  };

  if (indexMap[yahooSymbol]) return indexMap[yahooSymbol];

  // Regex string interpolation converting structural geographic domains
  if (yahooSymbol.endsWith('.NS')) return 'NSE:' + yahooSymbol.replace('.NS', '');
  if (yahooSymbol.endsWith('.BO')) return 'BSE:' + yahooSymbol.replace('.BO', '');

  // Default fallback globally gracefully returning the raw string
  return yahooSymbol;
}
