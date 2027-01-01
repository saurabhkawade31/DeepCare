import React, { useState, useEffect } from 'react';
import Modal from '../common/Modal';
import { EXPENSE_CATEGORIES, PAYMENT_METHODS } from '../../data/seedData';

export default function ExpenseFormModal({ isOpen, onClose, initialData, onSave }) {
  const [form, setForm] = useState({
    category: EXPENSE_CATEGORIES[0],
    amount: '',
    date: new Date().toISOString().slice(0, 10),
    paymentMethod: 'UPI',
    status: 'Paid',
    description: '',
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (initialData) {
      setForm({ ...initialData });
    } else {
      setForm({
        category: EXPENSE_CATEGORIES[0],
        amount: '',
        date: new Date().toISOString().slice(0, 10),
        paymentMethod: 'UPI',
        status: 'Paid',
        description: '',
      });
    }
    setErrors({});
  }, [initialData, isOpen]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const next = {};
    if (!form.amount || Number(form.amount) <= 0)
      next.amount = 'Enter a valid expense amount.';
    if (!form.description.trim())
      next.description = 'Provide a short description.';
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    onSave({ ...form, amount: Number(form.amount) });
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialData ? 'Edit Expense' : 'Record Shop Expense'}
      subtitle="Log rent, electricity, transport, labour, or maintenance costs"
      maxWidth="max-w-md"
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
            form="expense-form"
            className="px-5 py-2 text-sm font-semibold rounded-xl bg-[#159B62] text-white hover:bg-[#118252]"
          >
            {initialData ? 'Save Changes' : 'Add Expense'}
          </button>
        </>
      }
    >
      <form id="expense-form" onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-[#1B2B22] mb-1">
            Expense Category
          </label>
          <select
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#E5EBE6] bg-white"
          >
            {EXPENSE_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-[#1B2B22] mb-1">
              Amount (₹) <span className="text-rose-500">*</span>
            </label>
            <input
              type="number"
              min="1"
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
              className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#E5EBE6]"
            />
            {errors.amount && (
              <p className="text-xs text-rose-600 mt-1">{errors.amount}</p>
            )}
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#1B2B22] mb-1">
              Expense Date
            </label>
            <input
              type="date"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
              className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#E5EBE6]"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-[#1B2B22] mb-1">
              Payment Method
            </label>
            <select
              value={form.paymentMethod}
              onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}
              className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#E5EBE6] bg-white"
            >
              {PAYMENT_METHODS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#1B2B22] mb-1">
              Payment Status
            </label>
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#E5EBE6] bg-white"
            >
              <option value="Paid">Paid</option>
              <option value="Pending">Pending</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#1B2B22] mb-1">
            Description <span className="text-rose-500">*</span>
          </label>
          <textarea
            rows={2}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="e.g. Tempo freight for delivery to Niphad"
            className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#E5EBE6]"
          />
          {errors.description && (
            <p className="text-xs text-rose-600 mt-1">{errors.description}</p>
          )}
        </div>
      </form>
    </Modal>
  );
}
