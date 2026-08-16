"use client";

import { TableBanner } from "@/components/customer/menu/TableBanner";
import { HighlightTiles } from "@/components/customer/menu/HighlightTiles";
import { MenuContainer } from "@/components/customer/menu/MenuContainer";
import { FloatingOrderWidget } from "@/components/customer/track/FloatingOrderWidget";

interface CustomerMenuClientProps {
  categories: any[];
  items: any[];
  tableNumber: string;
  tableId: string;
}

export function CustomerMenuClient({
  categories,
  items,
  tableNumber,
  tableId,
}: CustomerMenuClientProps) {
  return (
    <div className="min-h-screen pb-28 bg-[var(--bg-base)]">
      <TableBanner tableNum={tableNumber} />
      <HighlightTiles />
      <MenuContainer categories={categories} items={items} />
      <FloatingOrderWidget tableId={tableId} />
    </div>
  );
}
