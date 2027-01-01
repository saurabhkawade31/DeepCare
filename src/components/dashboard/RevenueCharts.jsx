import React, { useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { formatCompactINR, formatINR } from '../../utils/formatters';

export default function RevenueCharts({ monthlyAnalytics }) {
  const [range, setRange] = useState('12M');

  const chartData = useMemo(() => {
    if (range === '3M') return monthlyAnalytics.slice(-3);
    if (range === '6M') return monthlyAnalytics.slice(-6);
    return monthlyAnalytics;
  }, [monthlyAnalytics, range]);

  const totalRevenueRange = useMemo(
    () => chartData.reduce((sum, m) => sum + m.revenue, 0),
    [chartData]
  );

  const totalOrdersRange = useMemo(
    () => chartData.reduce((sum, m) => sum + m.orders, 0),
    [chartData]
  );

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
      {/* Monthly Revenue Area/Line Chart */}
      <div className="xl:col-span-7 card-surface p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <div>
            <h3 className="text-base font-semibold text-[#1B2B22]">
              Revenue Analytics
            </h3>
            <p className="text-xs text-[#718078] mt-0.5">
              Period Revenue:{' '}
              <span className="font-semibold text-[#123B2A]">
                {formatINR(totalRevenueRange)}
              </span>{' '}
              across {totalOrdersRange} orders
            </p>
          </div>

          <div className="inline-flex items-center p-1 rounded-xl bg-[#F5F7F5] border border-[#E5EBE6] self-start">
            {['3M', '6M', '12M'].map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setRange(opt)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                  range === opt
                    ? 'bg-white text-[#123B2A] shadow-sm border border-[#E5EBE6]'
                    : 'text-[#718078] hover:text-[#1B2B22]'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>

        <div className="h-[265px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 8, right: 8, left: -10, bottom: 0 }}>
              <defs>
                <linearGradient id="dripRevenueFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#159B62" stopOpacity={0.28} />
                  <stop offset="95%" stopColor="#159B62" stopOpacity={0.01} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5EBE6" vertical={false} />
              <XAxis
                dataKey="month"
                tick={{ fontSize: 11, fill: '#718078' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tickFormatter={(v) => formatCompactINR(v)}
                tick={{ fontSize: 11, fill: '#718078' }}
                axisLine={false}
                tickLine={false}
                width={66}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#123B2A',
                  border: 'none',
                  borderRadius: '12px',
                  color: '#FFFFFF',
                  fontSize: '12px',
                  boxShadow: '0 10px 25px rgba(18,59,42,0.2)',
                }}
                itemStyle={{ color: '#A3D977' }}
                formatter={(val) => [formatINR(val), 'Revenue']}
              />
              <Area
                type="monotone"
                dataKey="revenue"
                stroke="#159B62"
                strokeWidth={2.6}
                fillOpacity={1}
                fill="url(#dripRevenueFill)"
                activeDot={{ r: 5, fill: '#123B2A', stroke: '#A3D977', strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Sales vs Purchases Comparison Bar Chart */}
      <div className="xl:col-span-5 card-surface p-5">
        <div className="flex items-start justify-between gap-2 mb-5">
          <div>
            <h3 className="text-base font-semibold text-[#1B2B22]">
              Sales vs Purchases
            </h3>
            <p className="text-xs text-[#718078] mt-0.5">
              Cash flow comparison ({range})
            </p>
          </div>
          <div className="flex items-center gap-3 text-[11px] font-medium">
            <span className="inline-flex items-center gap-1.5 text-[#1B2B22]">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#159B62]" />
              Sales
            </span>
            <span className="inline-flex items-center gap-1.5 text-[#718078]">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#A3D977]" />
              Purchases
            </span>
          </div>
        </div>

        <div className="h-[265px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 8, right: 4, left: -12, bottom: 0 }} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5EBE6" vertical={false} />
              <XAxis
                dataKey="month"
                tick={{ fontSize: 11, fill: '#718078' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tickFormatter={(v) => formatCompactINR(v)}
                tick={{ fontSize: 11, fill: '#718078' }}
                axisLine={false}
                tickLine={false}
                width={64}
              />
              <Tooltip
                cursor={{ fill: '#F5F7F5' }}
                contentStyle={{
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #E5EBE6',
                  borderRadius: '12px',
                  fontSize: '12px',
                  boxShadow: '0 8px 20px rgba(18,59,42,0.08)',
                }}
                formatter={(val, name) => [
                  formatINR(val),
                  name === 'revenue' ? 'Sales' : 'Purchases',
                ]}
              />
              <Bar dataKey="revenue" fill="#159B62" radius={[6, 6, 0, 0]} maxBarSize={18} />
              <Bar dataKey="purchases" fill="#A3D977" radius={[6, 6, 0, 0]} maxBarSize={18} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
