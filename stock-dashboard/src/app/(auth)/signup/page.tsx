'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { BarChart3, Star, TrendingUp, TrendingDown, LayoutDashboard, Search, List, Newspaper } from 'lucide-react';

const signupSchema = z.object({
  fullName: z.string().min(1, { message: 'Full name is required' }),
  email: z.string().email({ message: 'Invalid email address' }),
  password: z.string().min(8, { message: 'Password must be at least 8 characters' }),
});

type SignupFormValues = z.infer<typeof signupSchema>;

export default function SignupPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignupFormValues>({
    resolver: zodResolver(signupSchema),
  });

  const onSubmit = async (data: SignupFormValues) => {
    setError(null);
    try {
      const response = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ fullName: data.fullName, email: data.email, password: data.password }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || 'Failed to sign up');
      }

      router.push('/login');
      router.refresh();
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div className="flex h-screen overflow-hidden bg-[#0a0a0a] text-white selection:bg-yellow-500/30 font-sans" style={{ fontFamily: 'system-ui, -apple-system, sans-serif' }}>
      
      {/* Left Column - Form */}
      <div className="flex h-full w-full flex-col justify-center overflow-y-auto px-8 sm:px-16 lg:w-[42%] xl:px-24">
        <div className="mx-auto w-full max-w-[420px] space-y-8">
          
          {/* Logo & Header */}
          <div className="space-y-6">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-md bg-transparent">
                <BarChart3 className="h-6 w-6 text-yellow-400 stroke-[2.5]" />
              </div>
              <span className="text-xl font-semibold tracking-tight text-white">Signalist</span>
            </div>
            <h1 className="text-3xl font-semibold tracking-tight">Sign Up & Personalize</h1>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {error && (
              <div className="rounded-md bg-red-900/30 p-3 text-sm text-red-400 border border-red-900/50">
                {error}
              </div>
            )}
            
            <div className="space-y-5">
              <div className="space-y-2">
                <label htmlFor="fullName" className="text-sm font-medium text-zinc-400">Full Name</label>
                <input
                  id="fullName"
                  type="text"
                  placeholder="Adrian Hajdin"
                  {...register('fullName')}
                  disabled={isSubmitting}
                  className={`flex h-12 w-full rounded-md border bg-[#141414] px-4 py-2 text-sm text-zinc-100 placeholder:text-zinc-600 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-yellow-500/50 disabled:cursor-not-allowed disabled:opacity-50 transition-colors ${
                    errors.fullName ? 'border-red-500/50 focus-visible:ring-red-500/50' : 'border-zinc-800 focus-visible:border-yellow-500/50'
                  }`}
                />
                {errors.fullName && <p className="text-sm text-red-400">{errors.fullName.message}</p>}
              </div>
              
              <div className="space-y-2">
                <label htmlFor="email" className="text-sm font-medium text-zinc-400">Email</label>
                <input
                  id="email"
                  type="email"
                  placeholder="Enter your email"
                  {...register('email')}
                  disabled={isSubmitting}
                  className={`flex h-12 w-full rounded-md border bg-[#141414] px-4 py-2 text-sm text-zinc-100 placeholder:text-zinc-600 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-yellow-500/50 disabled:cursor-not-allowed disabled:opacity-50 transition-colors ${
                    errors.email ? 'border-red-500/50 focus-visible:ring-red-500/50' : 'border-zinc-800 focus-visible:border-yellow-500/50'
                  }`}
                />
                {errors.email && <p className="text-sm text-red-400">{errors.email.message}</p>}
              </div>
              
              <div className="space-y-2">
                <label htmlFor="password" className="text-sm font-medium text-zinc-400">Password</label>
                <input
                  id="password"
                  type="password"
                  placeholder="Enter a strong password"
                  {...register('password')}
                  disabled={isSubmitting}
                  className={`flex h-12 w-full rounded-md border bg-[#141414] px-4 py-2 text-sm text-zinc-100 placeholder:text-zinc-600 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-yellow-500/50 disabled:cursor-not-allowed disabled:opacity-50 transition-colors ${
                    errors.password ? 'border-red-500/50 focus-visible:ring-red-500/50' : 'border-zinc-800 focus-visible:border-yellow-500/50'
                  }`}
                />
                {errors.password && <p className="text-sm text-red-400">{errors.password.message}</p>}
              </div>
            </div>

            <button 
              type="submit" 
              disabled={isSubmitting}
              className="mt-8 flex h-12 w-full items-center justify-center rounded-md bg-yellow-400 px-4 py-2 text-sm font-bold text-black transition-colors hover:bg-yellow-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSubmitting ? 'Processing...' : 'Start Your Investing Journey'}
            </button>
            
            <div className="mt-8 text-center text-sm text-zinc-400">
              Already have an account?{' '}
              <Link href="/login" className="font-semibold text-white hover:text-yellow-400 transition-colors">
                Log In
              </Link>
            </div>
          </form>
        </div>
      </div>

      {/* Right Column - Decorative Showcase */}
      <div className="hidden lg:flex h-full w-[58%] flex-col justify-start overflow-hidden bg-[#121212] pt-[8vh] pb-0 pl-8 pr-0 xl:pl-12 relative">
        <div className="relative z-10 space-y-16 max-w-[1100px] w-full ml-auto">
          
          {/* Testimonial */}
          <div className="space-y-6 pr-8 xl:pr-12">
            <h2 className="text-2xl xl:text-3xl font-medium leading-[1.3] text-zinc-100">
              Signalist turned my watchlist into a winning list. The alerts are spot-on, and I feel more confident making moves in the market
            </h2>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-bold text-white">— Ethan R.</p>
                <p className="text-zinc-400 text-sm">Retail Investor</p>
              </div>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star key={i} className="h-4 w-4 fill-zinc-300 text-zinc-300" />
                ))}
              </div>
            </div>
          </div>

          {/* Dashboard Mockup Component */}
          <div className="rounded-tl-[20px] border-t border-l border-white/5 bg-[#0d0d0d] shadow-2xl relative overflow-hidden flex flex-col h-[750px] min-h-[750px]">
            
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/5 px-6 py-4 bg-[#0a0a0a]">
               <div className="flex items-center gap-2">
                 <div className="flex h-5 w-5 items-end justify-between gap-[2px]">
                   <div className="w-[4px] h-[60%] bg-blue-500 rounded-sm"></div>
                   <div className="w-[4px] h-[80%] bg-yellow-400 rounded-sm"></div>
                   <div className="w-[4px] h-[100%] bg-emerald-500 rounded-sm"></div>
                 </div>
                 <span className="text-sm font-semibold text-white tracking-wide">Signalist</span>
               </div>
               <div className="flex gap-5 text-[11px] text-zinc-400 font-medium tracking-wide">
                 <span className="text-white">Dashboard</span>
                 <span>Search</span>
                 <span>Watchlist</span>
                 <span>News</span>
               </div>
            </div>
            
            <div className="p-6 grid grid-cols-1 md:grid-cols-[1.8fr_1fr] gap-6 flex-1 overflow-hidden w-full h-full min-h-0">
              
              {/* === LEFT COLUMN === */}
              <div className="flex flex-col gap-6 h-full flex-1 min-h-0">
                
                {/* 1. Market Summary */}
                <div className="flex flex-col">
                  {/* Floating Title */}
                  <h3 className="text-[15px] font-semibold text-white mb-4 px-1">Market Summary</h3>
                  
                  {/* Fixed Height Box */}
                  <div className="rounded-2xl border border-white/5 bg-[#121212] p-5 shadow-sm flex flex-col justify-between h-[340px]">
                    <div className="flex justify-start mb-4">
                      <div className="flex bg-[#1a1a1a] p-1 rounded-md border border-white/[0.03] text-[10px] font-medium text-zinc-500 w-fit">
                        <span className="bg-[#2a2a2a] text-zinc-200 rounded px-3 py-1 shadow-sm">Indices</span>
                        <span className="px-3 py-1">Stocks</span>
                        <span className="px-3 py-1">Crypto</span>
                        <span className="px-3 py-1">Forex</span>
                        <span className="px-3 py-1">Bonds</span>
                        <span className="px-3 py-1">ETFs</span>
                      </div>
                    </div>
                    
                    {/* Fake Graph Area */}
                    <div className="flex-1 w-full relative min-h-0 mt-2 mb-2">
                       <svg className="absolute inset-0 h-full w-[calc(100%-35px)] overflow-visible" viewBox="0 0 400 100" preserveAspectRatio="none">
                         <defs>
                           <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                             <stop offset="0%" stopColor="rgba(16, 185, 129, 0.4)" />
                             <stop offset="100%" stopColor="rgba(16, 185, 129, 0)" />
                           </linearGradient>
                           <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                             <feGaussianBlur stdDeviation="2" result="blur" />
                             <feComposite in="SourceGraphic" in2="blur" operator="over" />
                           </filter>
                         </defs>
                         <path d="M0,75 L20,70 L35,80 L50,60 L70,50 L95,85 L120,40 L140,20 L160,50 L180,60 L195,40 L210,50 L230,25 L250,50 L260,40 L275,65 L290,45 L310,25 L330,45 L350,60 L370,40 L385,60 L400,20 L400,100 L0,100 Z" fill="url(#chartGradient)" />
                         <path d="M0,75 L20,70 L35,80 L50,60 L70,50 L95,85 L120,40 L140,20 L160,50 L180,60 L195,40 L210,50 L230,25 L250,50 L260,40 L275,65 L290,45 L310,25 L330,45 L350,60 L370,40 L385,60 L400,20" fill="none" stroke="#10b981" strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinejoin="round" strokeLinecap="round" filter="url(#glow)"/>
                       </svg>
                       <div className="absolute right-0 top-0 bottom-4 flex flex-col justify-between items-end text-[9px] text-zinc-500 font-medium">
                         <span>25,000</span>
                         <span>24,500</span>
                         <span>24,000</span>
                         <span>23,500</span>
                       </div>
                    </div>
  
                    <div className="flex justify-between items-center text-[9px] text-zinc-500 mb-6 pr-[35px]">
                      <span>1m</span><span>5m</span><span>15m</span><span>30m</span><span>1h</span><span>2h</span><span>4h</span><span>D</span><span>W</span><span>M</span>
                    </div>
                    
                    <div className="grid grid-cols-3 gap-4">
                      {[
                        { symbol: 'NIFTY 50', id: '50', idColor: 'bg-red-500/20 text-red-500', price: '₹24,834.85', change: '+1.2%' },
                        { symbol: 'SENSEX', id: '30', idColor: 'bg-blue-500/20 text-blue-400', price: '₹81,332.72', change: '+1.1%' },
                        { symbol: 'BANK NIFTY', id: '12', idColor: 'bg-emerald-500/20 text-emerald-400', price: '₹51,248.30', change: '+1.5%' }
                      ].map((item) => (
                        <div key={item.symbol} className="bg-[#0f0f12] rounded-xl border border-white/[0.05] p-3 shadow-sm">
                          <div className="flex justify-between items-start mb-2">
                            <span className="text-[11px] text-zinc-400 font-medium">{item.symbol}</span>
                            <span className={`${item.idColor} text-[9px] px-1.5 py-0.5 rounded`}>{item.id}</span>
                          </div>
                          <div className="flex items-baseline gap-2">
                            <span className="text-[14px] font-semibold text-white">{item.price}</span>
                            <span className="text-emerald-500 font-medium text-[10px]">{item.change}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* 2. Top Stocks */}
                <div className="flex flex-col flex-1 min-h-0">
                  <div className="flex items-center justify-between mb-4 px-1">
                    <h3 className="text-[15px] font-semibold text-white">Today's Top Stocks</h3>
                    <span className="text-[11px] text-zinc-400 font-medium cursor-pointer hover:text-white">View all</span>
                  </div>
                  <div className="rounded-2xl border border-white/5 bg-[#121212] overflow-auto relative flex-1">
                    <table className="w-full text-left text-[11px] h-full">
                      <thead className="text-zinc-500 border-b border-white/5 bg-[#0a0a0a] sticky top-0">
                        <tr>
                          <th className="py-3 px-5 font-medium whitespace-nowrap">Company</th>
                          <th className="py-3 px-3 font-medium whitespace-nowrap">Symbol</th>
                          <th className="py-3 px-3 font-medium whitespace-nowrap">Price</th>
                          <th className="py-3 px-3 font-medium whitespace-nowrap">Change</th>
                          <th className="py-3 px-3 font-medium whitespace-nowrap">Market Cap</th>
                          <th className="py-3 px-5 font-medium whitespace-nowrap">P/E Ratio</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5 text-zinc-300">
                        {[
                          { name: 'Reliance Ind', sym: 'RELIANCE', prc: '₹2,945.20', chg: '+1.8%', mcap: '₹19.9T', pe: '28.5', clr: 'text-emerald-500' },
                          { name: 'Tata Consult', sym: 'TCS', prc: '₹4,120.55', chg: '-0.4%', mcap: '₹14.9T', pe: '31.2', clr: 'text-red-500' },
                          { name: 'HDFC Bank', sym: 'HDFCBANK', prc: '₹1,580.40', chg: '+2.1%', mcap: '₹12.0T', pe: '17.4', clr: 'text-emerald-500' },
                          { name: 'Infosys', sym: 'INFY', prc: '₹1,475.10', chg: '+1.2%', mcap: '₹6.1T', pe: '24.1', clr: 'text-emerald-500' },
                          { name: 'ICICI Bank', sym: 'ICICIBANK', prc: '₹1,080.20', chg: '+0.8%', mcap: '₹7.5T', pe: '18.2', clr: 'text-emerald-500' },
                          { name: 'Bharti Airtel', sym: 'BHARTIARTL', prc: '₹1,245.80', chg: '-1.1%', mcap: '₹7.2T', pe: '54.3', clr: 'text-red-500' },
                          { name: 'State Bank', sym: 'SBIN', prc: '₹760.45', chg: '+2.4%', mcap: '₹6.8T', pe: '10.5', clr: 'text-emerald-500' },
                        ].map((s) => (
                          <tr key={s.sym} className="hover:bg-white/[0.02] transition-colors">
                            <td className="py-3 px-5 text-zinc-100">{s.name}</td>
                            <td className="py-3 px-3">{s.sym}</td>
                            <td className="py-3 px-3">{s.prc}</td>
                            <td className={`py-3 px-3 font-medium ${s.clr}`}>{s.chg}</td>
                            <td className="py-3 px-3">{s.mcap}</td>
                            <td className="py-3 px-5">{s.pe}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

              </div>

              {/* === RIGHT COLUMN === */}
              <div className="flex flex-col gap-6 h-full flex-1 min-h-0">
                
                {/* 1. Watchlist */}
                <div className="flex flex-col">
                  <h3 className="text-[15px] font-semibold text-white mb-4 px-1">Your Watchlist</h3>
                  <div className="flex flex-col gap-4 h-[340px]">
                    {[
                      { name: 'Reliance Ind.', sym: 'RELIANCE', prc: '₹2,945.20', extra: '28.3 (+1.4%)', bg: 'bg-blue-600', char: 'R' },
                      { name: 'ITC Ltd.', sym: 'ITC', prc: '₹430.25', extra: '43.1 (-0.2%)', bg: 'bg-emerald-600', char: 'I' },
                    ].map(item => (
                      <div key={item.sym} className="bg-[#121212] rounded-2xl border border-white/5 p-4 shadow-sm group hover:border-white/10 transition flex-1 flex flex-col justify-between">
                        <div className="flex justify-between items-start w-full">
                          <div className={`h-8 w-8 rounded ${item.bg} flex items-center justify-center font-bold text-sm text-white shadow`}>
                            {item.char}
                          </div>
                          <Star className="h-[14px] w-[14px] text-zinc-500 cursor-pointer group-hover:text-yellow-400 transition mt-1 mr-1" />
                        </div>
                        <div className="flex flex-col">
                          <p className="text-[11px] text-zinc-400 mb-1">{item.name}</p>
                          <p className="text-[16px] font-semibold text-white mb-0.5 tracking-tight">{item.prc}</p>
                          <p className="text-[10px] text-emerald-500 font-medium">
                            {item.extra}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 2. News */}
                <div className="flex flex-col flex-1 min-h-0">
                  <h3 className="text-[15px] font-semibold text-white mb-4 px-1">Today's Financial News</h3>
                  <div className="rounded-l-2xl border-y border-l border-white/5 bg-[#121212] p-5 pr-0 -mr-6 shadow-sm overflow-hidden relative flex-1">
                    <div className="flex gap-2 mb-5">
                       <span className="bg-[#2a2a2a] text-zinc-200 rounded px-3 py-1.5 text-[10px] border border-white/5 whitespace-nowrap">Top stories</span>
                       <span className="bg-transparent text-zinc-400 border border-white/5 rounded px-3 py-1.5 text-[10px] whitespace-nowrap">Local market</span>
                    </div>
                    {/* The w-[120%] internal wrapper forces the natural text-wrap calculation to happen past the physical bounds of the clipping mask. This guarantees both Line 1 and Line 2 will mathematically strike the absolute right boundary and get bisected mid-letter, satisfying the exact edge-bleed requirement without false empty space. */}
                    <div className="space-y-5 w-[120%]">
                      <div className="border-b border-white/5 pb-5">
                        <p className="text-[10px] text-zinc-500 mb-1.5 font-medium whitespace-nowrap">Moneycontrol • 37 minutes ago</p>
                        <p className="text-[12px] font-medium text-zinc-200 leading-[1.5]">Exclusive | Indian Markets Rally as RBI Hints at Possible Rate Cuts Next Quarter Driving Major Growth Indices</p>
                      </div>
                      <div className="border-b border-white/5 pb-5">
                        <p className="text-[10px] text-zinc-500 mb-1.5 font-medium whitespace-nowrap">Economic Times • 1 hour ago</p>
                        <p className="text-[12px] font-medium text-zinc-200 leading-[1.5]">Reliance Jio Files for $10B IPO Completing Largest Corporate Offering in Indian Market History Marking a New Era</p>
                      </div>
                    </div>
                  </div>
                </div>

              </div>

            </div>
          </div>
          
        </div>
      </div>

    </div>
  );
}
