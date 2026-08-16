"use client";

import { useState, useEffect } from "react";
import { subscribeToOrder } from "@/lib/realtime";
import { OrderTracker } from "./OrderTracker";
import { ChefHat, Check, CheckCircle2, Clock, X, Minimize2, Utensils, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface FloatingOrderWidgetProps {
  tableId?: string;
}

export function FloatingOrderWidget({ tableId }: FloatingOrderWidgetProps) {
  const [mounted, setMounted] = useState(false);
  const [activeOrderId, setActiveOrderId] = useState<string | null>(null);
  const [orderData, setOrderData] = useState<any>(null);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Check localStorage for active orders
  useEffect(() => {
    if (!mounted) return;

    const checkActiveOrder = () => {
      if (typeof window === "undefined") return;
      const storedId = localStorage.getItem("latest_active_order_id");
      if (storedId && storedId !== activeOrderId) {
        setActiveOrderId(storedId);
      }
    };

    checkActiveOrder();
    const interval = setInterval(checkActiveOrder, 2000);
    return () => clearInterval(interval);
  }, [mounted, activeOrderId]);

  // Fetch and subscribe to order updates
  useEffect(() => {
    if (!mounted || !activeOrderId) return;

    let isSubscribed = true;

    const fetchOrder = async () => {
      try {
        const res = await fetch(`/api/orders/${activeOrderId}`);
        const json = await res.json();
        if (json.data && isSubscribed) {
          setOrderData(json.data);
        }
      } catch (e) {
        console.error("Failed to fetch floating order status");
      }
    };

    fetchOrder();

    const channel = subscribeToOrder(activeOrderId, (newPayload) => {
      if (isSubscribed) {
        setOrderData(newPayload);
      }
    });

    const pollInterval = setInterval(fetchOrder, 6000);

    return () => {
      isSubscribed = false;
      channel.unsubscribe();
      clearInterval(pollInterval);
    };
  }, [mounted, activeOrderId]);

  // Prevent SSR hydration mismatch by rendering only after mounting on client
  if (!mounted || !activeOrderId || !orderData) return null;

  const isReady = orderData.status === "ready" || orderData.status === "completed";
  const isCancelled = orderData.status === "cancelled";
  if (isCancelled) return null;

  const ticketNumber = `#TK-${activeOrderId.slice(-6).toUpperCase()}`;

  return (
    <>
      {/* Floating Minimized Widget Button */}
      {!isOpen && (
        <div className="fixed bottom-24 right-4 z-40 animate-in slide-in-from-bottom-5 duration-200">
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            className={cn(
              "p-3 rounded-2xl border-2 shadow-[4px_4px_0px_#000] flex items-center gap-3 transition-transform active:translate-y-1 cursor-pointer",
              isReady
                ? "bg-[#14171F] border-[#00E599] text-white animate-bounce"
                : "bg-[#14171F] border-[#FF4F00] text-white"
            )}
          >
            {/* Status Icon */}
            <div
              className={cn(
                "w-9 h-9 rounded-xl border flex items-center justify-center font-bold text-xs shadow-[2px_2px_0px_#000]",
                isReady
                  ? "bg-[#00E599] text-black border-black"
                  : "bg-[#FF4F00] text-white border-black"
              )}
            >
              {isReady ? (
                <Check className="w-5 h-5 stroke-[3]" />
              ) : orderData.status === "preparing" ? (
                <ChefHat className="w-5 h-5 animate-pulse" />
              ) : (
                <Clock className="w-5 h-5" />
              )}
            </div>

            {/* Status Text & Ticket */}
            <div className="text-left font-mono">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-extrabold text-white">{ticketNumber}</span>
                {isReady ? (
                  <span className="px-1.5 py-0.2 rounded bg-[#00E599]/20 text-[#00E599] text-[9px] font-extrabold border border-[#00E599]/40">
                    READY
                  </span>
                ) : (
                  <span className="px-1.5 py-0.2 rounded bg-[#FF4F00]/20 text-[#FF4F00] text-[9px] font-extrabold border border-[#FF4F00]/40">
                    {orderData.status.toUpperCase()}
                  </span>
                )}
              </div>
              <span className="text-[10px] text-[#8E96A8] block">
                {isReady ? "Click to view pickup" : "Tap to track order"}
              </span>
            </div>

            <ArrowUpRight className="w-4 h-4 text-[#8E96A8]" />
          </button>
        </div>
      )}

      {/* Expanded Order Tracker Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="relative w-full max-w-lg bg-[#0A0B0E] border-2 border-[#262B38] rounded-3xl p-5 shadow-2xl max-h-[90vh] overflow-y-auto space-y-4">
            {/* Top Bar with Minimize and Back to Menu */}
            <div className="flex items-center justify-between pb-3 border-b border-[#262B38]">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-[#FF4F00] text-white flex items-center justify-center text-xs font-bold border border-black">
                  <Utensils className="w-3.5 h-3.5" />
                </div>
                <span className="text-xs font-mono font-bold text-white uppercase tracking-wider">
                  Live Order Tracker
                </span>
              </div>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="btn-3d-surface px-2.5 py-1 rounded-lg text-xs font-mono font-bold text-[#8E96A8] hover:text-white flex items-center gap-1"
                title="Minimize and order more food"
              >
                <Minimize2 className="w-3.5 h-3.5" />
                <span>Minimize</span>
              </button>
            </div>

            {/* Embedded Tracker */}
            <OrderTracker initialOrder={orderData} />

            {/* Action to Order More Food */}
            <div className="pt-2">
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="btn-3d-ember w-full h-11 rounded-xl text-xs font-extrabold uppercase flex items-center justify-center gap-2"
              >
                <Utensils className="w-4 h-4" />
                <span>Order More Food & Drinks</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
