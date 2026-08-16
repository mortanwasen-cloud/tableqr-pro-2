"use client";

import { useState } from "react";
import { DishCard } from "./DishCard";
import { cn } from "@/lib/utils";

interface Variant {
  id: string;
  name: string;
  extraPrice: string;
  isAvailable: boolean;
}

interface Category {
  id: string;
  name: string;
}

interface MenuItem {
  id: string;
  categoryId: string;
  name: string;
  description: string | null;
  photoUrl: string | null;
  price: string;
  isAvailable: boolean;
  allergens: string[];
  variants: Variant[];
}

interface MenuContainerProps {
  categories: Category[];
  items: MenuItem[];
}

export function MenuContainer({ categories, items }: MenuContainerProps) {
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [dietaryFilter, setDietaryFilter] = useState<"all" | "veg" | "spicy">("all");

  const filteredItems = items
    .filter((item) => activeCategory === "all" || item.categoryId === activeCategory)
    .filter((item) => {
      if (dietaryFilter === "veg") return item.allergens?.includes("veg");
      if (dietaryFilter === "spicy") return item.allergens?.includes("spicy");
      return true;
    });

  return (
    <section className="w-full max-w-4xl mx-auto pb-24">
      {/* Sticky Category & Dietary Filter Toolbar */}
      <div className="sticky top-[61px] z-20 bg-[#0A0B0E]/95 backdrop-blur-md border-b border-[#262B38] px-4 py-2.5 space-y-2">
        {/* Category Pills */}
        <div className="flex gap-2 overflow-x-auto scrollbar-none pb-0.5">
          <button
            type="button"
            onClick={() => setActiveCategory("all")}
            className={cn(
              "px-3.5 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-all whitespace-nowrap",
              activeCategory === "all"
                ? "btn-3d-ember"
                : "bg-[#14171F] border border-[#262B38] text-[#8E96A8] hover:text-white"
            )}
          >
            All Items ({items.length})
          </button>

          {categories.map((cat) => {
            const count = items.filter((i) => i.categoryId === cat.id).length;
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.id)}
                className={cn(
                  "px-3.5 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-all whitespace-nowrap",
                  isActive
                    ? "btn-3d-ember"
                    : "bg-[#14171F] border border-[#262B38] text-[#8E96A8] hover:text-white"
                )}
              >
                {cat.name} ({count})
              </button>
            );
          })}
        </div>

        {/* Dietary Filter Tags */}
        <div className="flex items-center gap-1.5 pt-0.5">
          <span className="text-[10px] font-mono font-bold text-[#5A6275] uppercase mr-1">
            Filter:
          </span>
          {[
            { id: "all", label: "All Flavors" },
            { id: "veg", label: "🌱 Veg Only" },
            { id: "spicy", label: "🔥 Spicy Only" },
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setDietaryFilter(f.id as any)}
              className={cn(
                "px-2 py-0.5 rounded text-[10px] font-mono font-semibold transition-colors",
                dietaryFilter === f.id
                  ? "bg-[#FFD700] text-black font-bold"
                  : "bg-[#14171F] text-[#8E96A8] border border-[#262B38]"
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Bento Grid of Menu Items */}
      <div className="px-4 py-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-extrabold uppercase tracking-tight text-[#F5F6FA] flex items-center gap-2">
            <span>
              {activeCategory === "all"
                ? "Full Catalog"
                : categories.find((c) => c.id === activeCategory)?.name}
            </span>
            <span className="text-xs font-mono text-[#FF4F00] font-bold">
              [{filteredItems.length}]
            </span>
          </h2>
        </div>

        {filteredItems.length === 0 ? (
          <div className="text-center py-12 text-[#8E96A8] border-2 border-dashed border-[#262B38] rounded-2xl bg-[#14171F]/40 p-6">
            <p className="text-xs font-mono">No dishes match your selected filter.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5">
            {filteredItems.map((dish) => (
              <DishCard
                key={dish.id}
                id={dish.id}
                name={dish.name}
                price={dish.price}
                description={dish.description}
                tags={dish.allergens}
                imageUrl={dish.photoUrl}
                isAvailable={dish.isAvailable}
                variants={dish.variants}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
