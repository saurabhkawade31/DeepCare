import React, { useMemo, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Phone,
  MapPin,
  Sprout,
  Pencil,
  ReceiptIndianRupee,
  FileBadge2,
  Plus,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import StatusBadge from '../../components/common/StatusBadge';
import FarmerFormModal from '../../components/forms/FarmerFormModal';
import { formatDate, formatINR } from '../../utils/formatters';

export default function FarmerDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { farmers, invoices, subsidies, updateFarmer } = useApp();
  const [editOpen, setEditOpen] = useState(false);

  const farmer = farmers.find((f) => f.id === id);

  const farmerInvoices = useMemo(
    () => invoices.filter((i) => i.farmerId === id),
    [invoices, id]
  );

  const farmerSubsidies = useMemo(
    () => subsidies.filter((s) => s.farmerId === id),
    [subsidies, id]
  );

  if (!farmer) {
    return (
      <div className="card-surface p-10 text-center space-y-3">
        <p className="text-base font-semibold text-[#1B2B22]">Farmer record not found.</p>
        <button
          type="button"
          onClick={() => navigate('/farmers')}
          className="px-4 py-2 rounded-xl bg-[#159B62] text-white text-sm font-semibold"
        >
          Back to Farmers
        </button>
      </div>
    );
  }

  const totalAcres = (farmer.lands || []).reduce(
    (s, l) => s + (Number(l.areaAcres) || 0),
    0
  );
  const totalSpent = farmerInvoices.reduce(
    (s, i) => s + (Number(i.grandTotal) || 0),
    0
  );

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/farmers')}
            className="p-2 rounded-xl border border-[#E5EBE6] bg-white hover:bg-[#F5F7F5]"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-[#1B2B22]">{farmer.fullName}</h1>
              <span className="font-mono text-xs font-semibold text-[#123B2A] bg-[#EBF7F1] px-2 py-0.5 rounded-md">
                {farmer.id}
              </span>
            </div>
            <p className="text-xs text-[#718078] mt-0.5">
              Registered on {formatDate(farmer.createdAt)}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setEditOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E5EBE6] bg-white text-xs font-semibold hover:bg-[#F5F7F5]"
          >
            <Pencil className="w-3.5 h-3.5 text-[#159B62]" />
            Edit Profile
          </button>
          <Link
            to={`/billing/new?farmerId=${farmer.id}`}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#159B62] text-white text-xs font-semibold hover:bg-[#118252]"
          >
            <Plus className="w-3.5 h-3.5" />
            Create Invoice
          </Link>
        </div>
      </div>

      {/* Overview Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Profile Card */}
        <div className="card-surface p-5 space-y-4">
          <h3 className="text-sm font-semibold text-[#123B2A] uppercase tracking-wider">
            Contact &amp; Location
          </h3>
          <div className="space-y-3 text-sm">
            <div className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-[#159B62]" />
              <span className="font-medium tabular-nums">+91 {farmer.mobile}</span>
            </div>
            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-[#159B62] shrink-0 mt-0.5" />
              <div className="text-xs text-[#516258] leading-relaxed">
                <p className="font-medium text-[#1B2B22]">{farmer.address || '—'}</p>
                <p>
                  {farmer.village}, Tal. {farmer.taluka}, Dist. {farmer.district}
                </p>
                <p>
                  {farmer.state} - {farmer.pinCode || '—'}
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[#E5EBE6]">
            <div className="p-3 rounded-xl bg-[#FAFBF9] border border-[#E5EBE6]">
              <p className="text-[11px] text-[#718078]">Total Land</p>
              <p className="text-lg font-bold text-[#123B2A] tabular-nums">
                {totalAcres.toFixed(2)} Ac
              </p>
            </div>
            <div className="p-3 rounded-xl bg-[#FAFBF9] border border-[#E5EBE6]">
              <p className="text-[11px] text-[#718078]">Total Billed</p>
              <p className="text-lg font-bold text-[#159B62] tabular-nums">
                {formatINR(totalSpent)}
              </p>
            </div>
          </div>

          {farmer.notes && (
            <div className="p-3 rounded-xl bg-[#EBF7F1]/70 text-xs text-[#123B2A]">
              <span className="font-semibold">Notes:</span> {farmer.notes}
            </div>
          )}
        </div>

        {/* Land Plots */}
        <div className="lg:col-span-2 card-surface p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Sprout className="w-4 h-4 text-[#159B62]" />
              <h3 className="text-base font-semibold text-[#1B2B22]">
                Land &amp; Gat Holdings ({farmer.lands?.length || 0})
              </h3>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {(farmer.lands || []).map((land) => (
              <div
                key={land.id}
                className="p-4 rounded-xl border border-[#E5EBE6] bg-[#FAFBF9] flex items-start justify-between"
              >
                <div>
                  <p className="text-sm font-bold text-[#123B2A]">{land.gatNumber}</p>
                  <p className="text-xs text-[#718078] mt-1">
                    Crop: <span className="font-medium text-[#1B2B22]">{land.crop || 'Mixed'}</span>
                  </p>
                  <p className="text-xs text-[#718078]">
                    Soil: {land.soilType || 'Standard'}
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-[#EBF7F1] text-[#159B62] text-xs font-bold tabular-nums">
                  {Number(land.areaAcres).toFixed(2)} Acres
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Invoices & Subsidies */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="card-surface overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E5EBE6] flex items-center gap-2">
            <ReceiptIndianRupee className="w-4 h-4 text-[#159B62]" />
            <h3 className="text-base font-semibold text-[#1B2B22]">
              Purchase Invoices ({farmerInvoices.length})
            </h3>
          </div>
          <div className="divide-y divide-[#E5EBE6]/70">
            {farmerInvoices.length === 0 ? (
              <p className="p-6 text-center text-xs text-[#718078]">No invoices billed yet.</p>
            ) : (
              farmerInvoices.map((inv) => (
                <div
                  key={inv.id}
                  onClick={() => navigate('/billing')}
                  className="px-5 py-3.5 flex items-center justify-between hover:bg-[#F5F8F6] cursor-pointer"
                >
                  <div>
                    <p className="text-sm font-semibold text-[#123B2A]">{inv.id}</p>
                    <p className="text-xs text-[#718078]">{formatDate(inv.date)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-[#1B2B22] tabular-nums">
                      {formatINR(inv.grandTotal)}
                    </p>
                    <StatusBadge status={inv.paymentStatus} size="xs" />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="card-surface overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E5EBE6] flex items-center gap-2">
            <FileBadge2 className="w-4 h-4 text-[#159B62]" />
            <h3 className="text-base font-semibold text-[#1B2B22]">
              Subsidy Applications ({farmerSubsidies.length})
            </h3>
          </div>
          <div className="divide-y divide-[#E5EBE6]/70">
            {farmerSubsidies.length === 0 ? (
              <p className="p-6 text-center text-xs text-[#718078]">
                No subsidy dossiers tracked for this farmer.
              </p>
            ) : (
              farmerSubsidies.map((sub) => (
                <div
                  key={sub.id}
                  onClick={() => navigate(`/subsidy/${sub.id}`)}
                  className="px-5 py-3.5 flex items-center justify-between hover:bg-[#F5F8F6] cursor-pointer"
                >
                  <div>
                    <p className="text-sm font-semibold text-[#123B2A]">
                      {sub.applicationNumber}
                    </p>
                    <p className="text-xs text-[#718078]">{sub.scheme}</p>
                  </div>
                  <div className="text-right space-y-1">
                    <StatusBadge status={sub.status} size="xs" />
                    <p className="text-xs font-medium text-[#718078] tabular-nums">
                      Est: {formatINR(sub.estimatedSubsidy)}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <FarmerFormModal
        isOpen={editOpen}
        onClose={() => setEditOpen(false)}
        initialData={farmer}
        onSave={(payload) => updateFarmer(farmer.id, payload)}
      />
    </div>
  );
}
