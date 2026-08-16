import { Lock, Utensils } from "lucide-react";

export function TableBanner({ tableNum }: { tableNum: string }) {
  return (
    <header className="w-full bg-[#0A0B0E] border-b-2 border-[#262B38] px-4 py-3 sticky top-0 z-30 shadow-md">
      <div className="max-w-4xl mx-auto flex items-center justify-between">
        {/* Restaurant Identity */}
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-[#FF4F00] text-black flex items-center justify-center font-extrabold border border-black shadow-[2px_2px_0px_#000]">
            <Utensils className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-base font-extrabold tracking-tight text-[#F5F6FA] uppercase flex items-center gap-2">
              The Brutalist Bistro
            </h1>
            <div className="flex items-center gap-1.5 text-[11px] text-[#00E599] font-mono">
              <span className="w-2 h-2 rounded-full bg-[#00E599] animate-pulse" />
              <span>Kitchen Live • Open</span>
            </div>
          </div>
        </div>

        {/* Cryptographic Table Anchor Badge */}
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#14171F] border border-[#FFD700]/40 text-[#FFD700] text-xs font-mono font-bold shadow-[2px_2px_0px_#000]">
          <Lock className="w-3.5 h-3.5 text-[#FFD700]" />
          <span>TABLE {tableNum.toUpperCase()}</span>
        </div>
      </div>
    </header>
  );
}
