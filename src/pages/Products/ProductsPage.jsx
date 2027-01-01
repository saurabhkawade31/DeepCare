import React, { useState, useMemo } from 'react';
import { Plus, Search, Pencil, Trash2, Package, CheckCircle2, AlertTriangle, XCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PRODUCT_CATEGORIES } from '../../data/seedData';
import PageHeader from '../../components/common/PageHeader';
import StatCard from '../../components/common/StatCard';
import DataTable from '../../components/common/DataTable';
import StatusBadge from '../../components/common/StatusBadge';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import ProductFormModal from '../../components/forms/ProductFormModal';
import { formatINR } from '../../utils/formatters';
import { useDebounce } from '../../hooks/useDebounce';

export default function ProductsPage() {
  const { products, addProduct, updateProduct, deleteProduct } = useApp();

  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 200);
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortKey, setSortKey] = useState('name');
  const [sortDir, setSortDir] = useState('asc');
  const [page, setPage] = useState(1);
  const pageSize = 7;

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const getStatus = (p) =>
    p.stock <= 0 ? 'Out of Stock' : p.stock <= p.minStock ? 'Low Stock' : 'In Stock';

  const enriched = useMemo(
    () => products.map((p) => ({ ...p, status: getStatus(p) })),
    [products]
  );

  const filtered = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    return enriched
      .filter((p) => {
        if (categoryFilter !== 'All' && p.category !== categoryFilter) return false;
        if (statusFilter !== 'All' && p.status !== statusFilter) return false;
        if (!q) return true;
        return (
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        const av = a[sortKey];
        const bv = b[sortKey];
        const cmp =
          typeof av === 'number'
            ? av - bv
            : String(av).localeCompare(String(bv));
        return sortDir === 'asc' ? cmp : -cmp;
      });
  }, [enriched, debouncedSearch, categoryFilter, statusFilter, sortKey, sortDir]);

  const paginated = useMemo(
    () => filtered.slice((page - 1) * pageSize, page * pageSize),
    [filtered, page]
  );

  const handleSort = (key) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

  const counts = useMemo(() => {
    const inStock = enriched.filter((p) => p.status === 'In Stock').length;
    const lowStock = enriched.filter((p) => p.status === 'Low Stock').length;
    const outStock = enriched.filter((p) => p.status === 'Out of Stock').length;
    return { inStock, lowStock, outStock };
  }, [enriched]);

  const columns = [
    {
      key: 'sku',
      label: 'Product Code',
      sortable: true,
      render: (r) => (
        <span className="font-mono text-xs font-semibold text-[#123B2A] bg-[#F5F7F5] px-2 py-0.5 rounded-md border border-[#E5EBE6]">
          {r.sku}
        </span>
      ),
    },
    {
      key: 'name',
      label: 'Product Name',
      sortable: true,
      render: (r) => (
        <div>
          <p className="font-semibold text-[#1B2B22]">{r.name}</p>
          <p className="text-[11px] text-[#718078]">Unit: {r.unit}</p>
        </div>
      ),
    },
    { key: 'category', label: 'Category', sortable: true },
    { key: 'brand', label: 'Brand', sortable: true },
    {
      key: 'purchasePrice',
      label: 'Purchase Price',
      align: 'right',
      sortable: true,
      render: (r) => <span className="tabular-nums text-[#718078]">{formatINR(r.purchasePrice)}</span>,
    },
    {
      key: 'sellingPrice',
      label: 'Selling Price',
      align: 'right',
      sortable: true,
      render: (r) => <span className="font-semibold tabular-nums">{formatINR(r.sellingPrice)}</span>,
    },
    {
      key: 'gstPercent',
      label: 'GST',
      align: 'center',
      render: (r) => <span className="text-xs font-medium">{r.gstPercent}%</span>,
    },
    {
      key: 'stock',
      label: 'Available Stock',
      align: 'right',
      sortable: true,
      render: (r) => (
        <span className="font-bold tabular-nums">
          {r.stock} <span className="text-xs font-normal text-[#718078]">{r.unit}</span>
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
      key: 'actions',
      label: 'Actions',
      align: 'center',
      render: (r) => (
        <div className="inline-flex items-center gap-1">
          <button
            type="button"
            onClick={() => {
              setEditing(r);
              setModalOpen(true);
            }}
            className="p-1.5 rounded-lg text-[#516258] hover:text-[#123B2A] hover:bg-[#F5F7F5]"
            title="Edit Product"
          >
            <Pencil className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setDeleteTarget(r)}
            className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50"
            title="Delete Product"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Product Management"
        subtitle="Manage drip irrigation catalog, SKUs, GST rates, and supplier/retail pricing"
        actions={
          <button
            type="button"
            onClick={() => {
              setEditing(null);
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#159B62] hover:bg-[#118252] text-white text-sm font-semibold shadow-sm"
          >
            <Plus className="w-4 h-4" />
            Add Product
          </button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Products" value={products.length} icon={Package} accent="forest" />
        <StatCard title="In Stock" value={counts.inStock} icon={CheckCircle2} accent="emerald" />
        <StatCard title="Low Stock" value={counts.lowStock} icon={AlertTriangle} accent="amber" />
        <StatCard title="Out of Stock" value={counts.outStock} icon={XCircle} accent="rose" />
      </div>

      <div className="card-surface overflow-hidden">
        <div className="p-4 border-b border-[#E5EBE6] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#718078] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search SKU, product name, brand..."
              className="w-full pl-9 pr-4 py-2 text-sm rounded-xl border border-[#E5EBE6] bg-[#FAFBF9] focus:bg-white focus:outline-none focus:border-[#159B62]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value);
                setPage(1);
              }}
              className="px-3 py-2 text-xs font-medium rounded-xl border border-[#E5EBE6] bg-white focus:outline-none focus:border-[#159B62]"
            >
              <option value="All">All Categories</option>
              {PRODUCT_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="px-3 py-2 text-xs font-medium rounded-xl border border-[#E5EBE6] bg-white focus:outline-none focus:border-[#159B62]"
            >
              <option value="All">All Stock Status</option>
              <option value="In Stock">In Stock</option>
              <option value="Low Stock">Low Stock</option>
              <option value="Out of Stock">Out of Stock</option>
            </select>
          </div>
        </div>

        <DataTable
          columns={columns}
          data={paginated}
          sortKey={sortKey}
          sortDir={sortDir}
          onSort={handleSort}
          currentPage={page}
          pageSize={pageSize}
          totalItems={filtered.length}
          onPageChange={setPage}
        />
      </div>

      <ProductFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        initialData={editing}
        onSave={(payload) => {
          if (editing) {
            updateProduct(editing.id, payload);
          } else {
            addProduct(payload);
          }
        }}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteProduct(deleteTarget.id)}
        title="Delete Product"
        message={`Remove "${deleteTarget?.name}" (${deleteTarget?.sku}) from your product catalog?`}
      />
    </div>
  );
}
