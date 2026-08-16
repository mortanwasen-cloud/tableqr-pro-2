"use client";

import { useState } from "react";
import { Sidebar } from "@/components/owner/layout/Sidebar";
import { TopBar } from "@/components/owner/layout/TopBar";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen bg-[#0A0B0E] text-[#F5F6FA] overflow-hidden">
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <TopBar onToggleSidebar={() => setIsSidebarOpen((prev) => !prev)} />
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 bg-[#0A0B0E]">
          {children}
        </main>
      </div>
    </div>
  );
}
