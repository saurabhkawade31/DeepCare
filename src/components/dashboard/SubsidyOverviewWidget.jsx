import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';
import { ArrowUpRight, FileBadge2 } from 'lucide-react';
import { formatCompactINR } from '../../utils/formatters';

export default function SubsidyOverviewWidget({ subsidies }) {
  const stats = useMemo(() => {
    const total = subsidies.length;
    const completed = subsidies.filter((s) => s.status === 'Subsidy Received').length;
    const approved = subsidies.filter((s) => s.status === 'Approved').length;
    const rejected = subsidies.filter((s) => s.status === 'Rejected').length;
    const pending = total - completed - approved - rejected;
    const estimatedTotal = subsidies.reduce((sum, s) => sum + (Number(s.estimatedSubsidy) || 0), 0);

    return { total, pending, approved, rejected, completed, estimatedTotal };
  }, [subsidies]);

  const pieData =
    stats.total === 0
      ? [{ name: 'No Applications', value: 1, color: '#E5EBE6' }]
      : [
          { name: 'Pending / Active', value: stats.pending, color: '#F59E0B' },
          { name: 'Approved', value: stats.approved, color: '#159B62' },
          { name: 'Completed (DBT)', value: stats.completed, color: '#123B2A' },
          { name: 'Rejected', value: stats.rejected, color: '#EF4444' },
        ].filter((d) => d.value > 0);

  return (
    <div className="card-surface p-5 flex flex-col justify-between">
      <div className="flex items-start justify-between gap-2 mb-4">
        <div>
          <div className="flex items-center gap-2">
            <FileBadge2 className="w-4 h-4 text-[#159B62]" />
            <h3 className="text-base font-semibold text-[#1B2B22]">
              Subsidy Overview
            </h3>
          </div>
          <p className="text-xs text-[#718078] mt-0.5">
            Est. Pipeline: <span className="font-semibold text-[#123B2A]">{formatCompactINR(stats.estimatedTotal)}</span>
          </p>
        </div>
        <Link
          to="/subsidy"
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#159B62] hover:text-[#123B2A]"
        >
          Manage
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
        {/* Donut */}
        <div className="relative h-44 flex items-center justify-center">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={pieData}
                innerRadius={52}
                outerRadius={74}
                paddingAngle={3}
                dataKey="value"
                stroke="none"
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: '#123B2A',
                  border: 'none',
                  borderRadius: '10px',
                  color: '#fff',
                  fontSize: '12px',
                }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="text-2xl font-bold text-[#1B2B22] tabular-nums">
              {stats.total}
            </span>
            <span className="text-[11px] text-[#718078]">Applications</span>
          </div>
        </div>

        {/* Breakdown Pills */}
        <div className="space-y-2.5">
          {[
            { label: 'Total Applications', val: stats.total, dot: 'bg-slate-400', bg: 'bg-[#F5F7F5]' },
            { label: 'Pending / In-Progress', val: stats.pending, dot: 'bg-amber-500', bg: 'bg-amber-50/70' },
            { label: 'Approved', val: stats.approved, dot: 'bg-[#159B62]', bg: 'bg-[#EBF7F1]' },
            { label: 'Completed (Received)', val: stats.completed, dot: 'bg-[#123B2A]', bg: 'bg-[#123B2A]/5' },
            { label: 'Rejected', val: stats.rejected, dot: 'bg-rose-500', bg: 'bg-rose-50/70' },
          ].map((row) => (
            <div
              key={row.label}
              className={`flex items-center justify-between px-3 py-1.5 rounded-xl ${row.bg}`}
            >
              <span className="inline-flex items-center gap-2 text-xs font-medium text-[#1B2B22]">
                <span className={`w-2 h-2 rounded-full ${row.dot}`} />
                {row.label}
              </span>
              <span className="text-xs font-bold text-[#1B2B22] tabular-nums">
                {row.val}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
