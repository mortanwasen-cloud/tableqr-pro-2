"use client";

import { Bell, Menu as MenuIcon, User, ShieldCheck } from "lucide-react";

interface TopBarProps {
  onToggleSidebar?: () => void;
}

export function TopBar({ onToggleSidebar }: TopBarProps) {
  return (
    <header className="h-16 bg-[#0A0B0E] border-b-2 border-[#262B38] flex items-center justify-between px-4 md:px-6 shrink-0 shadow-md">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onToggleSidebar}
          className="btn-3d-surface p-2 rounded-lg text-[#8E96A8] hover:text-white md:hidden"
          title="Open Menu"
        >
          <MenuIcon className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-2">
          <span className="text-sm font-extrabold uppercase tracking-tight text-[#F5F6FA] font-display">
            The Brutalist Bistro Command
          </span>
          <span className="hidden sm:inline-block px-2 py-0.5 rounded bg-[#00E599]/10 text-[#00E599] border border-[#00E599]/30 text-[10px] font-mono font-bold">
            HQ SYNC
          </span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {/* Notification Bell */}
        <button
          type="button"
          className="btn-3d-surface relative p-2 rounded-lg text-[#8E96A8] hover:text-white"
        >
          <Bell className="w-4 h-4" />
          <span className="absolute top-1 right-1 w-2 h-2 bg-[#FF4F00] rounded-full animate-ping" />
        </button>

        {/* Profile Capsule */}
        <div className="flex items-center gap-2.5 bg-[#14171F] border border-[#262B38] px-3 py-1.5 rounded-xl shadow-[2px_2px_0px_#000]">
          <div className="w-7 h-7 rounded-lg bg-[#FFD700] text-black font-extrabold flex items-center justify-center text-xs border border-black shadow-[1px_1px_0px_#000]">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <div className="flex flex-col text-left">
            <span className="text-xs font-mono font-bold leading-tight text-white">Owner Admin</span>
            <span className="text-[10px] font-mono text-[#00E599] font-semibold">Verified Station</span>
          </div>
        </div>
      </div>
    </header>
  );
}
