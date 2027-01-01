import React, { useState, useEffect } from 'react';
import Modal from '../common/Modal';
import { SUBSIDY_SCHEMES, SUBSIDY_STATUSES } from '../../data/seedData';

export default function SubsidyFormModal({
  isOpen,
  onClose,
  farmers,
  invoices,
  initialData,
  onSave,
}) {
  const [form, setForm] = useState({
    applicationNumber: '',
    farmerId: farmers[0]?.id || '',
    scheme: SUBSIDY_SCHEMES[0],
    appliedDate: new Date().toISOString().slice(0, 10),
    status: 'New Registration',
    estimatedSubsidy: '',
    approvedSubsidy: 0,
    invoiceId: '',
    gatNumber: '',
    landAreaAcres: '',
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (initialData) {
      setForm({ ...initialData });
    } else {
      const firstFarmer = farmers[0];
      setForm({
        applicationNumber: `MH-NSK-2026-${Math.floor(10000 + Math.random() * 89999)}`,
        farmerId: firstFarmer?.id || '',
        scheme: SUBSIDY_SCHEMES[0],
        appliedDate: new Date().toISOString().slice(0, 10),
        status: 'New Registration',
        estimatedSubsidy: '',
        approvedSubsidy: 0,
        invoiceId: '',
        gatNumber: firstFarmer?.lands?.[0]?.gatNumber || '',
        landAreaAcres: firstFarmer?.lands?.[0]?.areaAcres || '',
      });
    }
    setErrors({});
  }, [initialData, isOpen, farmers]);

  const handleFarmerChange = (farmerId) => {
    const f = farmers.find((item) => item.id === farmerId);
    setForm((prev) => ({
      ...prev,
      farmerId,
      gatNumber: f?.lands?.[0]?.gatNumber || prev.gatNumber,
      landAreaAcres: f?.lands?.[0]?.areaAcres || prev.landAreaAcres,
    }));
  };

  const validate = () => {
    const next = {};
    if (!form.applicationNumber.trim()) next.applicationNumber = 'Application number required.';
    if (!form.farmerId) next.farmerId = 'Select a farmer.';
    if (!form.estimatedSubsidy || Number(form.estimatedSubsidy) <= 0)
      next.estimatedSubsidy = 'Enter estimated subsidy amount.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    const farmer = farmers.find((f) => f.id === form.farmerId);
    onSave({
      ...form,
      farmerName: farmer?.fullName || 'Unknown Farmer',
      mobile: farmer?.mobile || '',
      estimatedSubsidy: Number(form.estimatedSubsidy),
      approvedSubsidy: Number(form.approvedSubsidy) || 0,
      landAreaAcres: Number(form.landAreaAcres) || 0,
    });
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialData ? 'Edit Subsidy File' : 'New Subsidy Tracking Dossier'}
      subtitle="Internal store tracking record for farmer micro-irrigation subsidy follow-up"
      maxWidth="max-w-2xl"
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium rounded-xl border border-[#E5EBE6] bg-white hover:bg-[#F5F7F5]"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="subsidy-form"
            className="px-5 py-2 text-sm font-semibold rounded-xl bg-[#159B62] text-white hover:bg-[#118252]"
          >
            {initialData ? 'Save Changes' : 'Create Tracking File'}
          </button>
        </>
      }
    >
      <form id="subsidy-form" onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-[#1B2B22] mb-1">
            Application Number <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            value={form.applicationNumber}
            onChange={(e) => setForm({ ...form, applicationNumber: e.target.value })}
            className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#E5EBE6] font-mono focus:outline-none focus:border-[#159B62]"
          />
          {errors.applicationNumber && (
            <p className="text-xs text-rose-600 mt-1">{errors.applicationNumber}</p>
          )}
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#1B2B22] mb-1">
            Farmer <span className="text-rose-500">*</span>
          </label>
          <select
            value={form.farmerId}
            onChange={(e) => handleFarmerChange(e.target.value)}
            className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#E5EBE6] bg-white focus:outline-none focus:border-[#159B62]"
          >
            {farmers.map((f) => (
              <option key={f.id} value={f.id}>
                {f.fullName} ({f.village})
              </option>
            ))}
          </select>
          {errors.farmerId && (
            <p className="text-xs text-rose-600 mt-1">{errors.farmerId}</p>
          )}
        </div>

        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold text-[#1B2B22] mb-1">
            Subsidy Scheme
          </label>
          <select
            value={form.scheme}
            onChange={(e) => setForm({ ...form, scheme: e.target.value })}
            className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#E5EBE6] bg-white focus:outline-none focus:border-[#159B62]"
          >
            {SUBSIDY_SCHEMES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#1B2B22] mb-1">
            Applied Date
          </label>
          <input
            type="date"
            value={form.appliedDate}
            onChange={(e) => setForm({ ...form, appliedDate: e.target.value })}
            className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#E5EBE6] focus:outline-none focus:border-[#159B62]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#1B2B22] mb-1">
            Current Tracking Status
          </label>
          <select
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
            className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#E5EBE6] bg-white focus:outline-none focus:border-[#159B62]"
          >
            {SUBSIDY_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#1B2B22] mb-1">
            Estimated Subsidy (₹) <span className="text-rose-500">*</span>
          </label>
          <input
            type="number"
            min="1"
            value={form.estimatedSubsidy}
            onChange={(e) => setForm({ ...form, estimatedSubsidy: e.target.value })}
            placeholder="e.g. 48000"
            className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#E5EBE6] focus:outline-none focus:border-[#159B62]"
          />
          {errors.estimatedSubsidy && (
            <p className="text-xs text-rose-600 mt-1">{errors.estimatedSubsidy}</p>
          )}
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#1B2B22] mb-1">
            Approved Subsidy (₹)
          </label>
          <input
            type="number"
            min="0"
            value={form.approvedSubsidy}
            onChange={(e) => setForm({ ...form, approvedSubsidy: e.target.value })}
            className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#E5EBE6] focus:outline-none focus:border-[#159B62]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#1B2B22] mb-1">
            Gat Number
          </label>
          <input
            type="text"
            value={form.gatNumber}
            onChange={(e) => setForm({ ...form, gatNumber: e.target.value })}
            placeholder="Gat No. 142/2"
            className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#E5EBE6] focus:outline-none focus:border-[#159B62]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#1B2B22] mb-1">
            Attach Invoice (Optional)
          </label>
          <select
            value={form.invoiceId}
            onChange={(e) => setForm({ ...form, invoiceId: e.target.value })}
            className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#E5EBE6] bg-white focus:outline-none focus:border-[#159B62]"
          >
            <option value="">No invoice linked</option>
            {invoices.map((inv) => (
              <option key={inv.id} value={inv.id}>
                {inv.id} — {inv.farmerName}
              </option>
            ))}
          </select>
        </div>
      </form>
    </Modal>
  );
}
