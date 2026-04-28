import YahooFinance from 'yahoo-finance2';

async function main() {
  const yf = new YahooFinance();
  try {
    const raw = await yf._fetch('https://query2.finance.yahoo.com/v1/finance/trending/US');
    console.log("US Symbols:", JSON.stringify(raw.finance).slice(0, 500));
  } catch(e) {
    console.log(e);
  }
}
main();
