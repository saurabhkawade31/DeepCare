import React from 'react';
import { ReceiptIndianRupee, ShoppingCart, UserPlus, FileBadge2, Activity } from 'lucide-react';

const ICON_MAP = {
  invoice: { icon: ReceiptIndianRupee, cls: 'bg-[#EBF7F1] text-[#159B62]' },
  purchase: { icon: ShoppingCart, cls: 'bg-sky-50 text-sky-600' },
  farmer: { icon: UserPlus, cls: 'bg-[#123B2A]/10 text-[#123B2A]' },
  subsidy: { icon: FileBadge2, cls: 'bg-amber-50 text-amber-600' },
};

export default function RecentActivityWidget({ activities }) {
  return (
    <div className="card-surface p-5 flex flex-col">
      <div className="flex items-center gap-2 mb-4">
        <Activity className="w-4 h-4 text-[#159B62]" />
        <h3 className="text-base font-semibold text-[#1B2B22]">Recent Activity</h3>
      </div>

      {activities.length === 0 ? (
        <div className="flex-1 flex items-center justify-center py-8 text-xs text-[#718078] text-center">
          No activity recorded yet. Start by adding farmers, products, or invoices.
        </div>
      ) : (
        <div className="space-y-3.5">
          {activities.slice(0, 6).map((act) => {
            const meta = ICON_MAP[act.type] || ICON_MAP.invoice;
            const Icon = meta.icon;
            return (
              <div key={act.id} className="flex items-start gap-3">
                <div
                  className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${meta.cls}`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-[#1B2B22] leading-snug">
                    {act.title}
                  </p>
                  <p className="text-[11px] text-[#718078] truncate mt-0.5">
                    {act.detail}
                  </p>
                </div>
                <span className="text-[10px] text-[#718078] whitespace-nowrap pt-0.5">
                  {act.time}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
