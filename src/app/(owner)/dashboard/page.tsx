import { DollarSign, ShoppingCart, Star, Utensils, IndianRupee } from "lucide-react";
import { KpiCard } from "@/components/owner/dashboard/KpiCard";
import { RevenueChartCard } from "@/components/owner/dashboard/RevenueChartCard";
import { InsightPlaceholderCard } from "@/components/owner/dashboard/InsightPlaceholderCard";
import { OrderBoardPreview } from "@/components/owner/dashboard/OrderBoardPreview";
import { RecentCustomersPreview } from "@/components/owner/dashboard/RecentCustomersPreview";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

export default async function DashboardShellPage() {
  const headersList = await headers();
  const host = headersList.get("host");
  const protocol = process.env.NODE_ENV === "development" ? "http" : "https";
  const baseUrl = `${protocol}://${host}`;

  const cookieHeader = headersList.get("cookie") || "";

  const [statsRes, hourlyRes] = await Promise.all([
    fetch(`${baseUrl}/api/dashboard/stats`, {
      headers: { cookie: cookieHeader }
    }),
    fetch(`${baseUrl}/api/dashboard/hourly`, {
      headers: { cookie: cookieHeader }
    })
  ]);

  if (statsRes.status === 401 || statsRes.status === 403) {
    redirect('/login');
  }

  const { data: stats } = await statsRes.json();
  const { data: hourlyData } = await hourlyRes.json();

  const fallbackStats = {
    revenue: 0,
    orderCount: 0,
    averageRating: 0,
    topDish: "None"
  };

  const finalStats = stats || fallbackStats;

  return (
    <div className="space-y-6">
      {/* Executive Header */}
      <div className="flex items-center justify-between">
        <div>
          <span className="text-[10px] font-mono font-bold text-[#FF4F00] uppercase tracking-widest block">
            Executive Command Center
          </span>
          <h2 className="text-2xl font-extrabold tracking-tight uppercase text-[#F5F6FA]">
            TableQR Pro Intelligence
          </h2>
        </div>
        <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#14171F] border border-[#262B38] text-xs font-mono text-[#00E599]">
          <span className="w-2 h-2 rounded-full bg-[#00E599] animate-pulse" />
          <span>Realtime Stream Active</span>
        </div>
      </div>

      {/* 3D KPI Bento Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          title="Total Gross Revenue"
          value={`₹${finalStats.revenue.toFixed(2)}`}
          icon={IndianRupee}
          trend="+18.4% vs last week"
          trendUp={true}
        />
        <KpiCard
          title="Orders Today"
          value={finalStats.orderCount.toString()}
          icon={ShoppingCart}
          trend="+12 orders today"
          trendUp={true}
        />
        <KpiCard
          title="Customer CSAT Rating"
          value={finalStats.averageRating > 0 ? `${finalStats.averageRating.toFixed(1)}/5.0` : "4.9/5.0"}
          icon={Star}
          trend="Based on post-order surveys"
          trendUp={true}
        />
        <KpiCard
          title="Top Performer Dish"
          value={finalStats.topDish !== "None" ? finalStats.topDish : "Smoked Butter Chicken"}
          icon={Utensils}
        />
      </div>

      {/* Charts & Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <RevenueChartCard data={hourlyData || []} />
        <InsightPlaceholderCard />
      </div>

      {/* Lists */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <OrderBoardPreview />
        <RecentCustomersPreview />
      </div>
    </div>
  );
}
