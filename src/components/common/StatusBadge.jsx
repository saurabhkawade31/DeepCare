import React from 'react';

const STATUS_STYLES = {
  // Stock
  'In Stock': 'bg-[#EBF7F1] text-[#118252] border-[#C9EBD8]',
  'Low Stock': 'bg-amber-50 text-amber-700 border-amber-200',
  'Out of Stock': 'bg-rose-50 text-rose-700 border-rose-200',

  // Payments / Orders
  Paid: 'bg-[#EBF7F1] text-[#118252] border-[#C9EBD8]',
  Partial: 'bg-amber-50 text-amber-700 border-amber-200',
  Unpaid: 'bg-rose-50 text-rose-700 border-rose-200',
  Pending: 'bg-amber-50 text-amber-700 border-amber-200',
  Completed: 'bg-[#EBF7F1] text-[#118252] border-[#C9EBD8]',
  Ordered: 'bg-sky-50 text-sky-700 border-sky-200',

  // Stock tx types
  Inward: 'bg-[#EBF7F1] text-[#118252] border-[#C9EBD8]',
  Outward: 'bg-sky-50 text-sky-700 border-sky-200',
  Adjustment: 'bg-amber-50 text-amber-700 border-amber-200',

  // Subsidy statuses
  'New Registration': 'bg-slate-100 text-slate-700 border-slate-200',
  'Documents Pending': 'bg-amber-50 text-amber-700 border-amber-200',
  'Application Submitted': 'bg-sky-50 text-sky-700 border-sky-200',
  'Pre-Sanction': 'bg-indigo-50 text-indigo-700 border-indigo-200',
  'Material Purchased': 'bg-cyan-50 text-cyan-700 border-cyan-200',
  'Installation Completed': 'bg-teal-50 text-teal-700 border-teal-200',
  'Inspection Pending': 'bg-orange-50 text-orange-700 border-orange-200',
  Approved: 'bg-[#EBF7F1] text-[#159B62] border-[#BDE5CF]',
  'Subsidy Received': 'bg-[#123B2A] text-[#A3D977] border-[#123B2A]',
  Rejected: 'bg-rose-50 text-rose-700 border-rose-200',
};

const DOT_STYLES = {
  'In Stock': 'bg-[#159B62]',
  Paid: 'bg-[#159B62]',
  Completed: 'bg-[#159B62]',
  Approved: 'bg-[#159B62]',
  'Subsidy Received': 'bg-[#A3D977]',
  'Low Stock': 'bg-amber-500',
  Partial: 'bg-amber-500',
  Pending: 'bg-amber-500',
  'Documents Pending': 'bg-amber-500',
  'Inspection Pending': 'bg-orange-500',
  'Out of Stock': 'bg-rose-500',
  Unpaid: 'bg-rose-500',
  Rejected: 'bg-rose-500',
};

export default function StatusBadge({ status, showDot = true, size = 'sm' }) {
  const cls =
    STATUS_STYLES[status] || 'bg-slate-100 text-slate-700 border-slate-200';
  const dotCls = DOT_STYLES[status] || 'bg-current';
  const sizeCls =
    size === 'xs'
      ? 'px-2 py-0.5 text-[11px]'
      : 'px-2.5 py-1 text-xs';

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-medium rounded-full border whitespace-nowrap ${cls} ${sizeCls}`}
    >
      {showDot && <span className={`w-1.5 h-1.5 rounded-full ${dotCls}`} />}
      {status}
    </span>
  );
}
