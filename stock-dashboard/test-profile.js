const YahooFinance = require('yahoo-finance2').default || require('yahoo-finance2');
const yahooFinance = new YahooFinance();
(async () => {
  try {
     const data = await yahooFinance.quoteSummary('ITC.NS', { modules: ['assetProfile', 'financialData', 'defaultKeyStatistics'] });
     console.log((data.assetProfile.longBusinessSummary || '').substring(0, 50));
     console.log("PE:", data.defaultKeyStatistics.trailingPE);
     console.log("Margins:", data.financialData.profitMargins);
  } catch(e) {
     console.log(e);
  }
})();
