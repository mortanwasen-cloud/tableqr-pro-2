"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { subscribeToOrder } from "@/lib/realtime";
import { SurveyModal } from "@/components/customer/survey/SurveyModal";
import { CheckCircle2, Clock, ChefHat, Check, Gift, Sparkles, Copy, X, BellRing, UtensilsCrossed, ArrowLeft, Utensils } from "lucide-react";
import { cn } from "@/lib/utils";

interface OrderTrackerProps {
  initialOrder: any;
}

const STATUS_STAGES = [
  { id: "pending", label: "Queued in Order Pipeline", sub: "Awaiting kitchen confirmation", icon: Clock },
  { id: "confirmed", label: "Accepted by Head Chef", sub: "Ticket allocated to line cook", icon: Check },
  { id: "preparing", label: "Firing on Tandoor & Grill", sub: "Fresh ingredients being cooked", icon: ChefHat },
  { id: "ready", label: "Plated & Ready to Serve", sub: "Server dispatching to table", icon: CheckCircle2 },
];

export function OrderTracker({ initialOrder }: OrderTrackerProps) {
  const [order, setOrder] = useState(initialOrder);
  const [isSurveyOpen, setIsSurveyOpen] = useState(false);
  const [isSurveyDismissed, setIsSurveyDismissed] = useState(false);
  const [claimedDiscountCode, setClaimedDiscountCode] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [callStaffNotified, setCallStaffNotified] = useState(false);

  useEffect(() => {
    // 1. Save active order ID into localStorage so floating widget appears on menu
    if (typeof window !== "undefined" && order.id) {
      localStorage.setItem("latest_active_order_id", order.id);
    }

    // 2. Setup Realtime Subscription
    const channel = subscribeToOrder(order.id, (newPayload) => {
      setOrder(newPayload);
    });

    // 3. Fallback Polling (every 6s)
    const pollInterval = setInterval(async () => {
      try {
        const res = await fetch(`/api/orders/${order.id}`);
        const { data } = await res.json();
        if (data) {
          setOrder(data);
        }
      } catch (err) {
        console.error("Failed to poll order status.");
      }
    }, 6000);

    return () => {
      channel.unsubscribe();
      clearInterval(pollInterval);
    };
  }, [order.id]);

  const currentStageIndex = STATUS_STAGES.findIndex((s) => s.id === order.status);
  const isCompleted = order.status === "completed";
  const isCancelled = order.status === "cancelled";

  const copyCode = () => {
    if (!claimedDiscountCode) return;
    navigator.clipboard.writeText(claimedDiscountCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  const handleCallStaff = () => {
    setCallStaffNotified(true);
    setTimeout(() => setCallStaffNotified(false), 5000);
  };

  const ticketNumber = `#TK-${order.id.slice(-6).toUpperCase()}`;
  const menuLink = order.tableId ? `/menu/${order.tableId}` : `/menu/table-1`;

  if (isCancelled) {
    return (
      <div className="bento-card p-6 text-center border-2 border-[#FF3B30] shadow-[4px_4px_0px_#000] max-w-lg mx-auto space-y-4">
        <div className="w-12 h-12 rounded-xl bg-[#FF3B30]/10 border border-[#FF3B30] text-[#FF3B30] flex items-center justify-center mx-auto mb-3">
          <X className="w-6 h-6" />
        </div>
        <h2 className="text-base font-extrabold text-[#FF3B30] uppercase tracking-tight mb-1">
          Order Cancelled
        </h2>
        <p className="text-xs font-mono text-[#8E96A8]">
          This order was cancelled by restaurant dispatch.
        </p>
        <Link
          href={menuLink}
          className="btn-3d-surface px-4 py-2 rounded-xl text-xs font-mono font-bold uppercase inline-flex items-center gap-1.5"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Menu</span>
        </Link>
      </div>
    );
  }

  if (isCompleted) {
    return (
      <div className="max-w-lg mx-auto space-y-4">
        {/* Completed HUD Banner */}
        <div className="bento-card p-6 text-center border-2 border-[#00E599] shadow-[4px_4px_0px_#000]">
          <div className="w-14 h-14 rounded-2xl bg-[#00E599]/15 border-2 border-[#00E599] flex items-center justify-center mx-auto mb-3 text-[#00E599] shadow-[2px_2px_0px_#000]">
            <UtensilsCrossed className="w-7 h-7" />
          </div>
          <span className="text-[11px] font-mono font-bold text-[#00E599] uppercase tracking-widest block mb-1">
            Order Complete
          </span>
          <h2 className="text-xl font-extrabold text-[#F5F6FA] uppercase tracking-tight mb-1">
            Bon Appétit!
          </h2>
          <p className="text-xs font-mono text-[#8E96A8] mb-4">
            Ticket {ticketNumber} served at Table {order.table?.tableNum || "Verified"}
          </p>

          <Link
            href={menuLink}
            className="btn-3d-ember w-full h-11 rounded-xl text-xs font-extrabold uppercase inline-flex items-center justify-center gap-2"
          >
            <Utensils className="w-4 h-4" />
            <span>Order Another Dish</span>
          </Link>
        </div>

        {/* Claimed Discount Display */}
        {claimedDiscountCode ? (
          <div className="p-5 rounded-2xl bg-[#14171F] border-2 border-[#FFD700] text-center space-y-3 shadow-[4px_4px_0px_#000]">
            <div className="flex items-center justify-center gap-1.5 text-xs font-mono font-bold text-[#FFD700] uppercase tracking-wider">
              <Sparkles className="w-4 h-4" />
              <span>VIP Dining Voucher Unlocked</span>
            </div>
            <div className="font-mono font-extrabold text-2xl text-white tracking-widest bg-[#0A0B0E] py-2 px-4 rounded-lg border border-[#FFD700]/40 inline-block">
              {claimedDiscountCode}
            </div>
            <div>
              <button
                type="button"
                onClick={copyCode}
                className="btn-3d-gold px-4 py-2 rounded-lg text-xs font-bold uppercase inline-flex items-center gap-1.5"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? "Copied to Clipboard!" : "Copy Promo Code"}</span>
              </button>
            </div>
            <p className="text-[11px] font-mono text-[#8E96A8]">
              Paste this voucher in checkout to get 15% off your next order!
            </p>
          </div>
        ) : (
          /* Post-Order Survey Callout Card */
          !isSurveyDismissed && (
            <div className="p-5 rounded-2xl bg-[#14171F] border-2 border-[#FFD700]/60 space-y-3 relative shadow-[4px_4px_0px_#000]">
              <button
                type="button"
                onClick={() => setIsSurveyDismissed(true)}
                className="absolute top-3 right-3 text-[#8E96A8] hover:text-white p-1"
                title="Dismiss"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="flex items-start gap-3">
                <div className="p-3 rounded-xl bg-[#FFD700]/10 text-[#FFD700] border border-[#FFD700]/30 shrink-0">
                  <Gift className="w-6 h-6" />
                </div>
                <div className="space-y-1 pr-4">
                  <span className="text-[10px] font-mono font-bold text-[#FFD700] uppercase tracking-wider block">
                    Exclusive Reward
                  </span>
                  <h3 className="font-extrabold text-sm text-[#F5F6FA] uppercase tracking-tight">
                    Get 15% Off Your Next Meal
                  </h3>
                  <p className="text-xs text-[#8E96A8]">
                    Rate your dining experience in 60 seconds to unlock an instant discount voucher.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsSurveyOpen(true)}
                className="btn-3d-gold w-full h-10 rounded-xl text-xs font-extrabold uppercase flex items-center justify-center gap-1.5"
              >
                <Sparkles className="w-4 h-4" />
                <span>Claim 15% Voucher</span>
              </button>
            </div>
          )
        )}

        <SurveyModal
          isOpen={isSurveyOpen}
          onClose={() => setIsSurveyOpen(false)}
          orderId={order.id}
          onCompleted={(code) => {
            setClaimedDiscountCode(code);
            setIsSurveyOpen(false);
          }}
        />
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto space-y-4">
      {/* Return to Menu Button */}
      <div className="flex items-center justify-between">
        <Link
          href={menuLink}
          className="btn-3d-surface px-3 py-1.5 rounded-xl text-xs font-mono font-bold text-[#8E96A8] hover:text-white inline-flex items-center gap-1.5"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>← Back to Menu / Order More</span>
        </Link>
      </div>

      {/* Cyberpunk HUD Ticket Header */}
      <div className="bento-card overflow-hidden relative shadow-[4px_4px_0px_#000]">
        {/* Laser Sweep Bar */}
        <div className="w-full h-1 laser-scan" />

        <div className="p-5 flex items-center justify-between border-b border-[#262B38] bg-[#0A0B0E]/60">
          <div>
            <span className="text-[10px] font-mono font-bold text-[#FF4F00] uppercase tracking-widest block">
              Active Order Pulse
            </span>
            <h2 className="text-2xl font-mono font-extrabold text-[#F5F6FA] tracking-tight">
              {ticketNumber}
            </h2>
          </div>

          <div className="text-right">
            <span className="px-2.5 py-1 rounded-md bg-[#FF4F00]/10 border border-[#FF4F00]/30 text-[#FF4F00] font-mono font-bold text-xs inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#FF4F00] animate-ping" />
              <span>LIVE</span>
            </span>
          </div>
        </div>

        {/* 4-Stage Timeline Pipeline */}
        <div className="p-5 space-y-5">
          {STATUS_STAGES.map((stage, idx) => {
            const Icon = stage.icon;
            const isPast = idx < currentStageIndex || currentStageIndex === -1;
            const isActive = idx === currentStageIndex;
            const isFuture = idx > currentStageIndex && currentStageIndex !== -1;

            return (
              <div
                key={stage.id}
                className={cn(
                  "flex items-start gap-3.5 transition-all duration-300",
                  isFuture && "opacity-35"
                )}
              >
                <div
                  className={cn(
                    "w-10 h-10 rounded-xl border-2 flex items-center justify-center shrink-0 transition-colors duration-300 shadow-[2px_2px_0px_#000]",
                    isActive && "bg-[#FF4F00] border-black text-white",
                    isPast && "bg-[#00E599]/20 border-[#00E599] text-[#00E599]",
                    isFuture && "bg-[#0A0B0E] border-[#262B38] text-[#5A6275]"
                  )}
                >
                  <Icon className={cn("w-5 h-5", isActive && "animate-pulse")} />
                </div>

                <div className="flex-1 min-w-0 pt-0.5">
                  <div className="flex items-center justify-between">
                    <h3
                      className={cn(
                        "text-xs font-mono font-extrabold uppercase tracking-tight",
                        isActive ? "text-[#FF4F00]" : isPast ? "text-[#00E599]" : "text-[#8E96A8]"
                      )}
                    >
                      {stage.label}
                    </h3>
                    {isActive && (
                      <span className="text-[10px] font-mono font-bold text-[#FFD700] uppercase animate-pulse">
                        In Progress
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-[#8E96A8] mt-0.5">{stage.sub}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Waiter Assist Trigger */}
        <div className="p-4 bg-[#0A0B0E] border-t border-[#262B38] flex items-center justify-between">
          <div className="text-xs text-[#8E96A8] font-mono">
            {callStaffNotified ? (
              <span className="text-[#00E599] font-bold">✓ Server alerted to your table</span>
            ) : (
              <span>Need help or water?</span>
            )}
          </div>
          <button
            type="button"
            onClick={handleCallStaff}
            className="btn-3d-surface px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase inline-flex items-center gap-1.5"
          >
            <BellRing className="w-3.5 h-3.5 text-[#FFD700]" />
            <span>Call Server</span>
          </button>
        </div>
      </div>
    </div>
  );
}
