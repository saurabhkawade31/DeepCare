import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  Search,
  Eye,
  ReceiptIndianRupee,
  CheckCircle2,
  Clock,
  AlertCircle,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import PageHeader from '../../components/common/PageHeader';
import StatCard from '../../components/common/StatCard';
import DataTable from '../../components/common/DataTable';
import StatusBadge from '../../components/common/StatusBadge';
import InvoicePreviewModal from '../../components/tables/InvoicePreviewModal';
import { formatDate, formatINR } from '../../utils/formatters';

export default function BillingPage() {
  const { invoices } = useApp();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [page, setPage] = useState(1);
  const pageSize = 7;

  const [selectedInvoiceId, setSelectedInvoiceId] = useState(null);

  const selectedInvoice = useMemo(
    () => invoices.find((i) => i.id === selectedInvoiceId) || null,
    [invoices, selectedInvoiceId]
  );

  const stats = useMemo(() => {
    const totalBilled = invoices.reduce((s, i) => s + Number(i.grandTotal), 0);
    const totalCollected = invoices.reduce((s, i) => s + Number(i.paidAmount || 0), 0);
    const pendingAmount = Math.max(0, totalBilled - totalCollected);
    const paidCount = invoices.filter((i) => i.paymentStatus === 'Paid').length;
    return { totalBilled, totalCollected, pendingAmount, paidCount };
  }, [invoices]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return invoices.filter((inv) => {
      if (statusFilter !== 'All' && inv.paymentStatus !== statusFilter) return false;
      if (!q) return true;
      return (
        inv.id.toLowerCase().includes(q) ||
        inv.farmerName.toLowerCase().includes(q) ||
        inv.paymentMethod.toLowerCase().includes(q)
      );
    });
  }, [invoices, search, statusFilter]);

  const paginated = useMemo(
    () => filtered.slice((page - 1) * pageSize, page * pageSize),
    [filtered, page]
  );

  const columns = [
    {
      key: 'id',
      label: 'Invoice Number',
      render: (r) => (
        <span className="font-mono text-xs font-bold text-[#123B2A]">{r.id}</span>
      ),
    },
    {
      key: 'farmerName',
      label: 'Customer Name',
      render: (r) => <span className="font-semibold text-[#1B2B22]">{r.farmerName}</span>,
    },
    {
      key: 'date',
      label: 'Invoice Date',
      render: (r) => <span className="text-xs text-[#718078]">{formatDate(r.date)}</span>,
    },
    {
      key: 'paymentMethod',
      label: 'Method',
      render: (r) => <span className="text-xs text-[#516258]">{r.paymentMethod}</span>,
    },
    {
      key: 'grandTotal',
      label: 'Total Amount',
      align: 'right',
      render: (r) => (
        <span className="font-bold tabular-nums text-[#1B2B22]">
          {formatINR(r.grandTotal)}
        </span>
      ),
    },
    {
      key: 'paymentStatus',
      label: 'Payment Status',
      align: 'center',
      render: (r) => <StatusBadge status={r.paymentStatus} size="xs" />,
    },
    {
      key: 'actions',
      label: 'Actions',
      align: 'center',
      render: (r) => (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setSelectedInvoiceId(r.id);
          }}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#EBF7F1] text-[#159B62] text-xs font-semibold hover:bg-[#D5EFE2]"
        >
          <Eye className="w-3.5 h-3.5" />
          Preview / Print
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Billing & Invoices"
        subtitle="Generate GST tax invoices, record UPI/cash/bank payments, and download printable PDF bills"
        actions={
          <Link
            to="/billing/new"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#159B62] hover:bg-[#118252] text-white text-sm font-semibold shadow-sm"
          >
            <Plus className="w-4 h-4" />
            Create New Invoice
          </Link>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          variant="featured"
          title="Total Billed (GST Incl.)"
          value={formatINR(stats.totalBilled)}
          icon={ReceiptIndianRupee}
        />
        <StatCard
          title="Collected Payments"
          value={formatINR(stats.totalCollected)}
          icon={CheckCircle2}
          accent="emerald"
        />
        <StatCard
          title="Pending Receivables"
          value={formatINR(stats.pendingAmount)}
          icon={AlertCircle}
          accent="amber"
        />
        <StatCard
          title="Settled Invoices"
          value={`${stats.paidCount} / ${invoices.length}`}
          icon={Clock}
          accent="sky"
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
              placeholder="Search invoice #, farmer name, payment method..."
              className="w-full pl-9 pr-4 py-2 text-sm rounded-xl border border-[#E5EBE6] bg-[#FAFBF9] focus:bg-white focus:outline-none focus:border-[#159B62]"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 text-xs font-medium rounded-xl border border-[#E5EBE6] bg-white focus:outline-none focus:border-[#159B62]"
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
          onRowClick={(r) => setSelectedInvoiceId(r.id)}
        />
      </div>

      <InvoicePreviewModal
        invoice={selectedInvoice}
        onClose={() => setSelectedInvoiceId(null)}
      />
    </div>
  );
}
