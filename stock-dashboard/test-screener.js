const yahooFinance = require('yahoo-finance2').default;
async function test() {
  try {
    const result = await yahooFinance.screener({ scrIds: 'day_gainers' }, { count: 10 });
    console.log(result.quotes.map(q => q.symbol));
  } catch(e) {
    console.log(e);
  }
}
test();
