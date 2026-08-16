import { LiveOrderBoard } from "@/components/owner/orders/LiveOrderBoard";

export const metadata = {
  title: "Live Order Board | TableQR Pro",
  description: "Real-time kitchen order management board",
};

export default function LiveOrdersPage() {
  return <LiveOrderBoard />;
}
