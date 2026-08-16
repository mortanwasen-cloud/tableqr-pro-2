"use client";

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

interface HourlyData {
  time: string;
  revenue: number;
}

export function RevenueChartCard({ data }: { data: HourlyData[] }) {
  return (
    <div className="bento-card p-6 col-span-1 lg:col-span-2 shadow-[4px_4px_0px_#000] flex flex-col justify-between">
      <div className="flex items-center justify-between mb-4">
        <div>
          <span className="text-[10px] font-mono font-bold text-[#FF4F00] uppercase tracking-widest block">
            Executive Velocity
          </span>
          <h3 className="text-base font-extrabold uppercase tracking-tight text-[#F5F6FA]">
            Today's Revenue Stream
          </h3>
        </div>
        <span className="px-2.5 py-1 rounded bg-[#0A0B0E] border border-[#262B38] text-[11px] font-mono text-[#FFD700] font-bold">
          24H Timeline
        </span>
      </div>

      <div className="h-[240px] w-full">
        {data.length === 0 ? (
          <div className="flex items-center justify-center h-full text-[#8E96A8] text-xs font-mono border-2 border-dashed border-[#262B38] rounded-xl bg-[#0A0B0E]/40">
            No sales transactions logged today yet.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#262B38" vertical={false} />
              <XAxis dataKey="time" stroke="#8E96A8" fontSize={11} fontFamily="Space Mono" tickLine={false} axisLine={false} />
              <YAxis stroke="#8E96A8" fontSize={11} fontFamily="Space Mono" tickLine={false} axisLine={false} tickFormatter={(value) => `₹${value}`} />
              <Tooltip
                contentStyle={{ backgroundColor: '#14171F', borderColor: '#FF4F00', borderRadius: '8px', border: '1.5px solid #FF4F00', fontFamily: 'Space Mono' }}
                itemStyle={{ color: '#F5F6FA', fontWeight: 'bold' }}
                formatter={(value: any) => {
                  const numValue = Number(value);
                  return isNaN(numValue) ? [`₹0.00`, 'Revenue'] : [`₹${numValue.toFixed(2)}`, 'Revenue'];
                }}
              />
              <Line type="monotone" dataKey="revenue" stroke="#FF4F00" strokeWidth={3} dot={{ r: 4, fill: '#FF4F00', stroke: '#000000', strokeWidth: 1.5 }} activeDot={{ r: 6, fill: '#FFD700' }} />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
