import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, ShoppingCart, CheckCircle2, Clock, IndianRupee } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import PageHeader from '../../components/common/PageHeader';
import StatCard from '../../components/common/StatCard';
import DataTable from '../../components/common/DataTable';
import StatusBadge from '../../components/common/StatusBadge';
import { formatDate, formatINR } from '../../utils/formatters';

export default function PurchasesPage() {
  const { purchases, completePurchaseOrder } = useApp();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [page, setPage] = useState(1);
  const pageSize = 7;

  const stats = useMemo(() => {
    const total = purchases.reduce((s, p) => s + Number(p.grandTotal), 0);
    const completed = purchases.filter((p) => p.status === 'Completed').length;
    const pendingPay = purchases.reduce(
      (s, p) => s + Math.max(0, Number(p.grandTotal) - Number(p.paidAmount || 0)),
      0
    );
    return { total, completed, pendingPay };
  }, [purchases]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return purchases.filter((p) => {
      if (statusFilter !== 'All' && p.paymentStatus !== statusFilter) return false;
      if (!q) return true;
      return (
        p.id.toLowerCase().includes(q) ||
        p.supplierName.toLowerCase().includes(q)
      );
    });
  }, [purchases, search, statusFilter]);

  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  const columns = [
    {
      key: 'id',
      label: 'Purchase Order #',
      render: (r) => <span className="font-mono text-xs font-bold text-[#123B2A]">{r.id}</span>,
    },
    {
      key: 'supplierName',
      label: 'Supplier',
      render: (r) => (
        <div>
          <p className="font-semibold text-[#1B2B22]">{r.supplierName}</p>
          <p className="text-[11px] text-[#718078]">{r.items.length} products</p>
        </div>
      ),
    },
    {
      key: 'date',
      label: 'Date',
      render: (r) => <span className="text-xs text-[#718078]">{formatDate(r.date)}</span>,
    },
    {
      key: 'grandTotal',
      label: 'Total Amount',
      align: 'right',
      render: (r) => <span className="font-bold tabular-nums">{formatINR(r.grandTotal)}</span>,
    },
    {
      key: 'paymentStatus',
      label: 'Payment',
      align: 'center',
      render: (r) => <StatusBadge status={r.paymentStatus} size="xs" />,
    },
    {
      key: 'status',
      label: 'Order Status',
      align: 'center',
      render: (r) => <StatusBadge status={r.status} size="xs" />,
    },
    {
      key: 'actions',
      label: 'Actions',
      align: 'center',
      render: (r) =>
        r.status !== 'Completed' ? (
          <button
            type="button"
            onClick={() => completePurchaseOrder(r.id)}
            className="px-2.5 py-1 rounded-lg bg-[#EBF7F1] text-[#159B62] text-xs font-semibold hover:bg-[#D5EFE2]"
          >
            Mark Received
          </button>
        ) : (
          <span className="text-xs text-[#718078]">Stock Added</span>
        ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Purchase Management"
        subtitle="Create supplier purchase entries and replenish drip irrigation stock automatically"
        actions={
          <Link
            to="/purchases/new"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#159B62] hover:bg-[#118252] text-white text-sm font-semibold shadow-sm"
          >
            <Plus className="w-4 h-4" />
            Create Purchase
          </Link>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          variant="featured"
          title="Total Purchase Value"
          value={formatINR(stats.total)}
          icon={IndianRupee}
        />
        <StatCard
          title="Completed Stock Entries"
          value={`${stats.completed} / ${purchases.length}`}
          icon={CheckCircle2}
          accent="emerald"
        />
        <StatCard
          title="Unpaid on Recent POs"
          value={formatINR(stats.pendingPay)}
          icon={Clock}
          accent="amber"
        />
      </div>

      <div className="card-surface overflow-hidden">
        <div className="p-4 border-b border-[#E5EBE6] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#718078] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search PO number or supplier..."
              className="w-full pl-9 pr-4 py-2 text-sm rounded-xl border border-[#E5EBE6] bg-[#FAFBF9] focus:bg-white focus:outline-none focus:border-[#159B62]"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 text-xs font-medium rounded-xl border border-[#E5EBE6] bg-white"
          >
            <option value="All">All Payment Statuses</option>
            <option value="Paid">Paid</option>
            <option value="Partial">Partial</option>
            <option value="Unpaid">Unpaid</option>
          </select>
        </div>

        <DataTable
          columns={columns}
          data={paginated}
          currentPage={page}
          pageSize={pageSize}
          totalItems={filtered.length}
          onPageChange={setPage}
          emptyTitle="No purchases recorded"
          emptyDescription="Create a purchase order to replenish product inventory."
        />
      </div>
    </div>
  );
}
