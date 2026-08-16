"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Plus, Minus, Flame, Sparkles, X, Check } from "lucide-react";
import { useCart } from "../cart/CartProvider";
import { cn } from "@/lib/utils";

interface Variant {
  id: string;
  name: string;
  extraPrice: string;
  isAvailable: boolean;
}

interface DishCardProps {
  id: string;
  name: string;
  price: string;
  description: string | null;
  tags?: string[];
  imageUrl?: string | null;
  isAvailable: boolean;
  variants?: Variant[];
}

export function DishCard({
  id,
  name,
  price,
  description,
  tags,
  imageUrl,
  isAvailable,
  variants,
}: DishCardProps) {
  const { addItem, items, updateQuantity } = useCart();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedVariantId, setSelectedVariantId] = useState<string | undefined>(undefined);
  const [notes, setNotes] = useState("");

  const currentCartItem = items.find((i) => i.menuItemId === id && !i.variantId);
  const quantityInCart = currentCartItem?.quantity || 0;

  const handleAdd = () => {
    if (!isAvailable) return;

    if (variants && variants.length > 0) {
      setIsModalOpen(true);
    } else {
      addItem({
        menuItemId: id,
        name,
        basePrice: parseFloat(price),
        quantity: 1,
      });
    }
  };

  const submitModal = () => {
    let variantName;
    let variantPrice = 0;

    if (selectedVariantId) {
      const v = variants?.find((v) => v.id === selectedVariantId);
      if (v) {
        variantName = v.name;
        variantPrice = parseFloat(v.extraPrice);
      }
    }

    addItem({
      menuItemId: id,
      name,
      basePrice: parseFloat(price),
      variantId: selectedVariantId,
      variantName,
      variantPrice,
      quantity: 1,
      notes: notes.trim() !== "" ? notes.trim() : undefined,
    });

    setIsModalOpen(false);
    setSelectedVariantId(undefined);
    setNotes("");
  };

  return (
    <>
      <div
        className={cn(
          "bento-card overflow-hidden flex flex-col justify-between group transition-all duration-150",
          !isAvailable && "opacity-60 grayscale-[40%]"
        )}
      >
        {/* Photo Container */}
        <div className="w-full h-36 sm:h-44 bg-[#0A0B0E] relative overflow-hidden border-b border-[#262B38]">
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={name}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-[#8E96A8] text-xs font-mono">
              No Image
            </div>
          )}

          {/* Sold Out Stencil Overlay */}
          {!isAvailable && (
            <div className="absolute inset-0 stencil-soldout flex items-center justify-center backdrop-blur-[2px]">
              <span className="px-3 py-1 bg-[#FF3B30] text-white text-xs font-mono font-extrabold uppercase tracking-widest border border-black shadow-[2px_2px_0px_#000]">
                Sold Out
              </span>
            </div>
          )}

          {/* Price Tag Pill */}
          <div className="absolute bottom-2 right-2 px-2.5 py-1 rounded-md bg-[#0A0B0E]/90 backdrop-blur-md border border-[#262B38] text-white font-mono font-extrabold text-xs shadow-md">
            ₹{parseFloat(price).toFixed(2)}
          </div>
        </div>

        {/* Card Body */}
        <div className="p-3.5 flex flex-col flex-1 justify-between gap-2.5">
          <div>
            <h3 className="font-extrabold text-sm sm:text-base text-[#F5F6FA] leading-tight line-clamp-1 group-hover:text-[#FF4F00] transition-colors">
              {name}
            </h3>

            {description && (
              <p className="text-xs text-[#8E96A8] line-clamp-2 mt-1 leading-relaxed">
                {description}
              </p>
            )}

            {/* Tags & Variants */}
            <div className="flex flex-wrap gap-1.5 mt-2">
              {variants && variants.length > 0 && (
                <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold bg-[#FFD700]/10 text-[#FFD700] border border-[#FFD700]/30">
                  {variants.length} Portions
                </span>
              )}
              {tags?.map((tag) => (
                <span
                  key={tag}
                  className="px-1.5 py-0.5 rounded text-[10px] font-mono uppercase font-semibold bg-[#262B38]/60 text-[#8E96A8] border border-[#3A4154]"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          {/* Action Button */}
          <div className="pt-1">
            {quantityInCart > 0 && !variants?.length ? (
              <div className="flex items-center justify-between w-full h-9 rounded-lg bg-[#0A0B0E] border border-[#FF4F00] px-2 shadow-[2px_2px_0px_#000]">
                <button
                  type="button"
                  onClick={() => currentCartItem && updateQuantity(currentCartItem.cartItemId, -1)}
                  className="text-[#FF4F00] hover:text-white p-1"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="text-xs font-mono font-bold text-white">
                  {quantityInCart} in cart
                </span>
                <button
                  type="button"
                  onClick={() => currentCartItem && updateQuantity(currentCartItem.cartItemId, 1)}
                  className="text-[#FF4F00] hover:text-white p-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                disabled={!isAvailable}
                onClick={handleAdd}
                className={cn(
                  "w-full h-9 rounded-lg flex items-center justify-center gap-1.5 text-xs uppercase tracking-wider font-extrabold transition-all",
                  isAvailable
                    ? "btn-3d-ember"
                    : "bg-[#262B38] text-[#5A6275] border border-transparent cursor-not-allowed"
                )}
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 3D Brutalist Customization Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="bg-[#14171F] border-2 border-[#262B38] rounded-2xl w-full max-w-sm p-5 flex flex-col shadow-2xl relative">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-3 right-3 text-[#8E96A8] hover:text-white p-1 rounded-md hover:bg-white/10"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="text-base font-extrabold text-[#F5F6FA] mb-1 uppercase tracking-tight">
              Customize {name}
            </h2>
            <p className="text-xs text-[#8E96A8] mb-4">
              Select portion and add kitchen notes
            </p>

            {variants && variants.length > 0 && (
              <div className="mb-4">
                <label className="text-xs font-mono font-bold text-[#FFD700] uppercase block mb-2">
                  Select Portion
                </label>
                <div className="space-y-2">
                  <label
                    onClick={() => setSelectedVariantId(undefined)}
                    className={cn(
                      "flex items-center justify-between p-2.5 rounded-lg border cursor-pointer transition-all",
                      !selectedVariantId
                        ? "bg-[#FF4F00]/10 border-[#FF4F00] text-white shadow-[2px_2px_0px_#000]"
                        : "border-[#262B38] bg-[#0A0B0E] text-[#8E96A8] hover:border-[#3A4154]"
                    )}
                  >
                    <span className="text-xs font-bold">Regular / Base</span>
                    <span className="text-xs font-mono font-bold text-[#FF4F00]">
                      ₹{parseFloat(price).toFixed(2)}
                    </span>
                  </label>

                  {variants
                    .filter((v) => v.isAvailable)
                    .map((v) => {
                      const isSelected = selectedVariantId === v.id;
                      const totalPrice = parseFloat(price) + parseFloat(v.extraPrice);
                      return (
                        <label
                          key={v.id}
                          onClick={() => setSelectedVariantId(v.id)}
                          className={cn(
                            "flex items-center justify-between p-2.5 rounded-lg border cursor-pointer transition-all",
                            isSelected
                              ? "bg-[#FF4F00]/10 border-[#FF4F00] text-white shadow-[2px_2px_0px_#000]"
                              : "border-[#262B38] bg-[#0A0B0E] text-[#8E96A8] hover:border-[#3A4154]"
                          )}
                        >
                          <span className="text-xs font-bold">{v.name}</span>
                          <span className="text-xs font-mono font-bold text-[#FF4F00]">
                            ₹{totalPrice.toFixed(2)} (+₹{parseFloat(v.extraPrice).toFixed(2)})
                          </span>
                        </label>
                      );
                    })}
                </div>
              </div>
            )}

            <div className="mb-5">
              <label className="text-xs font-mono font-bold text-[#8E96A8] uppercase block mb-1.5">
                Special Kitchen Request
              </label>
              <textarea
                className="w-full bg-[#0A0B0E] border border-[#262B38] rounded-lg p-2.5 text-xs text-white placeholder-[#5A6275] focus:outline-none focus:border-[#FF4F00] resize-none"
                rows={2}
                placeholder="e.g., Extra spicy, no onions, gluten allergy..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>

            <div className="flex gap-2.5">
              <button
                type="button"
                className="btn-3d-surface flex-1 h-10 rounded-lg text-xs font-bold uppercase"
                onClick={() => setIsModalOpen(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn-3d-ember flex-1 h-10 rounded-lg text-xs font-bold uppercase"
                onClick={submitModal}
              >
                Add to Cart
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
