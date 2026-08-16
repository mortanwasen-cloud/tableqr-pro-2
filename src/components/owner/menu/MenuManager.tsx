"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { ItemRow, MenuItemType } from "./ItemRow";
import { ItemFormModal } from "./ItemFormModal";
import { CategoryModal } from "./CategoryModal";
import { UtensilsCrossed, Plus, Search, FolderPlus, RefreshCw, AlertCircle, CheckCircle2, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface CategoryType {
  id: string;
  name: string;
  sortOrder: number;
  isActive?: boolean;
}

export function MenuManager() {
  const [categories, setCategories] = useState<CategoryType[]>([]);
  const [items, setItems] = useState<MenuItemType[]>([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [isItemModalOpen, setIsItemModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItemType | null>(null);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);

  const loadMenuData = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const [catRes, itemsRes] = await Promise.all([
        fetch("/api/menu/categories"),
        fetch("/api/menu/items?include_unavailable=true"),
      ]);

      const [catJson, itemsJson] = await Promise.all([
        catRes.json(),
        itemsRes.json(),
      ]);

      if (!catRes.ok || catJson.error) {
        throw new Error(catJson.error || "Failed to load categories");
      }
      if (!itemsRes.ok || itemsJson.error) {
        throw new Error(itemsJson.error || "Failed to load menu items");
      }

      setCategories(catJson.data || []);
      setItems(itemsJson.data || []);
    } catch (err: any) {
      setError(err.message || "Failed to load menu data");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMenuData();
  }, [loadMenuData]);

  const handleToggleStock = async (itemId: string, nextAvailable: boolean) => {
    const previousItems = [...items];
    setItems((prev) =>
      prev.map((it) => (it.id === itemId ? { ...it, isAvailable: nextAvailable } : it))
    );

    try {
      const res = await fetch(`/api/menu/items/${itemId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isAvailable: nextAvailable }),
      });

      const json = await res.json();
      if (!res.ok || json.error) {
        throw new Error(json.error || "Failed to update item availability");
      }
    } catch (err: any) {
      setItems(previousItems);
      alert(`Stock update failed: ${err.message}`);
    }
  };

  const handleSaveItem = async (itemData: any) => {
    const isEdit = !!itemData.id;
    const url = isEdit ? `/api/menu/items/${itemData.id}` : "/api/menu/items";
    const method = isEdit ? "PATCH" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(itemData),
    });

    const json = await res.json();
    if (!res.ok || json.error) {
      throw new Error(json.error || `Failed to ${isEdit ? "update" : "create"} item`);
    }

    await loadMenuData();
  };

  const handleDeleteItem = async (itemId: string) => {
    const res = await fetch(`/api/menu/items/${itemId}`, {
      method: "DELETE",
    });

    const json = await res.json();
    if (!res.ok || json.error) {
      alert(`Failed to delete item: ${json.error || "Unknown error"}`);
      return;
    }

    setItems((prev) => prev.filter((i) => i.id !== itemId));
  };

  const handleCreateCategory = async (catData: { name: string; sortOrder: number }) => {
    const res = await fetch("/api/menu/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(catData),
    });

    const json = await res.json();
    if (!res.ok || json.error) {
      throw new Error(json.error || "Failed to create category");
    }

    await loadMenuData();
  };

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchesCategory =
        selectedCategoryId === "all" || item.categoryId === selectedCategoryId;
      const matchesSearch =
        !searchQuery.trim() ||
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.category?.name.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [items, selectedCategoryId, searchQuery]);

  const totalItems = items.length;
  const inStockCount = items.filter((i) => i.isAvailable).length;
  const soldOutCount = totalItems - inStockCount;

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bento-card p-5 shadow-[4px_4px_0px_#000]">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-[#FF4F00] text-black flex items-center justify-center border-2 border-black shadow-[2px_2px_0px_#000]">
            <UtensilsCrossed className="w-6 h-6 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-extrabold text-[#F5F6FA] uppercase tracking-tight">
                Menu & Stock Manager
              </h1>
              <span className="px-2 py-0.5 rounded bg-[#0A0B0E] border border-[#262B38] text-xs font-mono text-[#FFD700] font-bold">
                {totalItems} Dishes
              </span>
            </div>
            <p className="text-xs font-mono text-[#8E96A8] mt-0.5">
              Instant 1-click 86 stock toggle & digital catalog organizer
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-2 bg-[#0A0B0E] px-3 py-1.5 rounded-lg border border-[#262B38] text-xs font-mono">
            <span className="flex items-center gap-1 text-[#00E599] font-bold">
              <CheckCircle2 className="w-3.5 h-3.5" /> {inStockCount} Active
            </span>
            <span className="text-[#262B38]">|</span>
            <span className="flex items-center gap-1 text-[#FF3B30] font-bold">
              <XCircle className="w-3.5 h-3.5" /> {soldOutCount} Sold Out
            </span>
          </div>

          <button
            type="button"
            onClick={() => setIsCategoryModalOpen(true)}
            className="btn-3d-surface h-9 px-3 text-xs font-mono font-bold uppercase rounded-lg flex items-center gap-1.5"
          >
            <FolderPlus className="w-4 h-4" />
            <span>+ Category</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setEditingItem(null);
              setIsItemModalOpen(true);
            }}
            className="btn-3d-ember h-9 px-3.5 text-xs font-mono font-bold uppercase rounded-lg flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>+ New Dish</span>
          </button>

          <button
            type="button"
            onClick={loadMenuData}
            disabled={isLoading}
            className="btn-3d-surface h-9 w-9 rounded-lg flex items-center justify-center text-[#8E96A8] hover:text-white"
          >
            <RefreshCw className={cn("w-4 h-4", isLoading && "animate-spin")} />
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-[#14171F] p-3 rounded-xl border border-[#262B38] shadow-[2px_2px_0px_#000]">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
          <button
            type="button"
            onClick={() => setSelectedCategoryId("all")}
            className={cn(
              "px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase whitespace-nowrap transition-all",
              selectedCategoryId === "all"
                ? "btn-3d-ember"
                : "bg-[#0A0B0E] text-[#8E96A8] border border-[#262B38] hover:text-white"
            )}
          >
            All ({totalItems})
          </button>
          {categories.map((cat) => {
            const count = items.filter((i) => i.categoryId === cat.id).length;
            const isSelected = selectedCategoryId === cat.id;
            return (
              <button
                type="button"
                key={cat.id}
                onClick={() => setSelectedCategoryId(cat.id)}
                className={cn(
                  "px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase whitespace-nowrap transition-all",
                  isSelected
                    ? "btn-3d-ember"
                    : "bg-[#0A0B0E] text-[#8E96A8] border border-[#262B38] hover:text-white"
                )}
              >
                {cat.name} ({count})
              </button>
            );
          })}
        </div>

        <div className="relative min-w-[220px]">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#8E96A8]" />
          <input
            type="text"
            placeholder="Filter catalog..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-8 pl-8 pr-3 rounded-lg bg-[#0A0B0E] border border-[#262B38] text-xs font-mono text-white placeholder-[#5A6275] focus:outline-none focus:border-[#FF4F00]"
          />
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-[#FF3B30]/10 border border-[#FF3B30]/30 text-[#FF8080] text-xs font-mono flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-[#FF3B30]" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={loadMenuData}
            className="btn-3d-surface px-3 py-1 text-xs font-bold uppercase rounded"
          >
            Retry
          </button>
        </div>
      )}

      {/* Items Grid */}
      {isLoading ? (
        <div className="p-16 text-center rounded-2xl bg-[#14171F] border border-[#262B38] text-xs font-mono text-[#8E96A8] flex flex-col items-center justify-center gap-2">
          <RefreshCw className="w-6 h-6 animate-spin text-[#FF4F00]" />
          <span>Synchronizing catalog...</span>
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="p-16 text-center rounded-2xl bg-[#14171F] border-2 border-dashed border-[#262B38] space-y-2">
          <UtensilsCrossed className="w-10 h-10 text-[#8E96A8] mx-auto opacity-40" />
          <h3 className="font-bold text-sm text-[#F5F6FA] uppercase">No dishes found</h3>
          <p className="text-xs font-mono text-[#8E96A8]">
            {searchQuery ? `No matches for "${searchQuery}"` : "Click '+ New Dish' above to create an item."}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredItems.map((item) => (
            <ItemRow
              key={item.id}
              item={item}
              onEdit={(it) => {
                setEditingItem(it);
                setIsItemModalOpen(true);
              }}
              onDelete={handleDeleteItem}
              onToggleStock={handleToggleStock}
              isOwner={true}
            />
          ))}
        </div>
      )}

      <ItemFormModal
        isOpen={isItemModalOpen}
        onClose={() => {
          setIsItemModalOpen(false);
          setEditingItem(null);
        }}
        onSave={handleSaveItem}
        initialItem={editingItem}
        categories={categories}
      />

      <CategoryModal
        isOpen={isCategoryModalOpen}
        onClose={() => setIsCategoryModalOpen(false)}
        onSave={handleCreateCategory}
        existingCategories={categories}
      />
    </div>
  );
}
