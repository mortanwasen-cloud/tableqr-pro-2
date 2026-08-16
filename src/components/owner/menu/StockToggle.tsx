"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { Check, X, Loader2 } from "lucide-react";

interface StockToggleProps {
  itemId: string;
  isAvailable: boolean;
  onToggle: (itemId: string, nextAvailable: boolean) => Promise<void>;
  disabled?: boolean;
}

export function StockToggle({
  itemId,
  isAvailable,
  onToggle,
  disabled = false,
}: StockToggleProps) {
  const [loading, setLoading] = useState(false);

  const handleClick = async () => {
    if (loading || disabled) return;
    try {
      setLoading(true);
      await onToggle(itemId, !isAvailable);
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={loading || disabled}
      title={isAvailable ? "Item is in stock. Click to mark Sold Out." : "Item is sold out. Click to mark In Stock."}
      className={cn(
        "relative inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 cursor-pointer select-none",
        isAvailable
          ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/25"
          : "bg-red-500/15 text-red-400 border border-red-500/30 hover:bg-red-500/25",
        (loading || disabled) && "opacity-60 cursor-not-allowed"
      )}
    >
      {loading ? (
        <Loader2 className="w-3.5 h-3.5 animate-spin" />
      ) : isAvailable ? (
        <Check className="w-3.5 h-3.5" />
      ) : (
        <X className="w-3.5 h-3.5" />
      )}
      <span>{isAvailable ? "In Stock" : "Sold Out"}</span>
    </button>
  );
}
