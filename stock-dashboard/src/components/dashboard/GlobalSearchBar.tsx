'use client';

import { useState, useEffect, useRef } from 'react';
import { Search, Loader2 } from 'lucide-react';
import Link from 'next/link';

interface SearchResult {
  symbol: string;
  name: string;
  exchange: string;
  type: string;
}

export function GlobalSearchBar() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);

  // Close dropdown firmly when natively clicking physically logically anywhere else!
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Structural dynamic debounce mapping
  useEffect(() => {
    const fetchSearch = async () => {
      if (query.length < 2) {
        setResults([]);
        return;
      }
      setIsLoading(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
        const data = await res.json();
        setResults(data.results || []);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };

    const timer = setTimeout(() => {
      if (query) fetchSearch();
    }, 400);

    return () => clearTimeout(timer);
  }, [query]);

  return (
    <div className="relative" ref={containerRef}>
      
      {/* Absolute Header Interception Form Layer */}
      <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full transition-all duration-200 border ${isOpen ? 'bg-[#0a0c10] border-emerald-500/50 w-[240px]' : 'bg-transparent border-transparent hover:bg-white/5 w-[140px] xl:w-[200px]'}`}>
         <Search className="w-4 h-4 text-zinc-400 shrink-0" />
         <input 
           type="text" 
           placeholder="Search symbol..." 
           className="bg-transparent border-none outline-none text-[13px] text-zinc-100 placeholder:text-zinc-500 w-full"
           value={query}
           onChange={(e) => {
             setQuery(e.target.value);
             setIsOpen(true);
           }}
           onFocus={() => setIsOpen(true)}
         />
         {isLoading && <Loader2 className="w-3.5 h-3.5 text-zinc-400 animate-spin shrink-0 absolute right-3" />}
      </div>

      {/* Floating Dropdown Suggestion Intercept */}
      {isOpen && query.length >= 2 && (
        <div className="absolute top-[120%] left-0 w-[300px] bg-[#14161b] border border-white/10 rounded-lg shadow-2xl overflow-hidden z-50 flex flex-col">
           {results.length === 0 && !isLoading && (
             <div className="p-4 text-center text-xs text-zinc-500">No matching equities found</div>
           )}
           {results.map((r, i) => (
             <Link 
               href={`/stock/${r.symbol}`} 
               key={i} 
               onClick={() => {
                 setIsOpen(false);
                 setQuery('');
               }}
               className="flex flex-col px-4 py-2 border-b border-white/[0.03] hover:bg-white/[0.04] transition cursor-pointer"
             >
               <div className="flex justify-between items-center">
                 <span className="font-bold text-emerald-400 text-[13px] uppercase">{r.symbol}</span>
                 <span className="text-[10px] bg-white/10 text-zinc-300 px-1.5 py-0.5 rounded uppercase">{r.exchange}</span>
               </div>
               <span className="text-[11px] text-zinc-400 truncate mt-0.5">{r.name}</span>
             </Link>
           ))}
        </div>
      )}

    </div>
  );
}
