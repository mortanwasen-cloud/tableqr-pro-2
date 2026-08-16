import Link from "next/link";
import { Clock, ArrowRight, ShoppingBag } from "lucide-react";

interface OrderPreviewItem {
  id: string;
  table: string;
  items: number;
  time: string;
  status: string;
  total: string;
}

export function OrderBoardPreview() {
  const sampleOrders: OrderPreviewItem[] = [
    { id: "#TK-8492", table: "Table 4", items: 3, time: "2m ago", status: "preparing", total: "₹1,450.00" },
    { id: "#TK-3019", table: "Table 2", items: 2, time: "6m ago", status: "pending", total: "₹620.00" },
    { id: "#TK-5510", table: "Table 7", items: 4, time: "12m ago", status: "ready", total: "₹2,180.00" },
  ];

  return (
    <div className="bento-card col-span-1 lg:col-span-2 flex flex-col shadow-[4px_4px_0px_#000]">
      <div className="p-4 border-b border-[#262B38] flex justify-between items-center bg-[#0A0B0E]/60 rounded-t-2xl">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-[#FF4F00] flex items-center justify-center border border-black text-white">
            <ShoppingBag className="w-4 h-4" />
          </div>
          <h3 className="text-sm font-extrabold uppercase tracking-tight text-[#F5F6FA]">
            Live Kitchen Queue
          </h3>
        </div>
        <Link
          href="/dashboard/orders"
          className="btn-3d-surface px-2.5 py-1 rounded text-[11px] font-mono font-bold uppercase flex items-center gap-1 text-[#FFD700]"
        >
          <span>Open Full Board</span>
          <ArrowRight className="w-3 h-3" />
        </Link>
      </div>

      <div className="p-0 flex-1 overflow-y-auto divide-y divide-[#262B38]">
        {sampleOrders.map((order) => (
          <Link
            key={order.id}
            href="/dashboard/orders"
            className="p-3.5 flex items-center justify-between hover:bg-[#1A1F2C] transition-colors"
          >
            <div className="flex items-center gap-3">
              <span className="px-2 py-0.5 rounded bg-[#FFD700] text-black font-mono font-extrabold text-xs border border-black">
                {order.table.toUpperCase()}
              </span>
              <div>
                <span className="text-xs font-mono font-bold text-white block">{order.id}</span>
                <span className="text-[10px] text-[#8E96A8] font-mono">{order.items} Items</span>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="text-right">
                <span className="text-xs font-mono font-bold text-[#FF4F00] block">{order.total}</span>
                <span className="text-[10px] text-[#8E96A8] font-mono flex items-center justify-end gap-1">
                  <Clock className="w-3 h-3" /> {order.time}
                </span>
              </div>

              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded uppercase bg-[#0A0B0E] text-white border border-[#262B38]">
                {order.status}
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
