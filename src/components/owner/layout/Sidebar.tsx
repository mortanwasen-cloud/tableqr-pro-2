"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, ShoppingBag, UtensilsCrossed, QrCode, Utensils, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export function Sidebar({ isOpen = false, onClose }: SidebarProps) {
  const pathname = usePathname();

  const links = [
    { href: "/dashboard", label: "Executive Intelligence", icon: LayoutDashboard },
    { href: "/dashboard/orders", label: "Kitchen Live HUD", icon: ShoppingBag, badge: "LIVE" },
    { href: "/dashboard/menu", label: "Menu & Stock Catalog", icon: UtensilsCrossed },
    { href: "/dashboard/tables", label: "QR Tables & Cryptography", icon: QrCode },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm md:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={cn(
          "w-72 bg-[#0A0B0E] border-r-2 border-[#262B38] flex flex-col z-50 transition-transform duration-200 shrink-0",
          "fixed inset-y-0 left-0 md:static md:translate-x-0",
          isOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full md:translate-x-0"
        )}
      >
        {/* Brand Header */}
        <div className="p-5 h-18 flex items-center justify-between border-b-2 border-[#262B38] bg-[#14171F]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#FF4F00] text-white flex items-center justify-center border-2 border-black shadow-[2px_2px_0px_#000]">
              <Utensils className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base font-extrabold tracking-tight text-white uppercase font-display">
                TableQR Pro
              </h1>
              <span className="text-[10px] font-mono text-[#00E599] font-bold flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#00E599] animate-pulse" />
                <span>BISTRO DISPATCH</span>
              </span>
            </div>
          </div>

          {/* Close button on mobile */}
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg border border-[#262B38] text-[#8E96A8] hover:text-white md:hidden"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-6 space-y-2 overflow-y-auto">
          {links.map((link) => {
            const Icon = link.icon;
            const isActive =
              pathname === link.href ||
              (pathname.startsWith(link.href) && link.href !== "/dashboard");
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={onClose}
                className={cn(
                  "flex items-center justify-between px-3.5 py-3 rounded-xl transition-all font-mono text-xs font-bold uppercase",
                  isActive
                    ? "btn-3d-ember shadow-[3px_3px_0px_#000]"
                    : "text-[#8E96A8] hover:text-white hover:bg-[#14171F] border border-transparent hover:border-[#262B38]"
                )}
              >
                <div className="flex items-center gap-3">
                  <Icon className="w-4 h-4" />
                  <span>{link.label}</span>
                </div>
                {link.badge && (
                  <span
                    className={cn(
                      "px-1.5 py-0.5 rounded text-[9px] font-extrabold border",
                      isActive
                        ? "bg-black text-[#FFD700] border-black"
                        : "bg-[#FF4F00]/20 text-[#FF4F00] border-[#FF4F00]/40"
                    )}
                  >
                    {link.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t-2 border-[#262B38] bg-[#14171F] flex items-center justify-between text-[11px] font-mono text-[#8E96A8]">
          <span>v2.4.0-PRO</span>
          <span className="text-[#00E599] font-bold">🟢 ONLINE</span>
        </div>
      </aside>
    </>
  );
}
