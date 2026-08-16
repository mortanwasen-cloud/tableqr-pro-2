import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface KpiCardProps {
  title: string;
  value: string;
  icon: LucideIcon;
  trend?: string;
  trendUp?: boolean;
  accentColor?: string;
}

export function KpiCard({ title, value, icon: Icon, trend, trendUp, accentColor = "#FF4F00" }: KpiCardProps) {
  return (
    <div className="bento-card p-5 shadow-[3px_3px_0px_#000] flex flex-col justify-between gap-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#8E96A8]">{title}</span>
        <div className="w-8 h-8 rounded-lg bg-[#0A0B0E] border border-[#262B38] flex items-center justify-center shadow-[1px_1px_0px_#000]">
          <Icon className="w-4 h-4 text-[#FF4F00]" />
        </div>
      </div>
      <div>
        <h3 className="text-2xl font-mono font-extrabold tracking-tight text-white">{value}</h3>
        {trend && (
          <p className={cn("text-xs mt-1 font-mono font-bold flex items-center gap-1", trendUp ? "text-[#00E599]" : "text-[#FF3B30]")}>
            <span>{trendUp ? "▲" : "▼"}</span>
            <span>{trend}</span>
          </p>
        )}
      </div>
    </div>
  );
}
