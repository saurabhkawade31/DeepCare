import React from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowUpRight } from 'lucide-react';
import StatusBadge from '../common/StatusBadge';

export default function LowStockWidget({ products }) {
  const alerts = products
    .filter((p) => p.stock <= p.minStock)
    .sort((a, b) => a.stock - b.stock)
    .slice(0, 5);

  return (
    <div className="card-surface p-5 flex flex-col">
      <div className="flex items-start justify-between gap-2 mb-4">
        <div>
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-500" />
            <h3 className="text-base font-semibold text-[#1B2B22]">
              Low Stock Alert
            </h3>
          </div>
          <p className="text-xs text-[#718078] mt-0.5">
            Items at or below minimum threshold
          </p>
        </div>
        <Link
          to="/inventory"
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#159B62] hover:text-[#123B2A]"
        >
          Restock
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {alerts.length === 0 ? (
        <div className="flex-1 flex items-center justify-center py-8 text-xs text-[#718078]">
          All products have healthy inventory levels.
        </div>
      ) : (
        <div className="space-y-3">
          {alerts.map((item) => {
            const status = item.stock === 0 ? 'Out of Stock' : 'Low Stock';
            const pct = Math.min(100, Math.round((item.stock / Math.max(1, item.minStock)) * 100));
            return (
              <div
                key={item.id}
                className="p-3 rounded-xl border border-[#E5EBE6] bg-[#FAFBF9] hover:border-[#C7DACD] transition-colors"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#1B2B22] truncate">
                      {item.name}
                    </p>
                    <p className="text-[11px] text-[#718078] mt-0.5">
                      Available:{' '}
                      <span className="font-semibold text-[#1B2B22] tabular-nums">
                        {item.stock} {item.unit}
                      </span>{' '}
                      / Min: {item.minStock}
                    </p>
                  </div>
                  <StatusBadge status={status} size="xs" />
                </div>
                <div className="mt-2 h-1.5 w-full rounded-full bg-[#E5EBE6] overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      item.stock === 0 ? 'bg-rose-500' : 'bg-amber-500'
                    }`}
                    style={{ width: `${Math.max(4, pct)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
