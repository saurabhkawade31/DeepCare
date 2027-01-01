import React from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';

export default function StatCard({
  title,
  value,
  change,
  comparison = 'vs last month',
  icon: Icon,
  variant = 'default',
  accent = 'emerald',
  onClick,
}) {
  const isPositive = typeof change === 'number' ? change >= 0 : true;
  const formattedChange =
    change !== undefined && change !== null
      ? `${change >= 0 ? '+' : ''}${change}%`
      : null;

  const isFeatured = variant === 'featured';

  const iconBgMap = {
    emerald: 'bg-[#EBF7F1] text-[#159B62]',
    forest: 'bg-[#123B2A]/10 text-[#123B2A]',
    amber: 'bg-amber-50 text-amber-600',
    rose: 'bg-rose-50 text-rose-600',
    sky: 'bg-sky-50 text-sky-600',
  };

  return (
    <div
      onClick={onClick}
      className={`rounded-2xl p-4 sm:p-5 transition-all duration-200 ${
        onClick ? 'cursor-pointer' : ''
      } ${
        isFeatured
          ? 'bg-[#123B2A] text-white border border-[#123B2A] shadow-md shadow-[#123B2A]/15 hover:shadow-lg'
          : 'bg-white border border-[#E5EBE6] hover:border-[#C7DACD] hover:shadow-md hover:shadow-[#123B2A]/5'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p
            className={`text-xs font-medium tracking-wide uppercase truncate ${
              isFeatured ? 'text-[#A3D977]' : 'text-[#718078]'
            }`}
          >
            {title}
          </p>
          <p
            className={`mt-2 text-2xl font-bold tracking-tight tabular-nums ${
              isFeatured ? 'text-white' : 'text-[#1B2B22]'
            }`}
          >
            {value}
          </p>
        </div>

        {Icon && (
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
              isFeatured ? 'bg-white/10 text-[#A3D977]' : iconBgMap[accent] || iconBgMap.emerald
            }`}
          >
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>

      {formattedChange && (
        <div className="mt-3.5 flex items-center gap-2 text-xs">
          <span
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-semibold ${
              isFeatured
                ? 'bg-white/15 text-[#A3D977]'
                : isPositive
                  ? 'bg-[#EBF7F1] text-[#159B62]'
                  : 'bg-rose-50 text-rose-600'
            }`}
          >
            {isPositive ? (
              <TrendingUp className="w-3 h-3" />
            ) : (
              <TrendingDown className="w-3 h-3" />
            )}
            {formattedChange}
          </span>
          <span className={isFeatured ? 'text-white/70' : 'text-[#718078]'}>{comparison}</span>
        </div>
      )}
    </div>
  );
}
