const yahooFinance = require('yahoo-finance2').default || require('yahoo-finance2');
(async () => {
  const q = await yahooFinance.quote('ITC.NS');
  console.log(JSON.stringify({
     name: q.shortName,
     exchange: q.exchange,
     price: q.regularMarketPrice,
     change: q.regularMarketChange,
     changePct: q.regularMarketChangePercent,
     eps: q.epsTrailingTwelveMonths,
     marketCap: q.marketCap,
     pe: q.trailingPE
  }));
})();
