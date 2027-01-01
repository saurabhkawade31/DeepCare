import React, { useState, useMemo } from 'react';
import {
  Plus,
  Search,
  Wallet,
  Clock,
  CheckCircle2,
  Pencil,
  Trash2,
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { useApp } from '../../context/AppContext';
import { EXPENSE_CATEGORIES } from '../../data/seedData';
import PageHeader from '../../components/common/PageHeader';
import StatCard from '../../components/common/StatCard';
import DataTable from '../../components/common/DataTable';
import StatusBadge from '../../components/common/StatusBadge';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import ExpenseFormModal from '../../components/forms/ExpenseFormModal';
import { formatDate, formatINR } from '../../utils/formatters';

export default function ExpensesPage() {
  const { expenses, suppliers, addExpense, updateExpense, deleteExpense } = useApp();

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [page, setPage] = useState(1);
  const pageSize = 7;

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const stats = useMemo(() => {
    const totalExpenses = expenses.reduce((s, e) => s + Number(e.amount), 0);
    const paidExpenses = expenses
      .filter((e) => e.status === 'Paid')
      .reduce((s, e) => s + Number(e.amount), 0);
    const pendingExpenses = expenses
      .filter((e) => e.status === 'Pending')
      .reduce((s, e) => s + Number(e.amount), 0);
    const supplierOutstanding = suppliers.reduce(
      (s, sup) => s + Number(sup.outstandingBalance || 0),
      0
    );
    return {
      totalExpenses,
      paidExpenses,
      outstandingTotal: pendingExpenses + supplierOutstanding,
    };
  }, [expenses, suppliers]);

  const categoryChartData = useMemo(() => {
    return EXPENSE_CATEGORIES.map((cat) => ({
      category: cat.replace(' Expenses', ''),
      amount: expenses
        .filter((e) => e.category === cat)
        .reduce((s, e) => s + Number(e.amount), 0),
    }));
  }, [expenses]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return expenses.filter((e) => {
      if (categoryFilter !== 'All' && e.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        e.description.toLowerCase().includes(q) ||
        e.category.toLowerCase().includes(q) ||
        e.paymentMethod.toLowerCase().includes(q)
      );
    });
  }, [expenses, search, categoryFilter]);

  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  const columns = [
    {
      key: 'date',
      label: 'Date',
      render: (r) => <span className="text-xs text-[#718078]">{formatDate(r.date)}</span>,
    },
    {
      key: 'category',
      label: 'Category',
      render: (r) => (
        <span className="font-semibold text-[#123B2A] bg-[#EBF7F1] px-2.5 py-0.5 rounded-full text-xs">
          {r.category}
        </span>
      ),
    },
    {
      key: 'description',
      label: 'Description',
      render: (r) => <span className="text-sm text-[#1B2B22]">{r.description}</span>,
    },
    { key: 'paymentMethod', label: 'Payment Method' },
    {
      key: 'amount',
      label: 'Amount',
      align: 'right',
      render: (r) => (
        <span className="font-bold tabular-nums">{formatINR(r.amount)}</span>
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
            className="p-1.5 rounded-lg text-[#516258] hover:bg-[#F5F7F5]"
          >
            <Pencil className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setDeleteTarget(r)}
            className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50"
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
        title="Expenses & Payments"
        subtitle="Track operational overheads, freight, labour charges, and pending bill obligations"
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
            Add Expense
          </button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          variant="featured"
          title="Total Operating Expenses"
          value={formatINR(stats.totalExpenses)}
          icon={Wallet}
        />
        <StatCard
          title="Paid Expenses"
          value={formatINR(stats.paidExpenses)}
          icon={CheckCircle2}
          accent="emerald"
        />
        <StatCard
          title="Outstanding Payments (Bills + Suppliers)"
          value={formatINR(stats.outstandingTotal)}
          icon={Clock}
          accent="amber"
        />
      </div>

      {/* Category Breakdown Chart */}
      <div className="card-surface p-5">
        <h3 className="text-base font-semibold text-[#1B2B22] mb-4">
          Expense Distribution by Category
        </h3>
        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={categoryChartData} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5EBE6" vertical={false} />
              <XAxis dataKey="category" tick={{ fontSize: 11, fill: '#718078' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#718078' }} axisLine={false} tickLine={false} />
              <Tooltip
                formatter={(v) => [formatINR(v), 'Expense']}
                contentStyle={{
                  backgroundColor: '#123B2A',
                  border: 'none',
                  borderRadius: '10px',
                  color: '#fff',
                  fontSize: '12px',
                }}
              />
              <Bar dataKey="amount" fill="#159B62" radius={[8, 8, 0, 0]} maxBarSize={44} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Table */}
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
              placeholder="Search description, category, method..."
              className="w-full pl-9 pr-4 py-2 text-sm rounded-xl border border-[#E5EBE6] bg-[#FAFBF9] focus:bg-white focus:outline-none focus:border-[#159B62]"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 text-xs font-medium rounded-xl border border-[#E5EBE6] bg-white"
          >
            <option value="All">All Categories</option>
            {EXPENSE_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <DataTable
          columns={columns}
          data={paginated}
          currentPage={page}
          pageSize={pageSize}
          totalItems={filtered.length}
          onPageChange={setPage}
        />
      </div>

      <ExpenseFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        initialData={editing}
        onSave={(payload) => {
          if (editing) updateExpense(editing.id, payload);
          else addExpense(payload);
        }}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteExpense(deleteTarget.id)}
        title="Delete Expense"
        message={`Remove expense entry "${deleteTarget?.description}"?`}
      />
    </div>
  );
}
