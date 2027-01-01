import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, Eye, Pencil, Trash2, Truck, IndianRupee, AlertCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import PageHeader from '../../components/common/PageHeader';
import StatCard from '../../components/common/StatCard';
import DataTable from '../../components/common/DataTable';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import SupplierFormModal from '../../components/forms/SupplierFormModal';
import { formatINR } from '../../utils/formatters';

export default function SuppliersPage() {
  const { suppliers, addSupplier, updateSupplier, deleteSupplier } = useApp();
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 7;

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const stats = useMemo(() => {
    const totalPurchased = suppliers.reduce((s, sup) => s + Number(sup.totalPurchases || 0), 0);
    const totalOutstanding = suppliers.reduce(
      (s, sup) => s + Number(sup.outstandingBalance || 0),
      0
    );
    const withDues = suppliers.filter((s) => Number(s.outstandingBalance) > 0).length;
    return { totalPurchased, totalOutstanding, withDues };
  }, [suppliers]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return suppliers.filter((s) => {
      if (!q) return true;
      return (
        s.companyName.toLowerCase().includes(q) ||
        s.name.toLowerCase().includes(q) ||
        s.mobile.includes(q) ||
        (s.gstin || '').toLowerCase().includes(q)
      );
    });
  }, [suppliers, search]);

  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  const columns = [
    {
      key: 'companyName',
      label: 'Company Name',
      render: (r) => (
        <div>
          <p className="font-semibold text-[#1B2B22]">{r.companyName}</p>
          <p className="text-[11px] text-[#718078]">{r.address}</p>
        </div>
      ),
    },
    { key: 'name', label: 'Supplier Name' },
    { key: 'mobile', label: 'Mobile Number', cellClassName: 'tabular-nums' },
    {
      key: 'gstin',
      label: 'GSTIN',
      render: (r) => (
        <span className="font-mono text-xs text-[#516258]">{r.gstin || '—'}</span>
      ),
    },
    {
      key: 'totalPurchases',
      label: 'Total Purchases',
      align: 'right',
      render: (r) => (
        <span className="font-semibold tabular-nums">{formatINR(r.totalPurchases)}</span>
      ),
    },
    {
      key: 'outstandingBalance',
      label: 'Outstanding Balance',
      align: 'right',
      render: (r) => (
        <span
          className={`font-bold tabular-nums ${
            r.outstandingBalance > 0 ? 'text-rose-600' : 'text-[#159B62]'
          }`}
        >
          {formatINR(r.outstandingBalance)}
        </span>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      align: 'center',
      render: (r) => (
        <div className="inline-flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            onClick={() => navigate(`/suppliers/${r.id}`)}
            className="p-1.5 rounded-lg text-[#516258] hover:text-[#159B62] hover:bg-[#EBF7F1]"
            title="View Supplier Details"
          >
            <Eye className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              setEditing(r);
              setModalOpen(true);
            }}
            className="p-1.5 rounded-lg text-[#516258] hover:bg-[#F5F7F5]"
            title="Edit"
          >
            <Pencil className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setDeleteTarget(r)}
            className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50"
            title="Delete"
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
        title="Supplier Management"
        subtitle="Manage drip irrigation manufacturers, regional depots, GSTINs, and payables"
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
            Add Supplier
          </button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard title="Active Suppliers" value={suppliers.length} icon={Truck} accent="forest" />
        <StatCard
          title="Lifetime Purchases"
          value={formatINR(stats.totalPurchased)}
          icon={IndianRupee}
          accent="emerald"
        />
        <StatCard
          title={`Outstanding Payables (${stats.withDues} due)`}
          value={formatINR(stats.totalOutstanding)}
          icon={AlertCircle}
          accent="amber"
        />
      </div>

      <div className="card-surface overflow-hidden">
        <div className="p-4 border-b border-[#E5EBE6]">
          <div className="relative max-w-md">
            <Search className="w-4 h-4 text-[#718078] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search company, supplier name, mobile, GSTIN..."
              className="w-full pl-9 pr-4 py-2 text-sm rounded-xl border border-[#E5EBE6] bg-[#FAFBF9] focus:bg-white focus:outline-none focus:border-[#159B62]"
            />
          </div>
        </div>

        <DataTable
          columns={columns}
          data={paginated}
          currentPage={page}
          pageSize={pageSize}
          totalItems={filtered.length}
          onPageChange={setPage}
          onRowClick={(r) => navigate(`/suppliers/${r.id}`)}
        />
      </div>

      <SupplierFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        initialData={editing}
        onSave={(payload) => {
          if (editing) {
            updateSupplier(editing.id, payload);
          } else {
            addSupplier(payload);
          }
        }}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteSupplier(deleteTarget.id)}
        title="Delete Supplier"
        message={`Remove "${deleteTarget?.companyName}" from suppliers?`}
      />
    </div>
  );
}
