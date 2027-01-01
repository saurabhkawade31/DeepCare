import React, { useState, useEffect } from 'react';
import Modal from '../common/Modal';
import { isValidGSTIN, isValidMobile } from '../../utils/validators';

export default function SupplierFormModal({ isOpen, onClose, initialData, onSave }) {
  const [form, setForm] = useState({
    name: '',
    companyName: '',
    mobile: '',
    email: '',
    address: '',
    gstin: '',
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (initialData) {
      setForm({ ...initialData });
    } else {
      setForm({
        name: '',
        companyName: '',
        mobile: '',
        email: '',
        address: '',
        gstin: '',
      });
    }
    setErrors({});
  }, [initialData, isOpen]);

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = 'Contact person name is required.';
    if (!form.companyName.trim()) next.companyName = 'Company name is required.';
    if (!isValidMobile(form.mobile))
      next.mobile = 'Enter a valid 10-digit mobile number.';
    if (form.gstin && !isValidGSTIN(form.gstin))
      next.gstin = 'Enter valid 15-character GSTIN (e.g. 27AAACJ1234K1Z5).';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSave({ ...form, gstin: form.gstin.toUpperCase() });
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialData ? 'Edit Supplier' : 'Add New Supplier'}
      subtitle="Distributor or manufacturer profile for drip irrigation stock procurement"
      maxWidth="max-w-lg"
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
            form="supplier-form"
            className="px-5 py-2 text-sm font-semibold rounded-xl bg-[#159B62] text-white hover:bg-[#118252]"
          >
            {initialData ? 'Save Supplier' : 'Add Supplier'}
          </button>
        </>
      }
    >
      <form id="supplier-form" onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-[#1B2B22] mb-1">
            Company Name <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            value={form.companyName}
            onChange={(e) => setForm({ ...form, companyName: e.target.value })}
            placeholder="e.g. Jain Irrigation Authorized Depot"
            className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#E5EBE6] focus:outline-none focus:border-[#159B62]"
          />
          {errors.companyName && (
            <p className="text-xs text-rose-600 mt-1">{errors.companyName}</p>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#1B2B22] mb-1">
              Supplier Contact Name <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#E5EBE6] focus:outline-none focus:border-[#159B62]"
            />
            {errors.name && <p className="text-xs text-rose-600 mt-1">{errors.name}</p>}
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
              className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#E5EBE6] focus:outline-none focus:border-[#159B62]"
            />
            {errors.mobile && (
              <p className="text-xs text-rose-600 mt-1">{errors.mobile}</p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#1B2B22] mb-1">
              GSTIN
            </label>
            <input
              type="text"
              maxLength={15}
              value={form.gstin}
              onChange={(e) => setForm({ ...form, gstin: e.target.value.toUpperCase() })}
              placeholder="27AAACJ1234K1Z5"
              className="w-full px-3.5 py-2 text-sm font-mono rounded-xl border border-[#E5EBE6] focus:outline-none focus:border-[#159B62]"
            />
            {errors.gstin && (
              <p className="text-xs text-rose-600 mt-1">{errors.gstin}</p>
            )}
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#1B2B22] mb-1">
              Email
            </label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#E5EBE6] focus:outline-none focus:border-[#159B62]"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#1B2B22] mb-1">
            Address
          </label>
          <textarea
            rows={2}
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#E5EBE6] focus:outline-none focus:border-[#159B62]"
          />
        </div>
      </form>
    </Modal>
  );
}
