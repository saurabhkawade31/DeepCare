import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plus,
  Search,
  Eye,
  FileBadge2,
  Clock,
  CheckCircle2,
  Landmark,
  Info,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { SUBSIDY_SCHEMES, SUBSIDY_STATUSES } from '../../data/seedData';
import PageHeader from '../../components/common/PageHeader';
import StatCard from '../../components/common/StatCard';
import DataTable from '../../components/common/DataTable';
import StatusBadge from '../../components/common/StatusBadge';
import SubsidyFormModal from '../../components/forms/SubsidyFormModal';
import { formatCompactINR, formatDate, formatINR } from '../../utils/formatters';

export default function SubsidyPage() {
  const { subsidies, farmers, invoices, addSubsidy } = useApp();
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [schemeFilter, setSchemeFilter] = useState('All');
  const [page, setPage] = useState(1);
  const pageSize = 7;

  const [modalOpen, setModalOpen] = useState(false);

  const stats = useMemo(() => {
    const total = subsidies.length;
    const active = subsidies.filter(
      (s) => !['Approved', 'Subsidy Received', 'Rejected'].includes(s.status)
    ).length;
    const approvedOrReceived = subsidies.filter((s) =>
      ['Approved', 'Subsidy Received'].includes(s.status)
    ).length;
    const estPipeline = subsidies
      .filter((s) => s.status !== 'Rejected')
      .reduce((sum, s) => sum + (Number(s.estimatedSubsidy) || 0), 0);
    return { total, active, approvedOrReceived, estPipeline };
  }, [subsidies]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return subsidies.filter((s) => {
      if (statusFilter !== 'All' && s.status !== statusFilter) return false;
      if (schemeFilter !== 'All' && s.scheme !== schemeFilter) return false;
      if (!q) return true;
      return (
        s.applicationNumber.toLowerCase().includes(q) ||
        s.farmerName.toLowerCase().includes(q) ||
        s.mobile.includes(q) ||
        s.scheme.toLowerCase().includes(q)
      );
    });
  }, [subsidies, search, statusFilter, schemeFilter]);

  const paginated = useMemo(
    () => filtered.slice((page - 1) * pageSize, page * pageSize),
    [filtered, page]
  );

  const columns = [
    {
      key: 'applicationNumber',
      label: 'Application Number',
      render: (r) => (
        <div>
          <p className="font-mono text-xs font-bold text-[#123B2A]">
            {r.applicationNumber}
          </p>
          <p className="text-[11px] text-[#718078]">{r.gatNumber || '—'}</p>
        </div>
      ),
    },
    {
      key: 'farmerName',
      label: 'Farmer Name',
      render: (r) => <span className="font-semibold text-[#1B2B22]">{r.farmerName}</span>,
    },
    { key: 'mobile', label: 'Mobile Number', cellClassName: 'tabular-nums' },
    {
      key: 'scheme',
      label: 'Scheme',
      render: (r) => <span className="text-xs text-[#516258]">{r.scheme}</span>,
    },
    {
      key: 'appliedDate',
      label: 'Applied Date',
      render: (r) => <span className="text-xs text-[#718078]">{formatDate(r.appliedDate)}</span>,
    },
    {
      key: 'status',
      label: 'Current Status',
      render: (r) => <StatusBadge status={r.status} size="xs" />,
    },
    {
      key: 'estimatedSubsidy',
      label: 'Estimated Subsidy',
      align: 'right',
      render: (r) => (
        <span className="font-semibold tabular-nums text-[#1B2B22]">
          {formatINR(r.estimatedSubsidy)}
        </span>
      ),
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
            navigate(`/subsidy/${r.id}`);
          }}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#EBF7F1] text-[#159B62] text-xs font-semibold hover:bg-[#D5EFE2]"
        >
          <Eye className="w-3.5 h-3.5" />
          Track
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Subsidy Management"
        subtitle="Internal application tracking workspace for PMKSY, MahaDBT, and Horticulture drip subsidies"
        actions={
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#159B62] hover:bg-[#118252] text-white text-sm font-semibold shadow-sm"
          >
            <Plus className="w-4 h-4" />
            New Subsidy File
          </button>
        }
      />

      {/* Explicit Internal Tracker Notice */}
      <div className="px-4 py-3 rounded-2xl bg-[#EBF7F1] border border-[#BDE5CF] flex items-start gap-3">
        <Info className="w-4 h-4 text-[#159B62] shrink-0 mt-0.5" />
        <p className="text-xs text-[#123B2A] leading-relaxed">
          <span className="font-semibold">Internal Tracking System:</span> This module maintains your dealership&apos;s internal follow-up records, pre-sanction copies, inspection milestones, and farmer documents. Official government subsidy submissions and approvals occur exclusively on the respective state/central government portals.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Tracked Files" value={stats.total} icon={FileBadge2} accent="forest" />
        <StatCard title="Active / In-Progress" value={stats.active} icon={Clock} accent="amber" />
        <StatCard
          title="Approved & Received"
          value={stats.approvedOrReceived}
          icon={CheckCircle2}
          accent="emerald"
        />
        <StatCard
          title="Estimated Pipeline"
          value={formatCompactINR(stats.estPipeline)}
          icon={Landmark}
          accent="emerald"
          variant="featured"
        />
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
              placeholder="Search application #, farmer name, mobile..."
              className="w-full pl-9 pr-4 py-2 text-sm rounded-xl border border-[#E5EBE6] bg-[#FAFBF9] focus:bg-white focus:outline-none focus:border-[#159B62]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="px-3 py-2 text-xs font-medium rounded-xl border border-[#E5EBE6] bg-white focus:outline-none focus:border-[#159B62]"
            >
              <option value="All">All Statuses</option>
              {SUBSIDY_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>

            <select
              value={schemeFilter}
              onChange={(e) => {
                setSchemeFilter(e.target.value);
                setPage(1);
              }}
              className="px-3 py-2 text-xs font-medium rounded-xl border border-[#E5EBE6] bg-white focus:outline-none focus:border-[#159B62]"
            >
              <option value="All">All Schemes</option>
              {SUBSIDY_SCHEMES.map((sc) => (
                <option key={sc} value={sc}>
                  {sc}
                </option>
              ))}
            </select>
          </div>
        </div>

        <DataTable
          columns={columns}
          data={paginated}
          currentPage={page}
          pageSize={pageSize}
          totalItems={filtered.length}
          onPageChange={setPage}
          onRowClick={(r) => navigate(`/subsidy/${r.id}`)}
        />
      </div>

      <SubsidyFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        farmers={farmers}
        invoices={invoices}
        onSave={addSubsidy}
      />
    </div>
  );
}
