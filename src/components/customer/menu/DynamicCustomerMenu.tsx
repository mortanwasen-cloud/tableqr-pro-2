"use client";

import dynamic from "next/dynamic";

export const DynamicCustomerMenu = dynamic(
  () =>
    import("@/components/customer/menu/CustomerMenuClient").then(
      (mod) => mod.CustomerMenuClient
    ),
  { ssr: false }
);
