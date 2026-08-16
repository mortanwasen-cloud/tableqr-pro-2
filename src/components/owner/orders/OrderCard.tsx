"use client";

import { useState, useEffect } from "react";
import { Clock, CheckCircle2, ChevronRight, XCircle, AlertCircle, Utensils, CreditCard, Banknote, ShieldAlert } from "lucide-react";
import { cn } from "@/lib/utils";

export interface OrderItemType {
  id: string;
  quantity: number;
  unitPrice: string | number;
  notes?: string | null;
  menuItem: {
    id: string;
    name: string;
    price: string | number;
  };
  variant?: {
    id: string;
    name: string;
    extraPrice: string | number;
  } | null;
}

export interface OrderType {
  id: string;
  tableId: string;
  table?: {
    id: string;
    tableNum: string;
  } | null;
  status: "pending" | "confirmed" | "preparing" | "ready" | "completed" | "cancelled";
  totalAmount: string | number;
  discount?: string | number;
  finalAmount: string | number;
  paymentMode?: string | null;
  specialNotes?: string | null;
  createdAt: string | Date;
  updatedAt: string | Date;
  items: OrderItemType[];
}

interface OrderCardProps {
  order: OrderType;
  onAdvanceStatus: (orderId: string, nextStatus: string) => Promise<void>;
  onCancelOrder: (orderId: string) => Promise<void>;
  isNew?: boolean;
}

export function OrderCard({
  order,
  onAdvanceStatus,
  onCancelOrder,
  isNew = false,
}: OrderCardProps) {
  const [isUpdating, setIsUpdating] = useState(false);
  const [elapsedText, setElapsedText] = useState("");
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);

  // Compute live elapsed time
  useEffect(() => {
    const updateElapsed = () => {
      const created = new Date(order.createdAt).getTime();
      const diffMinutes = Math.floor((Date.now() - created) / (1000 * 60));
      if (diffMinutes < 1) {
        setElapsedText("Just now");
      } else if (diffMinutes < 60) {
        setElapsedText(`${diffMinutes}m ago`);
      } else {
        const hours = Math.floor(diffMinutes / 60);
        const mins = diffMinutes % 60;
        setElapsedText(`${hours}h ${mins}m ago`);
      }
    };

    updateElapsed();
    const interval = setInterval(updateElapsed, 20000);
    return () => clearInterval(interval);
  }, [order.createdAt]);

  const getNextAction = (status: OrderType["status"]) => {
    switch (status) {
      case "pending":
        return { next: "confirmed", label: "Accept Order", icon: CheckCircle2, btnClass: "btn-3d-gold" };
      case "confirmed":
        return { next: "preparing", label: "Start Cooking", icon: Utensils, btnClass: "btn-3d-ember" };
      case "preparing":
        return { next: "ready", label: "Mark Ready", icon: ChevronRight, btnClass: "btn-3d-gold" };
      case "ready":
        return { next: "completed", label: "Serve / Complete", icon: CheckCircle2, btnClass: "bg-[#00E599] text-black font-extrabold border border-black shadow-[2px_2px_0px_#000]" };
      default:
        return null;
    }
  };

  const nextAction = getNextAction(order.status);

  const handleAdvance = async () => {
    if (!nextAction || isUpdating) return;
    try {
      setIsUpdating(true);
      await onAdvanceStatus(order.id, nextAction.next);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleCancel = async () => {
    if (isUpdating) return;
    try {
      setIsUpdating(true);
      await onCancelOrder(order.id);
      setShowCancelConfirm(false);
    } finally {
      setIsUpdating(false);
    }
  };

  const tableNumber = order.table?.tableNum || "T-?";
  const ticketShortId = `#TK-${order.id.slice(-5).toUpperCase()}`;

  return (
    <div
      className={cn(
        "bento-card p-4 shadow-[3px_3px_0px_#000] flex flex-col justify-between gap-3 transition-all duration-200 relative overflow-hidden",
        isNew && "border-2 border-[#FF4F00] shadow-[0_0_15px_rgba(255,79,0,0.3)] animate-pulse"
      )}
    >
      {/* Top Banner: Table Badge & Monospace Ticket */}
      <div className="flex justify-between items-start gap-2 border-b border-[#262B38] pb-2.5">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded bg-[#FFD700] text-black font-mono font-extrabold text-xs border border-black shadow-[1px_1px_0px_#000]">
              TABLE {tableNumber.toUpperCase()}
            </span>
            <span className="text-xs font-mono font-bold text-[#8E96A8]">
              {ticketShortId}
            </span>
          </div>

          <div className="flex items-center gap-2 mt-1.5 text-[11px] font-mono text-[#8E96A8]">
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3 text-[#FF4F00]" />
              {elapsedText}
            </span>
            <span>•</span>
            <span className="uppercase text-[#00E599] font-bold">
              {order.paymentMode || "CASH"}
            </span>
          </div>
        </div>

        <div>
          <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded uppercase bg-[#262B38] text-white border border-[#3A4154]">
            {order.status}
          </span>
        </div>
      </div>

      {/* Items Breakdown */}
      <div className="space-y-2 py-1">
        {order.items.map((item) => (
          <div key={item.id} className="text-xs">
            <div className="flex justify-between items-start text-[#F5F6FA] font-medium">
              <span className="flex items-start gap-2">
                <span className="font-mono font-extrabold text-[#FF4F00] bg-[#FF4F00]/10 px-1.5 py-0.2 rounded border border-[#FF4F00]/30">
                  {item.quantity}x
                </span>
                <span className="font-bold">{item.menuItem.name}</span>
              </span>
              <span className="text-[#8E96A8] font-mono">
                ₹{(Number(item.unitPrice) * item.quantity).toFixed(2)}
              </span>
            </div>

            {item.variant && (
              <div className="ml-7 text-[10px] font-mono text-[#FFD700]">
                ↳ {item.variant.name}
              </div>
            )}

            {/* Prominent Allergy / Kitchen Note Warning */}
            {item.notes && (
              <div className="ml-7 mt-1 px-2 py-1 rounded bg-[#FF3B30]/15 border border-[#FF3B30]/40 text-[#FF8080] text-[11px] font-mono font-bold flex items-center gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5 shrink-0 text-[#FF3B30]" />
                <span>NOTE: {item.notes}</span>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Special Kitchen Notes (if order has general notes) */}
      {order.specialNotes && (
        <div className="rounded-lg bg-[#FFD700]/10 border border-[#FFD700]/30 p-2 text-xs text-[#FFD700] font-mono flex items-start gap-1.5">
          <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
          <span><strong>Table Note:</strong> {order.specialNotes}</span>
        </div>
      )}

      {/* Footer: Price and Action Button */}
      <div className="flex items-center justify-between pt-2 border-t border-[#262B38] mt-auto gap-2">
        <div>
          <span className="text-[10px] uppercase font-mono text-[#8E96A8] block">Total</span>
          <span className="font-mono font-extrabold text-sm text-white">
            ₹{Number(order.finalAmount).toFixed(2)}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {order.status !== "completed" && order.status !== "cancelled" && (
            <>
              {showCancelConfirm ? (
                <div className="flex items-center gap-1 bg-[#0A0B0E] p-1 rounded-lg border border-[#FF3B30]">
                  <button
                    type="button"
                    className="h-7 px-2 text-[10px] font-mono font-bold bg-[#FF3B30] text-white rounded transition-colors"
                    disabled={isUpdating}
                    onClick={handleCancel}
                  >
                    Confirm Cancel
                  </button>
                  <button
                    type="button"
                    className="h-7 px-1.5 text-[10px] text-[#8E96A8] hover:text-white"
                    onClick={() => setShowCancelConfirm(false)}
                  >
                    No
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  className="h-8 w-8 rounded-lg bg-[#0A0B0E] border border-[#262B38] text-[#8E96A8] hover:text-[#FF3B30] hover:border-[#FF3B30] flex items-center justify-center transition-colors"
                  title="Cancel Order"
                  onClick={() => setShowCancelConfirm(true)}
                >
                  <XCircle className="w-4 h-4" />
                </button>
              )}
            </>
          )}

          {/* 3D Action Button */}
          {nextAction && (
            <button
              type="button"
              disabled={isUpdating}
              onClick={handleAdvance}
              className={cn(
                "h-8 px-3.5 rounded-lg text-xs font-mono font-bold uppercase flex items-center gap-1.5 transition-all",
                nextAction.btnClass,
                isUpdating && "opacity-50 cursor-wait"
              )}
            >
              <nextAction.icon className="w-3.5 h-3.5" />
              <span>{isUpdating ? "Updating..." : nextAction.label}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
