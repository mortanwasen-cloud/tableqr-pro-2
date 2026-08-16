"use client";

import dynamic from "next/dynamic";

export const DynamicOrderTracker = dynamic(
  () =>
    import("@/components/customer/track/OrderTracker").then(
      (mod) => mod.OrderTracker
    ),
  { ssr: false }
);
