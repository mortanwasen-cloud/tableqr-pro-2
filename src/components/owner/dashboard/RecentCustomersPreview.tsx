import { UserCheck } from "lucide-react";

export function RecentCustomersPreview() {
  const dummyCustomers = [
    { session: "SESSION-4891", table: "T-04", amount: "₹1,450.00", time: "5m ago" },
    { session: "SESSION-9102", table: "T-12", amount: "₹620.00", time: "18m ago" },
    { session: "SESSION-3321", table: "T-01", amount: "₹2,180.00", time: "34m ago" },
  ];

  return (
    <div className="bento-card col-span-1 flex flex-col shadow-[4px_4px_0px_#000]">
      <div className="p-4 border-b border-[#262B38] bg-[#0A0B0E]/60 rounded-t-2xl">
        <h3 className="text-sm font-extrabold uppercase tracking-tight text-[#F5F6FA]">
          Recent Active Tables
        </h3>
      </div>

      <div className="p-0 flex-1 overflow-y-auto divide-y divide-[#262B38]">
        {dummyCustomers.map((cust, i) => (
          <div key={i} className="p-3.5 flex items-center justify-between hover:bg-[#1A1F2C] transition-colors">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-[#0A0B0E] border border-[#262B38] flex items-center justify-center text-[#FFD700]">
                <UserCheck className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-mono font-bold text-white">{cust.session}</p>
                <p className="text-[10px] font-mono text-[#8E96A8]">{cust.table} • {cust.time}</p>
              </div>
            </div>
            <span className="text-xs font-mono font-extrabold text-[#00E599]">{cust.amount}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
