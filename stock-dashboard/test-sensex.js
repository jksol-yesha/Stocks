const yahooFinance = require('yahoo-finance2').default;
yahooFinance.quote('^BSESN').then(q => console.log(q)).catch(e => console.log(e));
