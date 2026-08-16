"use client";

import { useState } from "react";
import { StockToggle } from "./StockToggle";
import { Edit2, Trash2, Utensils, Layers } from "lucide-react";
import { cn } from "@/lib/utils";

export interface MenuItemType {
  id: string;
  categoryId: string;
  name: string;
  description?: string | null;
  photoUrl?: string | null;
  price: string | number;
  stockQuantity?: number;
  isAvailable: boolean;
  allergens: string[];
  sortOrder: number;
  category?: {
    id: string;
    name: string;
  } | null;
  variants?: Array<{
    id?: string;
    name: string;
    extraPrice: string | number;
    isAvailable?: boolean;
  }>;
}

interface ItemRowProps {
  item: MenuItemType;
  onEdit: (item: MenuItemType) => void;
  onDelete: (itemId: string) => Promise<void>;
  onToggleStock: (itemId: string, nextAvailable: boolean) => Promise<void>;
  isOwner?: boolean;
}

export function ItemRow({
  item,
  onEdit,
  onDelete,
  onToggleStock,
  isOwner = true,
}: ItemRowProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const handleDelete = async () => {
    try {
      setIsDeleting(true);
      await onDelete(item.id);
      setShowDeleteConfirm(false);
    } finally {
      setIsDeleting(false);
    }
  };

  const stock = item.stockQuantity ?? 50;
  const isOutOfStock = stock <= 0 || !item.isAvailable;

  return (
    <div
      className={cn(
        "bento-card p-4 shadow-[3px_3px_0px_#000] flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all",
        isOutOfStock && "opacity-75"
      )}
    >
      {/* Left: Thumbnail & Details */}
      <div className="flex items-start gap-3.5">
        {/* Photo Thumbnail */}
        <div className="w-16 h-16 rounded-xl bg-[#0A0B0E] border-2 border-[#262B38] overflow-hidden shrink-0 flex items-center justify-center relative shadow-[2px_2px_0px_#000]">
          {item.photoUrl ? (
            <img
              src={item.photoUrl}
              alt={item.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <Utensils className="w-6 h-6 text-[#8E96A8] opacity-50" />
          )}
          {isOutOfStock && (
            <div className="absolute inset-0 bg-black/80 flex items-center justify-center text-[9px] font-mono font-extrabold text-[#FF3B30] uppercase">
              Sold Out
            </div>
          )}
        </div>

        {/* Info */}
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-extrabold text-sm text-[#F5F6FA]">
              {item.name}
            </h3>
            {item.category && (
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-[#0A0B0E] text-[#FFD700] border border-[#262B38]">
                {item.category.name}
              </span>
            )}
            {/* Live Stock Count Badge */}
            <span
              className={cn(
                "px-2 py-0.5 rounded text-[10px] font-mono font-bold border",
                stock > 10
                  ? "bg-[#00E599]/10 text-[#00E599] border-[#00E599]/30"
                  : stock > 0
                  ? "bg-[#FFD700]/10 text-[#FFD700] border-[#FFD700]/30"
                  : "bg-[#FF3B30]/10 text-[#FF3B30] border-[#FF3B30]/30"
              )}
            >
              📦 Stock: {stock} units
            </span>
          </div>

          {item.description && (
            <p className="text-xs text-[#8E96A8] line-clamp-1 max-w-md">
              {item.description}
            </p>
          )}

          {/* Allergens & Variants */}
          <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
            {item.allergens && item.allergens.length > 0 && (
              <div className="flex items-center gap-1">
                {item.allergens.map((alg) => (
                  <span
                    key={alg}
                    className="text-[10px] font-mono uppercase bg-[#262B38] text-[#8E96A8] border border-[#3A4154] px-1.5 py-0.2 rounded"
                  >
                    {alg}
                  </span>
                ))}
              </div>
            )}

            {item.variants && item.variants.length > 0 && (
              <span className="text-[10px] font-mono text-[#FF4F00] font-bold">
                • {item.variants.length} portion options
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Right: Price, Stock Toggle & Actions */}
      <div className="flex items-center justify-between md:justify-end gap-4 shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-[#262B38]">
        <div className="text-left md:text-right">
          <span className="text-[10px] font-mono uppercase text-[#8E96A8] block">Price</span>
          <span className="font-mono font-extrabold text-sm text-white">
            ₹{Number(item.price).toFixed(2)}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Availability Toggle */}
          <StockToggle
            itemId={item.id}
            isAvailable={item.isAvailable && stock > 0}
            onToggle={onToggleStock}
          />

          {/* Edit & Delete Controls */}
          {isOwner && (
            <>
              <button
                type="button"
                onClick={() => onEdit(item)}
                className="btn-3d-surface h-8 w-8 rounded-lg flex items-center justify-center text-[#8E96A8] hover:text-[#FFD700]"
                title="Edit dish recipe & stock"
              >
                <Edit2 className="w-3.5 h-3.5" />
              </button>

              {showDeleteConfirm ? (
                <div className="flex items-center gap-1 bg-[#0A0B0E] p-1 rounded-lg border border-[#FF3B30]">
                  <span className="text-[10px] font-mono text-[#FF3B30] font-bold px-1">Delete?</span>
                  <button
                    type="button"
                    disabled={isDeleting}
                    onClick={handleDelete}
                    className="h-6 px-2 text-[10px] font-mono font-bold bg-[#FF3B30] text-white rounded"
                  >
                    {isDeleting ? "..." : "Yes"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowDeleteConfirm(false)}
                    className="h-6 px-1.5 text-[10px] text-[#8E96A8] hover:text-white"
                  >
                    No
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowDeleteConfirm(true)}
                  className="btn-3d-surface h-8 w-8 rounded-lg flex items-center justify-center text-[#8E96A8] hover:text-[#FF3B30]"
                  title="Delete dish"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
