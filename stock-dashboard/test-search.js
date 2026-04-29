const yahooFinance = require('yahoo-finance2').default || require('yahoo-finance2');
(async () => {
  const res = await yahooFinance.search('Zomato');
  console.log(JSON.stringify(res.quotes.slice(0, 3), null, 2));
})();
