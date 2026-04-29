export interface IndexConstituentRaw {
  symbol: string;
  companyName: string;
  sector: string;
  weightage: number;
}

export interface IndexProvider {
  getConstituents(indexCode: string): Promise<IndexConstituentRaw[]>;
}

// Hardcoded fallback data in case external providers fail
const NIFTY50_FALLBACK: IndexConstituentRaw[] = [
  { symbol: 'HDFCBANK.NS', companyName: 'HDFC Bank', sector: 'Banking & Financials', weightage: 13.5 },
  { symbol: 'RELIANCE.NS', companyName: 'Reliance Industries', sector: 'Energy & Oil', weightage: 10.4 },
  { symbol: 'ICICIBANK.NS', companyName: 'ICICI Bank', sector: 'Banking & Financials', weightage: 7.9 },
  { symbol: 'INFY.NS', companyName: 'Infosys', sector: 'IT Sector', weightage: 5.9 },
  { symbol: 'TCS.NS', companyName: 'TCS', sector: 'IT Sector', weightage: 4.2 },
  { symbol: 'ITC.NS', companyName: 'ITC', sector: 'FMCG (Consumer Goods)', weightage: 4.1 },
  { symbol: 'LT.NS', companyName: 'Larsen & Toubro', sector: 'Infrastructure & Cement', weightage: 3.5 },
  { symbol: 'AXISBANK.NS', companyName: 'Axis Bank', sector: 'Banking & Financials', weightage: 3.3 },
  { symbol: 'KOTAKBANK.NS', companyName: 'Kotak Bank', sector: 'Banking & Financials', weightage: 3.1 },
  { symbol: 'SBIN.NS', companyName: 'State Bank of India', sector: 'Banking & Financials', weightage: 2.8 },
  { symbol: 'BHARTIARTL.NS', companyName: 'Bharti Airtel', sector: 'Telecom & Others', weightage: 2.7 },
  { symbol: 'HINDUNILVR.NS', companyName: 'Hindustan Unilever', sector: 'FMCG (Consumer Goods)', weightage: 2.5 },
  { symbol: 'BAJFINANCE.NS', companyName: 'Bajaj Finance', sector: 'Banking & Financials', weightage: 2.1 },
  { symbol: 'MARUTI.NS', companyName: 'Maruti Suzuki', sector: 'Auto Sector', weightage: 1.7 },
  { symbol: 'M&M.NS', companyName: 'Mahindra & Mahindra', sector: 'Auto Sector', weightage: 1.6 },
  { symbol: 'ASIANPAINT.NS', companyName: 'Asian Paints', sector: 'Telecom & Others', weightage: 1.5 },
  { symbol: 'HCLTECH.NS', companyName: 'HCL Technologies', sector: 'IT Sector', weightage: 1.5 },
  { symbol: 'SUNPHARMA.NS', companyName: 'Sun Pharma', sector: 'Pharma & Healthcare', weightage: 1.4 },
  { symbol: 'TITAN.NS', companyName: 'Titan Company', sector: 'Telecom & Others', weightage: 1.3 },
  { symbol: 'TATAMOTORS.NS', companyName: 'Tata Motors', sector: 'Auto Sector', weightage: 1.3 },
  { symbol: 'ULTRACEMCO.NS', companyName: 'UltraTech Cement', sector: 'Infrastructure & Cement', weightage: 1.1 },
  { symbol: 'TATASTEEL.NS', companyName: 'Tata Steel', sector: 'Telecom & Others', weightage: 1.1 },
  { symbol: 'NTPC.NS', companyName: 'NTPC', sector: 'Telecom & Others', weightage: 1.1 },
  { symbol: 'POWERGRID.NS', companyName: 'Power Grid', sector: 'Telecom & Others', weightage: 1.0 },
  { symbol: 'BAJAJFINSV.NS', companyName: 'Bajaj Finserv', sector: 'Banking & Financials', weightage: 0.9 },
  { symbol: 'INDUSINDBK.NS', companyName: 'IndusInd Bank', sector: 'Banking & Financials', weightage: 0.9 },
  { symbol: 'NESTLEIND.NS', companyName: 'Nestlé India', sector: 'FMCG (Consumer Goods)', weightage: 0.9 },
  { symbol: 'TECHM.NS', companyName: 'Tech Mahindra', sector: 'IT Sector', weightage: 0.8 },
  { symbol: 'WIPRO.NS', companyName: 'Wipro', sector: 'IT Sector', weightage: 0.8 },
  { symbol: 'GRASIM.NS', companyName: 'Grasim Industries', sector: 'Infrastructure & Cement', weightage: 0.8 },
  { symbol: 'ADANIENT.NS', companyName: 'Adani Enterprises', sector: 'Telecom & Others', weightage: 0.8 },
  { symbol: 'ADANIPORTS.NS', companyName: 'Adani Ports', sector: 'Telecom & Others', weightage: 0.7 },
  { symbol: 'HINDALCO.NS', companyName: 'Hindalco', sector: 'Telecom & Others', weightage: 0.7 },
  { symbol: 'JSWSTEEL.NS', companyName: 'JSW Steel', sector: 'Telecom & Others', weightage: 0.7 },
  { symbol: 'SBILIFE.NS', companyName: 'SBI Life', sector: 'Banking & Financials', weightage: 0.6 },
  { symbol: 'HDFCLIFE.NS', companyName: 'HDFC Life', sector: 'Banking & Financials', weightage: 0.6 },
  { symbol: 'DRREDDY.NS', companyName: 'Dr. Reddy’s Labs', sector: 'Pharma & Healthcare', weightage: 0.6 },
  { symbol: 'BRITANNIA.NS', companyName: 'Britannia', sector: 'FMCG (Consumer Goods)', weightage: 0.6 },
  { symbol: 'TATACONSUM.NS', companyName: 'Tata Consumer', sector: 'FMCG (Consumer Goods)', weightage: 0.6 },
  { symbol: 'COALINDIA.NS', companyName: 'Coal India', sector: 'Telecom & Others', weightage: 0.5 },
  { symbol: 'APOLLOHOSP.NS', companyName: 'Apollo Hospitals', sector: 'Pharma & Healthcare', weightage: 0.5 },
  { symbol: 'BAJAJ-AUTO.NS', companyName: 'Bajaj Auto', sector: 'Auto Sector', weightage: 0.5 },
  { symbol: 'EICHERMOT.NS', companyName: 'Eicher Motors', sector: 'Auto Sector', weightage: 0.5 },
  { symbol: 'HEROMOTOCO.NS', companyName: 'Hero MotoCorp', sector: 'Auto Sector', weightage: 0.5 },
  { symbol: 'DIVISLAB.NS', companyName: 'Divi’s Labs', sector: 'Telecom & Others', weightage: 0.5 },
  { symbol: 'CIPLA.NS', companyName: 'Cipla', sector: 'Pharma & Healthcare', weightage: 0.5 },
  { symbol: 'ONGC.NS', companyName: 'ONGC', sector: 'Energy & Oil', weightage: 0.5 },
  { symbol: 'BPCL.NS', companyName: 'BPCL', sector: 'Energy & Oil', weightage: 0.4 },
  { symbol: 'UPL.NS', companyName: 'UPL', sector: 'Telecom & Others', weightage: 0.4 },
  { symbol: 'LTIM.NS', companyName: 'LTIMindtree', sector: 'IT Sector', weightage: 0.4 }
];

export class DefaultIndexProvider implements IndexProvider {
  async getConstituents(indexCode: string): Promise<IndexConstituentRaw[]> {
    // In a production environment, this would reach out to a 3rd party API (e.g. NSE CSV endpoint, or standard REST API)
    // For this boilerplate, since index reshuffles are infrequent and external CSV feeds are notoriously brittle/bot-blocked,
    // we use a resilient fallback approach simulating a parsed JSON response.
    
    if (indexCode === 'NIFTY50') {
      return NIFTY50_FALLBACK;
    }

    throw new Error(`Unsupported index code: ${indexCode}`);
  }
}
