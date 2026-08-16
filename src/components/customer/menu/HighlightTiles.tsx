import { Flame, Star, Gift } from "lucide-react";

export function HighlightTiles() {
  return (
    <section className="w-full overflow-x-auto pb-2 pt-4 px-4 scrollbar-none">
      <div className="flex gap-3 max-w-4xl mx-auto w-max">
        {/* Bento Highlight 1 */}
        <div className="w-64 p-3.5 rounded-xl bg-[#14171F] border border-[#262B38] border-l-4 border-l-[#FF4F00] shadow-[3px_3px_0px_#000] flex flex-col justify-between">
          <div className="flex items-center gap-2 mb-1.5 text-[#FF4F00]">
            <Flame className="w-4 h-4" />
            <span className="text-[11px] uppercase tracking-wider font-mono font-bold">Chef's Special</span>
          </div>
          <h3 className="font-bold text-sm text-[#F5F6FA] leading-snug">Smoked Truffle Butter Chicken</h3>
          <p className="text-[11px] text-[#8E96A8] mt-1">Slow-simmered 24hr in tomato makhani</p>
        </div>

        {/* Bento Highlight 2 */}
        <div className="w-64 p-3.5 rounded-xl bg-[#14171F] border border-[#262B38] border-l-4 border-l-[#FFD700] shadow-[3px_3px_0px_#000] flex flex-col justify-between">
          <div className="flex items-center gap-2 mb-1.5 text-[#FFD700]">
            <Star className="w-4 h-4" />
            <span className="text-[11px] uppercase tracking-wider font-mono font-bold">Tandoor Master</span>
          </div>
          <h3 className="font-bold text-sm text-[#F5F6FA] leading-snug">Tandoori Paneer Tikka</h3>
          <p className="text-[11px] text-[#8E96A8] mt-1">Char-grilled with spiced mint glaze</p>
        </div>

        {/* Bento Highlight 3 */}
        <div className="w-64 p-3.5 rounded-xl bg-[#14171F] border border-[#262B38] border-l-4 border-l-[#00E599] shadow-[3px_3px_0px_#000] flex flex-col justify-between">
          <div className="flex items-center gap-2 mb-1.5 text-[#00E599]">
            <Gift className="w-4 h-4" />
            <span className="text-[11px] uppercase tracking-wider font-mono font-bold">VIP Dining Perk</span>
          </div>
          <h3 className="font-bold text-sm text-[#F5F6FA] leading-snug">15% Feedback Voucher</h3>
          <p className="text-[11px] text-[#8E96A8] mt-1">Instant promo code upon order completion</p>
        </div>
      </div>
    </section>
  );
}
