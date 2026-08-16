"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { OrderCard, OrderType } from "./OrderCard";
import { soundManager } from "@/lib/sound";
import { subscribeToAllOrders } from "@/lib/realtime";
import { Volume2, VolumeX, RefreshCw, Layers, CheckCircle2, Clock, Utensils, AlertTriangle, ChefHat } from "lucide-react";
import { cn } from "@/lib/utils";

export function LiveOrderBoard() {
  const [orders, setOrders] = useState<OrderType[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [newOrderIds, setNewOrderIds] = useState<Set<string>>(new Set());
  const [showCompleted, setShowCompleted] = useState(false);

  useEffect(() => {
    setIsMuted(soundManager.getMuted());
  }, []);

  const toggleSound = () => {
    const nextMuted = soundManager.toggleMute();
    setIsMuted(nextMuted);
  };

  const fetchOrders = useCallback(async () => {
    try {
      setError(null);
      const res = await fetch("/api/orders");
      const json = await res.json();

      if (!res.ok || json.error) {
        throw new Error(json.error || "Failed to fetch orders");
      }

      setOrders(json.data || []);
    } catch (err: any) {
      setError(err.message || "Could not load orders");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  useEffect(() => {
    const handleInsert = async (newRow: any) => {
      soundManager.playNewOrderChime();

      try {
        const res = await fetch(`/api/orders/${newRow.id}`);
        const json = await res.json();
        if (json.data) {
          setOrders((prev) => {
            if (prev.some((o) => o.id === json.data.id)) return prev;
            return [json.data, ...prev];
          });

          setNewOrderIds((prev) => new Set(prev).add(json.data.id));
          setTimeout(() => {
            setNewOrderIds((prev) => {
              const updated = new Set(prev);
              updated.delete(json.data.id);
              return updated;
            });
          }, 6000);
        }
      } catch (e) {
        fetchOrders();
      }
    };

    const handleUpdate = (updatedRow: any) => {
      setOrders((prev) =>
        prev.map((order) =>
          order.id === updatedRow.id
            ? {
                ...order,
                status: updatedRow.status,
                finalAmount: updatedRow.finalAmount || order.finalAmount,
                discount: updatedRow.discount || order.discount,
                paymentMode: updatedRow.paymentMode || order.paymentMode,
                updatedAt: updatedRow.updatedAt || new Date().toISOString(),
              }
            : order
        )
      );
    };

    const channel = subscribeToAllOrders(handleInsert, handleUpdate);

    return () => {
      channel.unsubscribe();
    };
  }, [fetchOrders]);

  const handleAdvanceStatus = async (orderId: string, nextStatus: string) => {
    const previousOrders = [...orders];
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: nextStatus as OrderType["status"] } : o))
    );

    try {
      const res = await fetch(`/api/orders/${orderId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });

      const json = await res.json();
      if (!res.ok || json.error) {
        throw new Error(json.error || "Failed to update order status");
      }
    } catch (err: any) {
      setOrders(previousOrders);
      alert(`Status update failed: ${err.message}`);
    }
  };

  const handleCancelOrder = async (orderId: string) => {
    const previousOrders = [...orders];
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: "cancelled" } : o))
    );

    try {
      const res = await fetch(`/api/orders/${orderId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "cancelled" }),
      });

      const json = await res.json();
      if (!res.ok || json.error) {
        throw new Error(json.error || "Failed to cancel order");
      }
    } catch (err: any) {
      setOrders(previousOrders);
      alert(`Cancellation failed: ${err.message}`);
    }
  };

  const pendingOrders = useMemo(() => orders.filter((o) => o.status === "pending"), [orders]);
  const inKitchenOrders = useMemo(
    () => orders.filter((o) => o.status === "confirmed" || o.status === "preparing"),
    [orders]
  );
  const readyOrders = useMemo(() => orders.filter((o) => o.status === "ready"), [orders]);
  const completedOrders = useMemo(
    () => orders.filter((o) => o.status === "completed" || o.status === "cancelled"),
    [orders]
  );

  const activeCount = pendingOrders.length + inKitchenOrders.length + readyOrders.length;

  return (
    <div className="space-y-6">
      {/* Board Command Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bento-card p-5 shadow-[4px_4px_0px_#000]">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-[#FF4F00] text-black flex items-center justify-center border-2 border-black shadow-[2px_2px_0px_#000]">
            <ChefHat className="w-6 h-6 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-extrabold text-[#F5F6FA] uppercase tracking-tight">
                Kitchen Live HUD
              </h1>
              <span className="px-2 py-0.5 rounded bg-[#FF4F00] text-white font-mono font-extrabold text-xs border border-black shadow-[1px_1px_0px_#000]">
                {activeCount} Active
              </span>
            </div>
            <p className="text-xs font-mono text-[#8E96A8] mt-0.5 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#00E599] animate-pulse" />
              <span>Realtime WebSocket Dispatch Synced</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Audio Chime Toggle */}
          <button
            type="button"
            onClick={toggleSound}
            className={cn(
              "btn-3d-surface h-9 px-3 rounded-lg text-xs font-mono font-bold uppercase flex items-center gap-1.5",
              !isMuted && "text-[#FFD700] border-[#FFD700]/50 bg-[#FFD700]/10"
            )}
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-[#FFD700]" />}
            <span>{isMuted ? "Sound Off" : "Chimes Active"}</span>
          </button>

          {/* Toggle Completed History */}
          <button
            type="button"
            onClick={() => setShowCompleted((v) => !v)}
            className={cn(
              "h-9 px-3 rounded-lg text-xs font-mono font-bold uppercase flex items-center gap-1.5 transition-all",
              showCompleted ? "btn-3d-ember" : "btn-3d-surface"
            )}
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>History ({completedOrders.length})</span>
          </button>

          {/* Refresh */}
          <button
            type="button"
            onClick={fetchOrders}
            disabled={isLoading}
            className="btn-3d-surface h-9 w-9 rounded-lg flex items-center justify-center text-[#8E96A8] hover:text-white"
          >
            <RefreshCw className={cn("w-4 h-4", isLoading && "animate-spin")} />
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-[#FF3B30]/10 border-2 border-[#FF3B30]/30 text-[#FF8080] text-xs font-mono flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 text-[#FF3B30]" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={fetchOrders}
            className="btn-3d-surface px-3 py-1 text-xs font-bold uppercase rounded"
          >
            Retry
          </button>
        </div>
      )}

      {/* 3D Bento Kanban Grid */}
      <div
        className={cn(
          "grid grid-cols-1 md:grid-cols-2 gap-5 items-start",
          showCompleted ? "lg:grid-cols-4" : "lg:grid-cols-3"
        )}
      >
        {/* Column 1: New / Pending */}
        <div className="space-y-3">
          <div className="p-3 rounded-xl bg-[#14171F] border-2 border-[#FFD700]/50 flex items-center justify-between shadow-[3px_3px_0px_#000]">
            <div className="flex items-center gap-2 text-[#FFD700]">
              <Clock className="w-4 h-4" />
              <h2 className="font-mono font-extrabold text-xs uppercase tracking-wider">
                1. Incoming / New
              </h2>
            </div>
            <span className="px-2 py-0.5 rounded bg-[#FFD700] text-black font-mono font-bold text-xs">
              {pendingOrders.length}
            </span>
          </div>

          <div className="space-y-3 min-h-[250px]">
            {pendingOrders.length === 0 ? (
              <div className="p-8 text-center rounded-xl bg-[#14171F]/40 border-2 border-dashed border-[#262B38] text-xs font-mono text-[#8E96A8]">
                No pending orders
              </div>
            ) : (
              pendingOrders.map((order) => (
                <OrderCard
                  key={order.id}
                  order={order}
                  onAdvanceStatus={handleAdvanceStatus}
                  onCancelOrder={handleCancelOrder}
                  isNew={newOrderIds.has(order.id)}
                />
              ))
            )}
          </div>
        </div>

        {/* Column 2: In Kitchen / Preparing */}
        <div className="space-y-3">
          <div className="p-3 rounded-xl bg-[#14171F] border-2 border-[#FF4F00]/60 flex items-center justify-between shadow-[3px_3px_0px_#000]">
            <div className="flex items-center gap-2 text-[#FF4F00]">
              <Utensils className="w-4 h-4" />
              <h2 className="font-mono font-extrabold text-xs uppercase tracking-wider">
                2. On Stove & Tandoor
              </h2>
            </div>
            <span className="px-2 py-0.5 rounded bg-[#FF4F00] text-white font-mono font-bold text-xs">
              {inKitchenOrders.length}
            </span>
          </div>

          <div className="space-y-3 min-h-[250px]">
            {inKitchenOrders.length === 0 ? (
              <div className="p-8 text-center rounded-xl bg-[#14171F]/40 border-2 border-dashed border-[#262B38] text-xs font-mono text-[#8E96A8]">
                All stations clear
              </div>
            ) : (
              inKitchenOrders.map((order) => (
                <OrderCard
                  key={order.id}
                  order={order}
                  onAdvanceStatus={handleAdvanceStatus}
                  onCancelOrder={handleCancelOrder}
                  isNew={newOrderIds.has(order.id)}
                />
              ))
            )}
          </div>
        </div>

        {/* Column 3: Ready to Serve */}
        <div className="space-y-3">
          <div className="p-3 rounded-xl bg-[#14171F] border-2 border-[#00E599]/60 flex items-center justify-between shadow-[3px_3px_0px_#000]">
            <div className="flex items-center gap-2 text-[#00E599]">
              <CheckCircle2 className="w-4 h-4" />
              <h2 className="font-mono font-extrabold text-xs uppercase tracking-wider">
                3. Plated & Ready
              </h2>
            </div>
            <span className="px-2 py-0.5 rounded bg-[#00E599] text-black font-mono font-bold text-xs">
              {readyOrders.length}
            </span>
          </div>

          <div className="space-y-3 min-h-[250px]">
            {readyOrders.length === 0 ? (
              <div className="p-8 text-center rounded-xl bg-[#14171F]/40 border-2 border-dashed border-[#262B38] text-xs font-mono text-[#8E96A8]">
                No orders waiting for server pickup
              </div>
            ) : (
              readyOrders.map((order) => (
                <OrderCard
                  key={order.id}
                  order={order}
                  onAdvanceStatus={handleAdvanceStatus}
                  onCancelOrder={handleCancelOrder}
                  isNew={newOrderIds.has(order.id)}
                />
              ))
            )}
          </div>
        </div>

        {/* Column 4 (Optional): Completed / History */}
        {showCompleted && (
          <div className="space-y-3">
            <div className="p-3 rounded-xl bg-[#14171F] border border-[#262B38] flex items-center justify-between shadow-[3px_3px_0px_#000]">
              <div className="flex items-center gap-2 text-[#8E96A8]">
                <CheckCircle2 className="w-4 h-4" />
                <h2 className="font-mono font-extrabold text-xs uppercase tracking-wider">
                  4. Completed Log
                </h2>
              </div>
              <span className="px-2 py-0.5 rounded bg-[#262B38] text-white font-mono font-bold text-xs">
                {completedOrders.length}
              </span>
            </div>

            <div className="space-y-3 max-h-[75vh] overflow-y-auto pr-1">
              {completedOrders.length === 0 ? (
                <div className="p-8 text-center rounded-xl bg-[#14171F]/40 border-2 border-dashed border-[#262B38] text-xs font-mono text-[#8E96A8]">
                  No completed orders yet today
                </div>
              ) : (
                completedOrders.map((order) => (
                  <OrderCard
                    key={order.id}
                    order={order}
                    onAdvanceStatus={handleAdvanceStatus}
                    onCancelOrder={handleCancelOrder}
                  />
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
