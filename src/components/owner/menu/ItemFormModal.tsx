"use client";

import { useState, useEffect } from "react";
import { MenuItemType } from "./ItemRow";
import { Button } from "@/components/ui/button";
import { X, Plus, Trash2, Image as ImageIcon, Sparkles, Layers } from "lucide-react";
import { cn } from "@/lib/utils";

interface ItemFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (itemData: any) => Promise<void>;
  initialItem?: MenuItemType | null;
  categories: Array<{ id: string; name: string }>;
}

const COMMON_ALLERGENS = [
  "Gluten",
  "Dairy",
  "Eggs",
  "Nuts",
  "Peanuts",
  "Soy",
  "Fish",
  "Shellfish",
  "Sesame",
];

export function ItemFormModal({
  isOpen,
  onClose,
  onSave,
  initialItem,
  categories,
}: ItemFormModalProps) {
  const [name, setName] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [price, setPrice] = useState("");
  const [stockQuantity, setStockQuantity] = useState<number | string>(50);
  const [description, setDescription] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");
  const [isAvailable, setIsAvailable] = useState(true);
  const [allergens, setAllergens] = useState<string[]>([]);
  const [variants, setVariants] = useState<Array<{ name: string; extraPrice: number | string }>>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (initialItem) {
      setName(initialItem.name || "");
      setCategoryId(initialItem.categoryId || (categories[0]?.id ?? ""));
      setPrice(initialItem.price ? String(initialItem.price) : "");
      setStockQuantity(initialItem.stockQuantity !== undefined ? initialItem.stockQuantity : 50);
      setDescription(initialItem.description || "");
      setPhotoUrl(initialItem.photoUrl || "");
      setIsAvailable(initialItem.isAvailable ?? true);
      setAllergens(initialItem.allergens || []);
      setVariants(
        initialItem.variants?.map((v) => ({
          name: v.name,
          extraPrice: v.extraPrice,
        })) || []
      );
    } else {
      setName("");
      setCategoryId(categories[0]?.id || "");
      setPrice("");
      setStockQuantity(50);
      setDescription("");
      setPhotoUrl("");
      setIsAvailable(true);
      setAllergens([]);
      setVariants([]);
    }
    setError(null);
  }, [initialItem, categories, isOpen]);

  if (!isOpen) return null;

  const toggleAllergen = (alg: string) => {
    setAllergens((prev) =>
      prev.includes(alg) ? prev.filter((a) => a !== alg) : [...prev, alg]
    );
  };

  const handleAddVariant = () => {
    setVariants((prev) => [...prev, { name: "", extraPrice: 0 }]);
  };

  const handleUpdateVariant = (index: number, field: "name" | "extraPrice", value: any) => {
    setVariants((prev) =>
      prev.map((v, i) => (i === index ? { ...v, [field]: value } : v))
    );
  };

  const handleRemoveVariant = (index: number) => {
    setVariants((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError("Item name is required.");
      return;
    }

    if (!categoryId) {
      setError("Please select a category.");
      return;
    }

    const numPrice = parseFloat(price);
    if (isNaN(numPrice) || numPrice <= 0) {
      setError("Please enter a valid positive price.");
      return;
    }

    const numStock = parseInt(String(stockQuantity), 10);
    if (isNaN(numStock) || numStock < 0) {
      setError("Please enter a valid non-negative stock quantity.");
      return;
    }

    for (const v of variants) {
      if (!v.name.trim()) {
        setError("All variants must have a name.");
        return;
      }
    }

    try {
      setIsSubmitting(true);
      await onSave({
        id: initialItem?.id,
        name: name.trim(),
        categoryId,
        price: numPrice,
        stockQuantity: numStock,
        description: description.trim() || null,
        photoUrl: photoUrl.trim() || null,
        isAvailable: numStock > 0 ? isAvailable : false,
        allergens,
        variants: variants.map((v) => ({
          name: v.name.trim(),
          extraPrice: parseFloat(String(v.extraPrice)) || 0,
        })),
      });
      onClose();
    } catch (err: any) {
      setError(err.message || "Failed to save item.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl bg-[#14171F] border-2 border-[#262B38] shadow-2xl p-6 sm:p-8 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#262B38] pb-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-xl bg-[#FF4F00] text-white border border-black shadow-[2px_2px_0px_#000]">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold font-display uppercase tracking-tight text-[#F5F6FA]">
                {initialItem ? "Edit Catalog Dish & Stock" : "Add New Catalog Dish"}
              </h2>
              <p className="text-xs font-mono text-[#8E96A8]">
                Manage dish recipe, pricing, inventory stock, and portion sizing
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-[#8E96A8] hover:text-white p-1.5 rounded-lg border border-[#262B38] bg-[#0A0B0E]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-[#FF3B30]/10 border border-[#FF3B30]/30 text-[#FF8080] text-xs font-mono">
              {error}
            </div>
          )}

          {/* Row 1: Name and Category */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-mono font-bold uppercase text-[#FFD700]">
                Dish Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Smoked Truffle Butter Chicken"
                className="w-full h-10 px-3 rounded-xl bg-[#0A0B0E] border-2 border-[#262B38] text-xs font-mono text-white focus:outline-none focus:border-[#FF4F00]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-mono font-bold uppercase text-[#FFD700]">
                Category *
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full h-10 px-3 rounded-xl bg-[#0A0B0E] border-2 border-[#262B38] text-xs font-mono text-white focus:outline-none focus:border-[#FF4F00]"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id} className="bg-[#0A0B0E] text-white">
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Row 2: Price & Inventory Stock Quantity */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-mono font-bold uppercase text-[#FFD700]">
                Base Price (₹) *
              </label>
              <input
                type="number"
                step="0.01"
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="380.00"
                className="w-full h-10 px-3 rounded-xl bg-[#0A0B0E] border-2 border-[#262B38] text-xs font-mono text-white focus:outline-none focus:border-[#FF4F00]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-mono font-bold uppercase text-[#00E599] flex items-center justify-between">
                <span>Inventory Stock (Portions) *</span>
                <span className="text-[10px] text-[#8E96A8]">Auto-deducted on order</span>
              </label>
              <input
                type="number"
                min="0"
                required
                value={stockQuantity}
                onChange={(e) => setStockQuantity(e.target.value)}
                placeholder="50"
                className="w-full h-10 px-3 rounded-xl bg-[#0A0B0E] border-2 border-[#00E599]/40 text-xs font-mono text-[#00E599] font-bold focus:outline-none focus:border-[#00E599]"
              />
            </div>
          </div>

          {/* Row 3: Photo URL */}
          <div className="space-y-1.5">
            <label className="text-xs font-mono font-bold uppercase text-[#FFD700] flex items-center justify-between">
              <span>Photo URL or Path</span>
              {photoUrl && <span className="text-[10px] text-[#00E599]">Preview Active</span>}
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={photoUrl}
                onChange={(e) => setPhotoUrl(e.target.value)}
                placeholder="/images/dishes/butter-chicken.jpg"
                className="flex-1 h-10 px-3 rounded-xl bg-[#0A0B0E] border-2 border-[#262B38] text-xs font-mono text-white focus:outline-none focus:border-[#FF4F00]"
              />
              {photoUrl && (
                <div className="w-10 h-10 rounded-xl overflow-hidden border-2 border-[#262B38] shrink-0">
                  <img src={photoUrl} alt="Preview" className="w-full h-full object-cover" />
                </div>
              )}
            </div>
          </div>

          {/* Row 4: Description */}
          <div className="space-y-1.5">
            <label className="text-xs font-mono font-bold uppercase text-[#FFD700]">
              Description
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Slow-simmered 24hr in tomato makhani with artisanal butter..."
              className="w-full p-3 rounded-xl bg-[#0A0B0E] border-2 border-[#262B38] text-xs font-mono text-white focus:outline-none focus:border-[#FF4F00]"
            />
          </div>

          {/* Row 5: Allergens */}
          <div className="space-y-2">
            <label className="text-xs font-mono font-bold uppercase text-[#FFD700] block">
              Allergen Tags
            </label>
            <div className="flex flex-wrap gap-1.5">
              {COMMON_ALLERGENS.map((alg) => {
                const selected = allergens.includes(alg);
                return (
                  <button
                    type="button"
                    key={alg}
                    onClick={() => toggleAllergen(alg)}
                    className={cn(
                      "px-2.5 py-1 rounded-lg text-xs font-mono uppercase font-bold transition-all border",
                      selected
                        ? "bg-[#FFD700] text-black border-black shadow-[1px_1px_0px_#000]"
                        : "bg-[#0A0B0E] text-[#8E96A8] border-[#262B38] hover:border-white/40"
                    )}
                  >
                    {selected && "✓ "}
                    {alg}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Row 6: Custom Variants */}
          <div className="space-y-2.5 pt-2 border-t border-[#262B38]">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-xs font-mono font-bold uppercase text-[#FFD700]">
                  Variants & Portion Options
                </h4>
                <p className="text-[11px] font-mono text-[#8E96A8]">
                  Extra Cheese, Large Portion, Chef Truffle Glaze
                </p>
              </div>
              <button
                type="button"
                onClick={handleAddVariant}
                className="btn-3d-surface px-2.5 py-1 text-xs font-mono font-bold uppercase rounded-lg inline-flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Portion</span>
              </button>
            </div>

            {variants.length > 0 && (
              <div className="space-y-2 bg-[#0A0B0E] p-3 rounded-xl border border-[#262B38]">
                {variants.map((v, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <input
                      type="text"
                      placeholder="e.g. Half / Full / 2 Portions"
                      value={v.name}
                      onChange={(e) => handleUpdateVariant(index, "name", e.target.value)}
                      className="flex-1 h-8 px-2.5 rounded-lg bg-[#14171F] border border-[#262B38] text-xs font-mono text-white focus:outline-none"
                    />
                    <div className="flex items-center gap-1 w-28">
                      <span className="text-xs font-mono text-[#8E96A8]">+₹</span>
                      <input
                        type="number"
                        step="0.01"
                        placeholder="0.00"
                        value={v.extraPrice}
                        onChange={(e) => handleUpdateVariant(index, "extraPrice", e.target.value)}
                        className="w-full h-8 px-2 rounded-lg bg-[#14171F] border border-[#262B38] text-xs font-mono text-white focus:outline-none"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveVariant(index)}
                      className="text-[#8E96A8] hover:text-[#FF3B30] p-1 rounded"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#262B38]">
            <button
              type="button"
              onClick={onClose}
              className="btn-3d-surface h-10 px-4 text-xs font-mono font-bold uppercase rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-3d-ember h-10 px-5 text-xs font-extrabold uppercase rounded-xl"
            >
              {isSubmitting ? "Saving..." : initialItem ? "Save Changes & Stock" : "Create Dish & Stock"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
