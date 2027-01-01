import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plus,
  Search,
  Eye,
  Pencil,
  Trash2,
  Users,
  MapPin,
  Sprout,
  IndianRupee,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import PageHeader from '../../components/common/PageHeader';
import StatCard from '../../components/common/StatCard';
import DataTable from '../../components/common/DataTable';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import FarmerFormModal from '../../components/forms/FarmerFormModal';
import { formatINR } from '../../utils/formatters';
import { useDebounce } from '../../hooks/useDebounce';

export default function FarmersPage() {
  const { farmers, invoices, addFarmer, updateFarmer, deleteFarmer } = useApp();
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 200);
  const [districtFilter, setDistrictFilter] = useState('All');
  const [villageFilter, setVillageFilter] = useState('All');
  const [page, setPage] = useState(1);
  const pageSize = 7;

  const [modalOpen, setModalOpen] = useState(false);
  const [editingFarmer, setEditingFarmer] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const districts = useMemo(
    () => ['All', ...Array.from(new Set(farmers.map((f) => f.district))).sort()],
    [farmers]
  );

  const villages = useMemo(() => {
    const base =
      districtFilter === 'All'
        ? farmers
        : farmers.filter((f) => f.district === districtFilter);
    return ['All', ...Array.from(new Set(base.map((f) => f.village))).sort()];
  }, [farmers, districtFilter]);

  const enrichedFarmers = useMemo(() => {
    return farmers.map((f) => {
      const totalAcres = (f.lands || []).reduce(
        (sum, l) => sum + (Number(l.areaAcres) || 0),
        0
      );
      const totalPurchases = invoices
        .filter((inv) => inv.farmerId === f.id)
        .reduce((sum, inv) => sum + (Number(inv.grandTotal) || 0), 0);
      return { ...f, totalAcres, totalPurchases };
    });
  }, [farmers, invoices]);

  const filtered = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    return enrichedFarmers.filter((f) => {
      if (districtFilter !== 'All' && f.district !== districtFilter) return false;
      if (villageFilter !== 'All' && f.village !== villageFilter) return false;
      if (!q) return true;
      return (
        f.fullName.toLowerCase().includes(q) ||
        f.id.toLowerCase().includes(q) ||
        f.mobile.includes(q) ||
        f.village.toLowerCase().includes(q) ||
        f.district.toLowerCase().includes(q)
      );
    });
  }, [enrichedFarmers, debouncedSearch, districtFilter, villageFilter]);

  const paginated = useMemo(
    () => filtered.slice((page - 1) * pageSize, page * pageSize),
    [filtered, page]
  );

  const summary = useMemo(() => {
    const totalAcres = enrichedFarmers.reduce((s, f) => s + f.totalAcres, 0);
    const totalSales = enrichedFarmers.reduce((s, f) => s + f.totalPurchases, 0);
    const totalPlots = enrichedFarmers.reduce((s, f) => s + (f.lands?.length || 0), 0);
    return { totalAcres, totalSales, totalPlots };
  }, [enrichedFarmers]);

  const columns = [
    {
      key: 'id',
      label: 'Farmer ID',
      render: (r) => (
        <span className="font-mono text-xs font-semibold text-[#123B2A] bg-[#EBF7F1] px-2 py-0.5 rounded-md">
          {r.id}
        </span>
      ),
    },
    {
      key: 'fullName',
      label: 'Farmer Name',
      render: (r) => (
        <div>
          <p className="font-semibold text-[#1B2B22]">{r.fullName}</p>
          <p className="text-[11px] text-[#718078]">
            {r.lands?.length || 0} land plot{(r.lands?.length || 0) !== 1 ? 's' : ''}
          </p>
        </div>
      ),
    },
    { key: 'mobile', label: 'Mobile Number', cellClassName: 'tabular-nums font-medium' },
    { key: 'village', label: 'Village' },
    { key: 'taluka', label: 'Taluka' },
    { key: 'district', label: 'District' },
    {
      key: 'totalAcres',
      label: 'Land Area',
      align: 'right',
      render: (r) => (
        <span className="font-semibold tabular-nums text-[#123B2A]">
          {r.totalAcres.toFixed(2)} Ac
        </span>
      ),
    },
    {
      key: 'totalPurchases',
      label: 'Total Purchases',
      align: 'right',
      render: (r) => (
        <span className="font-semibold tabular-nums text-[#1B2B22]">
          {formatINR(r.totalPurchases)}
        </span>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      align: 'center',
      render: (r) => (
        <div
          className="inline-flex items-center gap-1"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => navigate(`/farmers/${r.id}`)}
            className="p-1.5 rounded-lg text-[#516258] hover:text-[#159B62] hover:bg-[#EBF7F1]"
            title="View Farmer Profile"
          >
            <Eye className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              setEditingFarmer(r);
              setModalOpen(true);
            }}
            className="p-1.5 rounded-lg text-[#516258] hover:text-[#123B2A] hover:bg-[#F5F7F5]"
            title="Edit Farmer"
          >
            <Pencil className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setDeleteTarget(r)}
            className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50"
            title="Delete Farmer"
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
        title="Farmer Management"
        subtitle="Manage registered farmers, Gat land holdings, and purchase histories"
        actions={
          <button
            type="button"
            onClick={() => {
              setEditingFarmer(null);
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#159B62] hover:bg-[#118252] text-white text-sm font-semibold shadow-sm"
          >
            <Plus className="w-4 h-4" />
            Add Farmer
          </button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Registered Farmers"
          value={farmers.length}
          icon={Users}
          accent="emerald"
        />
        <StatCard
          title="Total Land Registered"
          value={`${summary.totalAcres.toFixed(1)} Acres`}
          icon={Sprout}
          accent="forest"
        />
        <StatCard
          title="Tracked Gat Plots"
          value={summary.totalPlots}
          icon={MapPin}
          accent="sky"
        />
        <StatCard
          title="Farmer Billing Volume"
          value={formatINR(summary.totalSales)}
          icon={IndianRupee}
          accent="emerald"
        />
      </div>

      {/* Filters & Table */}
      <div className="card-surface overflow-hidden">
        <div className="p-4 border-b border-[#E5EBE6] flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#718078] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search by farmer name, ID, mobile, village..."
              className="w-full pl-9 pr-4 py-2 text-sm rounded-xl border border-[#E5EBE6] bg-[#FAFBF9] focus:bg-white focus:outline-none focus:border-[#159B62]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={districtFilter}
              onChange={(e) => {
                setDistrictFilter(e.target.value);
                setVillageFilter('All');
                setPage(1);
              }}
              className="px-3 py-2 text-xs font-medium rounded-xl border border-[#E5EBE6] bg-white focus:outline-none focus:border-[#159B62]"
            >
              {districts.map((d) => (
                <option key={d} value={d}>
                  {d === 'All' ? 'All Districts' : d}
                </option>
              ))}
            </select>

            <select
              value={villageFilter}
              onChange={(e) => {
                setVillageFilter(e.target.value);
                setPage(1);
              }}
              className="px-3 py-2 text-xs font-medium rounded-xl border border-[#E5EBE6] bg-white focus:outline-none focus:border-[#159B62]"
            >
              {villages.map((v) => (
                <option key={v} value={v}>
                  {v === 'All' ? 'All Villages' : v}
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
          onRowClick={(r) => navigate(`/farmers/${r.id}`)}
          emptyTitle="No farmers match your search"
          emptyDescription="Try clearing the district/village filters or register a new farmer."
        />
      </div>

      <FarmerFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        initialData={editingFarmer}
        onSave={(payload) => {
          if (editingFarmer) {
            updateFarmer(editingFarmer.id, payload);
          } else {
            addFarmer(payload);
          }
        }}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteFarmer(deleteTarget.id)}
        title="Delete Farmer Record"
        message={`Are you sure you want to delete "${deleteTarget?.fullName}"? Existing historical invoices will remain archived.`}
      />
    </div>
  );
}
