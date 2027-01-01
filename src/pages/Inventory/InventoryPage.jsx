import React, { useState, useMemo } from 'react';
import {
  Boxes,
  AlertTriangle,
  XCircle,
  ArrowDownToLine,
  ArrowUpFromLine,
  SlidersHorizontal,
  Search,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import PageHeader from '../../components/common/PageHeader';
import StatCard from '../../components/common/StatCard';
import DataTable from '../../components/common/DataTable';
import StatusBadge from '../../components/common/StatusBadge';
import StockAdjustModal from '../../components/forms/StockAdjustModal';
import { formatDate, formatINR } from '../../utils/formatters';

export default function InventoryPage() {
  const { products, stockTransactions, recordStockMovement } = useApp();

  const [activeTab, setActiveTab] = useState('All'); // All | Low Stock | Out of Stock | History
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 7;

  const [adjustOpen, setAdjustOpen] = useState(false);
  const [adjustType, setAdjustType] = useState('Inward');
  const [selectedProdId, setSelectedProdId] = useState('');

  const getStatus = (p) =>
    p.stock <= 0 ? 'Out of Stock' : p.stock <= p.minStock ? 'Low Stock' : 'In Stock';

  const stats = useMemo(() => {
    const totalUnits = products.reduce((s, p) => s + Number(p.stock), 0);
    const lowStock = products.filter((p) => p.stock > 0 && p.stock <= p.minStock).length;
    const outOfStock = products.filter((p) => p.stock <= 0).length;
    const valuation = products.reduce(
      (s, p) => s + Number(p.stock) * Number(p.purchasePrice),
      0
    );
    return { totalUnits, lowStock, outOfStock, valuation };
  }, [products]);

  const filteredStock = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products
      .map((p) => ({ ...p, status: getStatus(p) }))
      .filter((p) => {
        if (activeTab === 'Low Stock' && p.status !== 'Low Stock') return false;
        if (activeTab === 'Out of Stock' && p.status !== 'Out of Stock') return false;
        if (!q) return true;
        return (
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
        );
      });
  }, [products, activeTab, search]);

  const filteredHistory = useMemo(() => {
    const q = search.trim().toLowerCase();
    return stockTransactions.filter((t) => {
      if (!q) return true;
      return (
        t.productName.toLowerCase().includes(q) ||
        t.reference.toLowerCase().includes(q) ||
        t.type.toLowerCase().includes(q)
      );
    });
  }, [stockTransactions, search]);

  const stockColumns = [
    {
      key: 'name',
      label: 'Product Name',
      render: (r) => (
        <div>
          <p className="font-semibold text-[#1B2B22]">{r.name}</p>
          <p className="text-[11px] font-mono text-[#718078]">{r.sku} • {r.brand}</p>
        </div>
      ),
    },
    { key: 'category', label: 'Category' },
    {
      key: 'stockLevel',
      label: 'Stock Level',
      render: (r) => {
        const cap = Math.max(r.minStock * 3, r.stock, 1);
        const pct = Math.min(100, Math.round((r.stock / cap) * 100));
        const barColor =
          r.status === 'Out of Stock'
            ? 'bg-rose-500'
            : r.status === 'Low Stock'
              ? 'bg-amber-500'
              : 'bg-[#159B62]';
        return (
          <div className="min-w-[170px]">
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="font-bold tabular-nums text-[#1B2B22]">
                {r.stock} {r.unit}
              </span>
              <span className="text-[11px] text-[#718078]">Min: {r.minStock}</span>
            </div>
            <div className="h-2 w-full rounded-full bg-[#E5EBE6] overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${barColor}`}
                style={{ width: `${Math.max(r.stock > 0 ? 6 : 0, pct)}%` }}
              />
            </div>
          </div>
        );
      },
    },
    {
      key: 'valuation',
      label: 'Stock Value',
      align: 'right',
      render: (r) => (
        <span className="font-semibold tabular-nums">
          {formatINR(r.stock * r.purchasePrice)}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      align: 'center',
      render: (r) => <StatusBadge status={r.status} size="xs" />,
    },
    {
      key: 'action',
      label: 'Quick Adjust',
      align: 'center',
      render: (r) => (
        <button
          type="button"
          onClick={() => {
            setSelectedProdId(r.id);
            setAdjustType('Inward');
            setAdjustOpen(true);
          }}
          className="px-2.5 py-1 rounded-lg bg-[#EBF7F1] text-[#159B62] text-xs font-semibold hover:bg-[#D5EFE2]"
        >
          + Adjust
        </button>
      ),
    },
  ];

  const historyColumns = [
    {
      key: 'date',
      label: 'Date',
      render: (r) => <span className="text-xs text-[#718078]">{formatDate(r.date)}</span>,
    },
    {
      key: 'productName',
      label: 'Product',
      render: (r) => <span className="font-semibold text-[#1B2B22]">{r.productName}</span>,
    },
    {
      key: 'type',
      label: 'Transaction Type',
      align: 'center',
      render: (r) => <StatusBadge status={r.type} size="xs" />,
    },
    {
      key: 'quantity',
      label: 'Quantity',
      align: 'right',
      render: (r) => (
        <span
          className={`font-bold tabular-nums ${
            r.type === 'Outward' || r.quantity < 0 ? 'text-rose-600' : 'text-[#159B62]'
          }`}
        >
          {r.type === 'Outward' ? `-${r.quantity}` : r.quantity > 0 ? `+${r.quantity}` : r.quantity}
        </span>
      ),
    },
    {
      key: 'reference',
      label: 'Reference #',
      render: (r) => (
        <span className="font-mono text-xs text-[#123B2A] bg-[#F5F7F5] px-2 py-0.5 rounded border border-[#E5EBE6]">
          {r.reference}
        </span>
      ),
    },
    {
      key: 'notes',
      label: 'Notes',
      render: (r) => <span className="text-xs text-[#718078]">{r.notes}</span>,
    },
  ];

  const isHistory = activeTab === 'History';
  const activeRows = isHistory ? filteredHistory : filteredStock;
  const paginatedRows = activeRows.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Stock & Inventory"
        subtitle="Real-time warehouse stock levels, low-stock alerts, and inward/outward transaction log"
        actions={
          <>
            <button
              type="button"
              onClick={() => {
                setSelectedProdId('');
                setAdjustType('Inward');
                setAdjustOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#159B62] hover:bg-[#118252] text-white text-xs sm:text-sm font-semibold shadow-sm"
            >
              <ArrowDownToLine className="w-4 h-4" />
              Stock Inward
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedProdId('');
                setAdjustType('Outward');
                setAdjustOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E5EBE6] bg-white hover:bg-[#F5F7F5] text-xs sm:text-sm font-semibold"
            >
              <ArrowUpFromLine className="w-4 h-4 text-sky-600" />
              Stock Outward
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedProdId('');
                setAdjustType('Adjustment');
                setAdjustOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E5EBE6] bg-white hover:bg-[#F5F7F5] text-xs sm:text-sm font-semibold"
            >
              <SlidersHorizontal className="w-4 h-4 text-amber-600" />
              Adjustment
            </button>
          </>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Inventory Valuation"
          value={formatINR(stats.valuation)}
          icon={Boxes}
          accent="forest"
          variant="featured"
        />
        <StatCard
          title="Total Stock Units"
          value={stats.totalUnits}
          icon={Boxes}
          accent="emerald"
        />
        <StatCard
          title="Low Stock Items"
          value={stats.lowStock}
          icon={AlertTriangle}
          accent="amber"
          onClick={() => {
            setActiveTab('Low Stock');
            setPage(1);
          }}
        />
        <StatCard
          title="Out of Stock"
          value={stats.outOfStock}
          icon={XCircle}
          accent="rose"
          onClick={() => {
            setActiveTab('Out of Stock');
            setPage(1);
          }}
        />
      </div>

      <div className="card-surface overflow-hidden">
        <div className="p-4 border-b border-[#E5EBE6] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Tabs */}
          <div className="flex flex-wrap items-center gap-1.5">
            {['All', 'Low Stock', 'Out of Stock', 'History'].map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => {
                  setActiveTab(tab);
                  setPage(1);
                }}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                  activeTab === tab
                    ? 'bg-[#123B2A] text-white'
                    : 'bg-[#F5F7F5] text-[#516258] hover:text-[#123B2A]'
                }`}
              >
                {tab === 'All'
                  ? `Current Stock (${products.length})`
                  : tab === 'History'
                    ? `Transaction History (${stockTransactions.length})`
                    : tab}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="w-4 h-4 text-[#718078] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder={isHistory ? 'Search reference or product...' : 'Search stock items...'}
              className="w-full pl-9 pr-4 py-2 text-sm rounded-xl border border-[#E5EBE6] bg-[#FAFBF9] focus:bg-white focus:outline-none focus:border-[#159B62]"
            />
          </div>
        </div>

        <DataTable
          columns={isHistory ? historyColumns : stockColumns}
          data={paginatedRows}
          currentPage={page}
          pageSize={pageSize}
          totalItems={activeRows.length}
          onPageChange={setPage}
        />
      </div>

      <StockAdjustModal
        isOpen={adjustOpen}
        onClose={() => setAdjustOpen(false)}
        products={products}
        defaultType={adjustType}
        defaultProductId={selectedProdId}
        onSave={recordStockMovement}
      />
    </div>
  );
}
