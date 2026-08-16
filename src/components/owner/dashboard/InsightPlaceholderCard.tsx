import { Sparkles, BrainCircuit } from "lucide-react";

export function InsightPlaceholderCard() {
  return (
    <div className="bento-card p-6 col-span-1 border-2 border-[#FFD700]/50 shadow-[4px_4px_0px_#000] flex flex-col justify-between">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2 text-[#FFD700]">
          <BrainCircuit className="w-5 h-5" />
          <h3 className="text-xs font-mono font-bold uppercase tracking-wider">AI Intelligence</h3>
        </div>
        <span className="px-2 py-0.5 rounded bg-[#FFD700]/10 text-[#FFD700] text-[10px] font-mono font-bold border border-[#FFD700]/30">
          PRO ENGINE
        </span>
      </div>

      <div className="flex-1 flex flex-col justify-center text-center p-4 bg-[#0A0B0E] rounded-xl border border-[#262B38] my-2">
        <Sparkles className="w-6 h-6 text-[#FFD700] mx-auto mb-2" />
        <p className="text-xs text-[#8E96A8] leading-relaxed">
          Dynamic pricing recommendation: Peak dinner volume expected between 8:00 PM – 10:00 PM. High demand on <strong className="text-white">Smoked Butter Chicken</strong>.
        </p>
      </div>

      <div className="text-[10px] font-mono text-[#8E96A8] text-right">
        Auto-calibrated • Live
      </div>
    </div>
  );
}
