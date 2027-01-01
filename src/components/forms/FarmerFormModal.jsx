import React, { useState, useEffect } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import Modal from '../common/Modal';
import { isValidMobile, isValidPIN } from '../../utils/validators';
import { generateId } from '../../utils/formatters';

const emptyLand = () => ({
  id: generateId('LND'),
  gatNumber: '',
  areaAcres: '',
  crop: '',
  soilType: 'Black Cotton',
});

export default function FarmerFormModal({ isOpen, onClose, initialData, onSave }) {
  const [form, setForm] = useState({
    id: '',
    fullName: '',
    mobile: '',
    address: '',
    village: '',
    taluka: '',
    district: '',
    state: 'Maharashtra',
    pinCode: '',
    notes: '',
    lands: [emptyLand()],
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (initialData) {
      setForm({
        ...initialData,
        lands:
          initialData.lands && initialData.lands.length > 0
            ? initialData.lands
            : [emptyLand()],
      });
    } else {
      setForm({
        id: '',
        fullName: '',
        mobile: '',
        address: '',
        village: '',
        taluka: '',
        district: '',
        state: 'Maharashtra',
        pinCode: '',
        notes: '',
        lands: [emptyLand()],
      });
    }
    setErrors({});
  }, [initialData, isOpen]);

  const handleLandChange = (idx, field, val) => {
    setForm((prev) => ({
      ...prev,
      lands: prev.lands.map((l, i) => (i === idx ? { ...l, [field]: val } : l)),
    }));
  };

  const addLandRow = () => {
    setForm((prev) => ({ ...prev, lands: [...prev.lands, emptyLand()] }));
  };

  const removeLandRow = (idx) => {
    if (form.lands.length === 1) return;
    setForm((prev) => ({
      ...prev,
      lands: prev.lands.filter((_, i) => i !== idx),
    }));
  };

  const validate = () => {
    const next = {};
    if (!form.fullName.trim()) next.fullName = 'Full name is required.';
    if (!isValidMobile(form.mobile))
      next.mobile = 'Enter a valid 10-digit Indian mobile number.';
    if (!form.village.trim()) next.village = 'Village is required.';
    if (!form.taluka.trim()) next.taluka = 'Taluka is required.';
    if (!form.district.trim()) next.district = 'District is required.';
    if (form.pinCode && !isValidPIN(form.pinCode))
      next.pinCode = 'PIN code must be 6 digits.';

    const invalidLand = form.lands.some(
      (l) => !l.gatNumber.trim() || !l.areaAcres || Number(l.areaAcres) <= 0
    );
    if (invalidLand) {
      next.lands = 'Each land record needs a Gat Number and positive Land Area (Acres).';
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSave({
      ...form,
      lands: form.lands.map((l) => ({
        ...l,
        areaAcres: Number(l.areaAcres),
      })),
    });
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialData ? 'Edit Farmer Record' : 'Register New Farmer'}
      subtitle="Capture farmer KYC, address, and multiple Gat / land holding records"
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
            form="farmer-form"
            className="px-5 py-2 text-sm font-semibold rounded-xl bg-[#159B62] text-white hover:bg-[#118252]"
          >
            {initialData ? 'Save Changes' : 'Register Farmer'}
          </button>
        </>
      }
    >
      <form id="farmer-form" onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#1B2B22] mb-1">
              Full Name <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              placeholder="e.g. Suresh Baburao Patil"
              className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#E5EBE6] focus:outline-none focus:border-[#159B62]"
            />
            {errors.fullName && (
              <p className="text-xs text-rose-600 mt-1">{errors.fullName}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1B2B22] mb-1">
              Mobile Number <span className="text-rose-500">*</span>
            </label>
            <input
              type="tel"
              maxLength={10}
              value={form.mobile}
              onChange={(e) => setForm({ ...form, mobile: e.target.value })}
              placeholder="10-digit mobile"
              className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#E5EBE6] focus:outline-none focus:border-[#159B62]"
            />
            {errors.mobile && (
              <p className="text-xs text-rose-600 mt-1">{errors.mobile}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1B2B22] mb-1">
              Farmer ID (Optional / Auto)
            </label>
            <input
              type="text"
              value={form.id}
              disabled={Boolean(initialData)}
              onChange={(e) => setForm({ ...form, id: e.target.value })}
              placeholder="Auto-generated if blank"
              className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#E5EBE6] disabled:bg-[#F5F7F5] focus:outline-none focus:border-[#159B62]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1B2B22] mb-1">
              Village <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={form.village}
              onChange={(e) => setForm({ ...form, village: e.target.value })}
              placeholder="e.g. Pimpalgaon"
              className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#E5EBE6] focus:outline-none focus:border-[#159B62]"
            />
            {errors.village && (
              <p className="text-xs text-rose-600 mt-1">{errors.village}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1B2B22] mb-1">
              Taluka <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={form.taluka}
              onChange={(e) => setForm({ ...form, taluka: e.target.value })}
              placeholder="e.g. Niphad"
              className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#E5EBE6] focus:outline-none focus:border-[#159B62]"
            />
            {errors.taluka && (
              <p className="text-xs text-rose-600 mt-1">{errors.taluka}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1B2B22] mb-1">
              District <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={form.district}
              onChange={(e) => setForm({ ...form, district: e.target.value })}
              placeholder="e.g. Nashik"
              className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#E5EBE6] focus:outline-none focus:border-[#159B62]"
            />
            {errors.district && (
              <p className="text-xs text-rose-600 mt-1">{errors.district}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1B2B22] mb-1">
              State
            </label>
            <input
              type="text"
              value={form.state}
              onChange={(e) => setForm({ ...form, state: e.target.value })}
              className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#E5EBE6] focus:outline-none focus:border-[#159B62]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1B2B22] mb-1">
              PIN Code
            </label>
            <input
              type="text"
              maxLength={6}
              value={form.pinCode}
              onChange={(e) => setForm({ ...form, pinCode: e.target.value })}
              placeholder="422209"
              className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#E5EBE6] focus:outline-none focus:border-[#159B62]"
            />
            {errors.pinCode && (
              <p className="text-xs text-rose-600 mt-1">{errors.pinCode}</p>
            )}
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#1B2B22] mb-1">
            Full Street / Landmark Address
          </label>
          <input
            type="text"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            placeholder="House / Road / Landmark"
            className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#E5EBE6] focus:outline-none focus:border-[#159B62]"
          />
        </div>

        {/* Multiple Land Records */}
        <div className="p-4 rounded-2xl bg-[#FAFBF9] border border-[#E5EBE6] space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#123B2A]">
                Land &amp; Gat Records ({form.lands.length})
              </h4>
              <p className="text-[11px] text-[#718078]">
                Add one or more agricultural plots belonging to this farmer
              </p>
            </div>
            <button
              type="button"
              onClick={addLandRow}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#EBF7F1] text-[#159B62] text-xs font-semibold hover:bg-[#D7EFE3]"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Land
            </button>
          </div>

          {errors.lands && <p className="text-xs text-rose-600">{errors.lands}</p>}

          <div className="space-y-2.5">
            {form.lands.map((land, idx) => (
              <div
                key={land.id}
                className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center bg-white p-3 rounded-xl border border-[#E5EBE6]"
              >
                <div className="sm:col-span-4">
                  <input
                    type="text"
                    value={land.gatNumber}
                    onChange={(e) => handleLandChange(idx, 'gatNumber', e.target.value)}
                    placeholder="Gat No. (e.g. 142/2)"
                    className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-[#E5EBE6] focus:outline-none focus:border-[#159B62]"
                  />
                </div>
                <div className="sm:col-span-3">
                  <input
                    type="number"
                    step="0.1"
                    min="0.1"
                    value={land.areaAcres}
                    onChange={(e) => handleLandChange(idx, 'areaAcres', e.target.value)}
                    placeholder="Acres"
                    className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-[#E5EBE6] focus:outline-none focus:border-[#159B62]"
                  />
                </div>
                <div className="sm:col-span-4">
                  <input
                    type="text"
                    value={land.crop}
                    onChange={(e) => handleLandChange(idx, 'crop', e.target.value)}
                    placeholder="Crop (Grapes, Onion)"
                    className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-[#E5EBE6] focus:outline-none focus:border-[#159B62]"
                  />
                </div>
                <div className="sm:col-span-1 flex justify-end">
                  <button
                    type="button"
                    disabled={form.lands.length === 1}
                    onClick={() => removeLandRow(idx)}
                    className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 disabled:opacity-30"
                    title="Remove plot"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#1B2B22] mb-1">
            Notes
          </label>
          <textarea
            rows={2}
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            placeholder="Preferred drip spacing, crop notes, credit terms..."
            className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#E5EBE6] focus:outline-none focus:border-[#159B62]"
          />
        </div>
      </form>
    </Modal>
  );
}
