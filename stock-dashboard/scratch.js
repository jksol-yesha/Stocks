const yahooFinance = require('yahoo-finance2').default;
async function test() {
  const data = await yahooFinance.chart('^NSEI', { period1: '2023-01-01', interval: '1d' });
  console.log("Quotes length:", data.quotes.length);
  console.log("Sample:", data.quotes[0]);
}
test();
