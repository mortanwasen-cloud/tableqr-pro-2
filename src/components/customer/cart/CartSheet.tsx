"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ShoppingBag, X, Minus, Plus, Banknote, CreditCard, QrCode, Coins, ArrowRight, Tag, Check, Trash2 } from "lucide-react";
import { useCart } from "./CartProvider";
import { cn } from "@/lib/utils";

export function CartSheet() {
  const router = useRouter();
  const { items, totalItems, subtotal, updateQuantity, clearCart } = useCart();
  const [isOpen, setIsOpen] = useState(false);
  const [paymentMode, setPaymentMode] = useState<'card' | 'upi' | 'cash' | 'sepolia'>('cash');
  const [voucherInput, setVoucherInput] = useState("");
  const [appliedVoucher, setAppliedVoucher] = useState<{ code: string; discountPct: number } | null>(null);
  const [voucherLoading, setVoucherLoading] = useState(false);
  const [voucherMessage, setVoucherMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);
  const [loading, setLoading] = useState(false);
  const [paymentStep, setPaymentStep] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (totalItems === 0 && !isOpen) return null;

  // Discount calculation
  const discountAmount = appliedVoucher ? (subtotal * (appliedVoucher.discountPct / 100)) : 0;
  const taxableSubtotal = Math.max(0, subtotal - discountAmount);
  const gstAmount = taxableSubtotal * 0.05;
  const grandTotal = taxableSubtotal + gstAmount;

  const handleApplyVoucher = async () => {
    if (!voucherInput.trim()) return;
    setVoucherLoading(true);
    setVoucherMessage(null);
    try {
      const res = await fetch("/api/vouchers/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: voucherInput.trim() }),
      });
      const data = await res.json();
      if (!res.ok || data.error) {
        setVoucherMessage({ text: data.error || "Invalid voucher code.", type: "error" });
      } else {
        setAppliedVoucher({
          code: data.data.code,
          discountPct: data.data.discountPct,
        });
        setVoucherMessage({ text: `✓ ${data.data.discountPct}% Discount Applied!`, type: "success" });
      }
    } catch (err: any) {
      setVoucherMessage({ text: "Failed to validate voucher.", type: "error" });
    } finally {
      setVoucherLoading(false);
    }
  };

  const handleRemoveVoucher = () => {
    setAppliedVoucher(null);
    setVoucherInput("");
    setVoucherMessage(null);
  };

  const handleCheckout = async () => {
    setLoading(true);
    setError(null);

    const payload = {
      paymentMode,
      voucherCode: appliedVoucher ? appliedVoucher.code : undefined,
      items: items.map((i) => ({
        menuItemId: i.menuItemId,
        variantId: i.variantId,
        quantity: i.quantity,
        notes: i.notes,
      })),
    };

    try {
      setPaymentStep("Transmitting order to kitchen...");
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok || data.error) {
        throw new Error(data.error || "Failed to place order.");
      }

      const orderId = data.data.order.id;

      // If online/crypto payment, trigger verification
      if (paymentMode === "card" || paymentMode === "upi") {
        setPaymentStep("Verifying digital payment token...");
        const verifyRes = await fetch("/api/payments/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            orderId,
            paymentId: `pay_${Date.now()}_test`,
            provider: "razorpay",
            signature: "verified_dev_signature",
          }),
        });
        const verifyData = await verifyRes.json();
        if (!verifyRes.ok || verifyData.error) {
          throw new Error(verifyData.error || "Payment verification failed.");
        }
      } else if (paymentMode === "sepolia") {
        setPaymentStep("Broadcasting Web3 Sepolia transaction...");
        const verifyRes = await fetch("/api/payments/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            orderId,
            paymentId: `0x${Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join("")}`,
            provider: "sepolia",
            txHash: `0x${Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join("")}`,
          }),
        });
        const verifyData = await verifyRes.json();
        if (!verifyRes.ok || verifyData.error) {
          throw new Error(verifyData.error || "Crypto verification failed.");
        }
      }

      clearCart();
      setIsOpen(false);
      // Save active order ID into sessionStorage/localStorage so floating tracker appears across menu
      if (typeof window !== "undefined") {
        const storedOrders = JSON.parse(localStorage.getItem("active_table_orders") || "[]");
        if (!storedOrders.includes(orderId)) {
          storedOrders.push(orderId);
          localStorage.setItem("active_table_orders", JSON.stringify(storedOrders));
        }
        localStorage.setItem("latest_active_order_id", orderId);
      }
      router.push(`/track/${orderId}`);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
      setPaymentStep(null);
    }
  };

  const paymentOptions = [
    { mode: 'cash', label: 'Cash at Table', icon: Banknote, desc: 'Pay server when served', badge: 'Default' },
    { mode: 'upi', label: 'Instant UPI / QR', icon: QrCode, desc: 'Scan & pay instantly', badge: 'Instant' },
    { mode: 'card', label: 'Cards (Visa/MC)', icon: CreditCard, desc: 'Credit / Debit cards', badge: 'Secure' },
    { mode: 'sepolia', label: 'Sepolia ETH', icon: Coins, desc: 'Web3 Crypto Testnet', badge: 'Zero Gas' },
  ] as const;

  return (
    <>
      {/* Floating 3D Brutalist Bottom Bar */}
      {!isOpen && (
        <div className="fixed bottom-0 left-0 right-0 p-4 z-40 pointer-events-none">
          <div className="max-w-md mx-auto pointer-events-auto">
            <button
              onClick={() => setIsOpen(true)}
              className="w-full btn-3d-ember rounded-xl p-4 flex items-center justify-between shadow-2xl"
            >
              <div className="flex items-center gap-3">
                <div className="bg-black/30 w-8 h-8 rounded-lg flex items-center justify-center relative border border-black/40">
                  <ShoppingBag className="w-4 h-4 text-white" />
                  <span className="absolute -top-1.5 -right-1.5 bg-[#FFD700] text-black text-[10px] font-mono font-extrabold w-4 h-4 rounded-full flex items-center justify-center border border-black">
                    {totalItems}
                  </span>
                </div>
                <div className="flex flex-col items-start text-left">
                  <span className="text-[11px] text-white/80 font-mono font-bold uppercase tracking-wider">
                    {totalItems} {totalItems === 1 ? 'Dish Selected' : 'Dishes Selected'}
                  </span>
                  <span className="text-base font-extrabold font-mono text-white">
                    ₹{grandTotal.toFixed(2)}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1 bg-black/30 px-3 py-1.5 rounded-lg border border-black/40 text-xs font-mono font-bold uppercase">
                <span>Review Cart</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </button>
          </div>
        </div>
      )}

      {/* Slide-Up Sheet Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex flex-col justify-end animate-in fade-in duration-150">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            onClick={() => setIsOpen(false)}
          />

          {/* Sheet Container */}
          <div className="relative bg-[#14171F] w-full max-w-lg mx-auto rounded-t-3xl border-t-2 border-x-2 border-[#262B38] flex flex-col max-h-[90vh] shadow-2xl">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-[#262B38] shrink-0 bg-[#0A0B0E]/60 rounded-t-3xl">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-[#FF4F00] flex items-center justify-center border border-black text-white">
                  <ShoppingBag className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-base font-extrabold text-[#F5F6FA] uppercase tracking-tight">
                    Order Summary
                  </h2>
                  <p className="text-[11px] font-mono text-[#8E96A8]">
                    Review table order items & billing
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-lg border border-[#262B38] bg-[#0A0B0E] text-[#8E96A8] hover:text-white hover:border-[#FF4F00]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Items */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {items.length === 0 ? (
                <div className="text-center py-10 text-[#8E96A8] font-mono text-xs border border-dashed border-[#262B38] rounded-xl p-4">
                  Cart is currently empty.
                </div>
              ) : (
                items.map((item) => {
                  const itemTotal = (item.basePrice + (item.variantPrice || 0)) * item.quantity;
                  return (
                    <div
                      key={item.cartItemId}
                      className="p-3 rounded-xl bg-[#0A0B0E] border border-[#262B38] flex items-center justify-between gap-3 shadow-[2px_2px_0px_#000]"
                    >
                      <div className="flex-1 min-w-0">
                        <h4 className="font-bold text-sm text-[#F5F6FA] truncate">
                          {item.name}
                        </h4>
                        {item.variantName && (
                          <span className="inline-block text-[10px] font-mono font-bold text-[#FFD700] bg-[#FFD700]/10 px-1.5 py-0.5 rounded border border-[#FFD700]/30 mt-0.5">
                            {item.variantName}
                          </span>
                        )}
                        {item.notes && (
                          <p className="text-[11px] text-[#8E96A8] italic mt-0.5 truncate">
                            "{item.notes}"
                          </p>
                        )}
                        <div className="text-xs font-mono font-bold text-[#FF4F00] mt-1">
                          ₹{itemTotal.toFixed(2)}
                        </div>
                      </div>

                      {/* Stepper */}
                      <div className="flex items-center bg-[#14171F] rounded-lg border border-[#262B38] shadow-[1px_1px_0px_#000]">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.cartItemId, -1)}
                          className="p-1.5 text-[#8E96A8] hover:text-[#FF4F00]"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-2.5 text-xs font-mono font-bold text-white">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.cartItemId, 1)}
                          className="p-1.5 text-[#8E96A8] hover:text-[#FF4F00]"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}

              {/* Promo / Redeem Voucher Input Section */}
              {items.length > 0 && (
                <div className="p-3 rounded-xl bg-[#0A0B0E] border-2 border-[#262B38] shadow-[2px_2px_0px_#000] space-y-2">
                  <div className="flex items-center justify-between text-xs font-mono font-bold text-[#FFD700] uppercase">
                    <span className="flex items-center gap-1.5">
                      <Tag className="w-3.5 h-3.5 text-[#FF4F00]" />
                      <span>Redeem Voucher Code</span>
                    </span>
                    <span className="text-[10px] text-[#8E96A8]">Single-use</span>
                  </div>

                  {appliedVoucher ? (
                    <div className="flex items-center justify-between p-2 rounded-lg bg-[#00E599]/10 border border-[#00E599]/30 text-xs font-mono">
                      <div className="flex items-center gap-2">
                        <Check className="w-4 h-4 text-[#00E599]" />
                        <span className="font-bold text-white">{appliedVoucher.code}</span>
                        <span className="text-[#00E599] font-bold">({appliedVoucher.discountPct}% OFF)</span>
                      </div>
                      <button
                        type="button"
                        onClick={handleRemoveVoucher}
                        className="text-[#FF8080] hover:text-[#FF3B30] p-1"
                        title="Remove voucher"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="e.g. BISTRO15-XXXX"
                        value={voucherInput}
                        onChange={(e) => setVoucherInput(e.target.value.toUpperCase())}
                        className="flex-1 h-9 px-3 bg-[#14171F] border border-[#262B38] rounded-lg text-xs font-mono text-white uppercase placeholder-[#5A6275] focus:outline-none focus:border-[#FF4F00]"
                      />
                      <button
                        type="button"
                        disabled={voucherLoading || !voucherInput.trim()}
                        onClick={handleApplyVoucher}
                        className="btn-3d-gold px-3 h-9 rounded-lg text-xs font-mono font-bold uppercase disabled:opacity-50"
                      >
                        {voucherLoading ? "Checking..." : "Apply"}
                      </button>
                    </div>
                  )}

                  {voucherMessage && (
                    <p
                      className={cn(
                        "text-[11px] font-mono",
                        voucherMessage.type === "success" ? "text-[#00E599]" : "text-[#FF8080]"
                      )}
                    >
                      {voucherMessage.text}
                    </p>
                  )}
                </div>
              )}

              {/* Payment Gateway Strategy 2x2 Bento Matrix */}
              {items.length > 0 && (
                <div className="mt-4 pt-2">
                  <h3 className="font-mono font-bold text-xs uppercase tracking-wider text-[#FFD700] mb-2.5 flex items-center justify-between">
                    <span>Payment Method</span>
                    <span className="text-[10px] text-[#8E96A8] font-normal">Select 1 option</span>
                  </h3>
                  <div className="grid grid-cols-2 gap-2">
                    {paymentOptions.map((opt) => {
                      const Icon = opt.icon;
                      const isSelected = paymentMode === opt.mode;
                      return (
                        <div
                          key={opt.mode}
                          onClick={() => setPaymentMode(opt.mode)}
                          className={cn(
                            "p-3 rounded-xl border-2 cursor-pointer transition-all flex flex-col justify-between",
                            isSelected
                              ? "bg-[#FF4F00]/10 border-[#FF4F00] shadow-[3px_3px_0px_#000]"
                              : "bg-[#0A0B0E] border-[#262B38] hover:border-[#3A4154] shadow-[2px_2px_0px_#000]"
                          )}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <div
                              className={cn(
                                "w-7 h-7 rounded-lg flex items-center justify-center border",
                                isSelected
                                  ? "bg-[#FF4F00] text-white border-black"
                                  : "bg-[#14171F] text-[#8E96A8] border-[#262B38]"
                              )}
                            >
                              <Icon className="w-4 h-4" />
                            </div>
                            <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-white/5 text-[#8E96A8]">
                              {opt.badge}
                            </span>
                          </div>
                          <div>
                            <span className="font-bold text-xs block text-[#F5F6FA] leading-tight">
                              {opt.label}
                            </span>
                            <span className="text-[10px] text-[#8E96A8] mt-0.5 block leading-tight">
                              {opt.desc}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Tax & Discount Breakdown Bento Box */}
              {items.length > 0 && (
                <div className="p-3 rounded-xl bg-[#0A0B0E] border border-[#262B38] font-mono text-xs space-y-1.5">
                  <div className="flex justify-between text-[#8E96A8]">
                    <span>Item Subtotal</span>
                    <span>₹{subtotal.toFixed(2)}</span>
                  </div>

                  {appliedVoucher && (
                    <div className="flex justify-between text-[#00E599] font-bold">
                      <span>Promo Discount ({appliedVoucher.discountPct}%)</span>
                      <span>-₹{discountAmount.toFixed(2)}</span>
                    </div>
                  )}

                  <div className="flex justify-between text-[#8E96A8]">
                    <span>GST (5%)</span>
                    <span>₹{gstAmount.toFixed(2)}</span>
                  </div>

                  <div className="border-t border-[#262B38] pt-1.5 flex justify-between font-bold text-sm text-white">
                    <span>Grand Total</span>
                    <span className="text-[#FF4F00]">₹{grandTotal.toFixed(2)}</span>
                  </div>
                </div>
              )}
            </div>

            {/* Checkout Action */}
            {items.length > 0 && (
              <div className="p-4 border-t border-[#262B38] bg-[#0A0B0E] shrink-0 space-y-2">
                {error && (
                  <p className="text-[#FF3B30] text-xs text-center bg-[#FF3B30]/10 p-2 rounded-lg border border-[#FF3B30]/30 font-mono">
                    {error}
                  </p>
                )}

                <button
                  type="button"
                  disabled={loading}
                  onClick={handleCheckout}
                  className={cn(
                    "w-full h-12 rounded-xl text-sm font-extrabold uppercase tracking-wider flex items-center justify-center gap-2",
                    loading ? "bg-[#262B38] text-[#8E96A8] cursor-wait" : "btn-3d-ember"
                  )}
                >
                  {loading ? (
                    <span className="font-mono text-xs">{paymentStep || "Processing..."}</span>
                  ) : (
                    <>
                      <span>Transmit Order (₹{grandTotal.toFixed(2)})</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
