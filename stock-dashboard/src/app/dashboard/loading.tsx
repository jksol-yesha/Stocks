import { BarChart3, Loader2 } from 'lucide-react';

export default function DashboardLoading() {
  return (
    <div className="flex h-screen flex-col overflow-hidden bg-[#0e1117] text-zinc-300 font-sans tracking-tight">
      <header className="flex h-[56px] items-center justify-between border-b border-white/5 bg-[#14161b] px-6 shrink-0 z-10">
        <div className="flex items-center gap-3">
          <BarChart3 className="h-6 w-6 text-yellow-400 stroke-[2.5]" />
          <span className="text-xl font-extrabold tracking-tight text-white">Signalist</span>
        </div>
      </header>
      <main className="flex-1 w-full h-[calc(100vh-56px)] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
          <span className="text-sm font-semibold tracking-wide text-zinc-400 animate-pulse uppercase">Fetching Live Market Data...</span>
        </div>
      </main>
    </div>
  );
}
