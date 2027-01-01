import React, { useState, useEffect } from 'react';
import Modal from '../common/Modal';
import { PRODUCT_CATEGORIES, PRODUCT_UNITS } from '../../data/seedData';

export default function ProductFormModal({ isOpen, onClose, initialData, onSave }) {
  const [form, setForm] = useState({
    name: '',
    sku: '',
    category: PRODUCT_CATEGORIES[0],
    brand: '',
    unit: 'Roll',
    purchasePrice: '',
    sellingPrice: '',
    gstPercent: 12,
    stock: '',
    minStock: 15,
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (initialData) {
      setForm({ ...initialData });
    } else {
      setForm({
        name: '',
        sku: '',
        category: PRODUCT_CATEGORIES[0],
        brand: '',
        unit: 'Roll',
        purchasePrice: '',
        sellingPrice: '',
        gstPercent: 12,
        stock: '',
        minStock: 15,
      });
    }
    setErrors({});
  }, [initialData, isOpen]);

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = 'Product name is required.';
    if (!form.sku.trim()) next.sku = 'SKU / Product Code is required.';
    if (!form.brand.trim()) next.brand = 'Brand is required.';
    if (!form.purchasePrice || Number(form.purchasePrice) <= 0)
      next.purchasePrice = 'Enter valid purchase price.';
    if (!form.sellingPrice || Number(form.sellingPrice) <= 0)
      next.sellingPrice = 'Enter valid selling price.';
    if (form.stock === '' || Number(form.stock) < 0)
      next.stock = 'Stock must be 0 or greater.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSave({
      ...form,
      purchasePrice: Number(form.purchasePrice),
      sellingPrice: Number(form.sellingPrice),
      gstPercent: Number(form.gstPercent),
      stock: Number(form.stock),
      minStock: Number(form.minStock) || 0,
    });
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialData ? 'Edit Irrigation Product' : 'Add New Product'}
      subtitle="Configure SKU, pricing, GST rate, and inventory thresholds"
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
            form="product-form"
            className="px-5 py-2 text-sm font-semibold rounded-xl bg-[#159B62] text-white hover:bg-[#118252]"
          >
            {initialData ? 'Save Product' : 'Create Product'}
          </button>
        </>
      }
    >
      <form id="product-form" onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold text-[#1B2B22] mb-1">
            Product Name <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="e.g. 16mm Inline Drip Pipe (40cm, 4 LPH) - 500m"
            className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#E5EBE6] focus:outline-none focus:border-[#159B62]"
          />
          {errors.name && <p className="text-xs text-rose-600 mt-1">{errors.name}</p>}
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#1B2B22] mb-1">
            SKU / Product Code <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            value={form.sku}
            onChange={(e) => setForm({ ...form, sku: e.target.value.toUpperCase() })}
            placeholder="e.g. DRP-16-40"
            className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#E5EBE6] font-mono focus:outline-none focus:border-[#159B62]"
          />
          {errors.sku && <p className="text-xs text-rose-600 mt-1">{errors.sku}</p>}
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#1B2B22] mb-1">
            Category
          </label>
          <select
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#E5EBE6] bg-white focus:outline-none focus:border-[#159B62]"
          >
            {PRODUCT_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#1B2B22] mb-1">
            Brand <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            value={form.brand}
            onChange={(e) => setForm({ ...form, brand: e.target.value })}
            placeholder="Jain Irrigation / Netafim / Finolex"
            className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#E5EBE6] focus:outline-none focus:border-[#159B62]"
          />
          {errors.brand && <p className="text-xs text-rose-600 mt-1">{errors.brand}</p>}
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#1B2B22] mb-1">
            Unit
          </label>
          <select
            value={form.unit}
            onChange={(e) => setForm({ ...form, unit: e.target.value })}
            className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#E5EBE6] bg-white focus:outline-none focus:border-[#159B62]"
          >
            {PRODUCT_UNITS.map((u) => (
              <option key={u} value={u}>
                {u}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#1B2B22] mb-1">
            Purchase Price (₹) <span className="text-rose-500">*</span>
          </label>
          <input
            type="number"
            min="1"
            value={form.purchasePrice}
            onChange={(e) => setForm({ ...form, purchasePrice: e.target.value })}
            className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#E5EBE6] focus:outline-none focus:border-[#159B62]"
          />
          {errors.purchasePrice && (
            <p className="text-xs text-rose-600 mt-1">{errors.purchasePrice}</p>
          )}
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#1B2B22] mb-1">
            Selling Price (₹) <span className="text-rose-500">*</span>
          </label>
          <input
            type="number"
            min="1"
            value={form.sellingPrice}
            onChange={(e) => setForm({ ...form, sellingPrice: e.target.value })}
            className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#E5EBE6] focus:outline-none focus:border-[#159B62]"
          />
          {errors.sellingPrice && (
            <p className="text-xs text-rose-600 mt-1">{errors.sellingPrice}</p>
          )}
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#1B2B22] mb-1">
            GST Percentage (%)
          </label>
          <select
            value={form.gstPercent}
            onChange={(e) => setForm({ ...form, gstPercent: Number(e.target.value) })}
            className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#E5EBE6] bg-white focus:outline-none focus:border-[#159B62]"
          >
            {[0, 5, 12, 18, 28].map((g) => (
              <option key={g} value={g}>
                {g}% GST
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#1B2B22] mb-1">
            {initialData ? 'Current Stock' : 'Opening Stock'} <span className="text-rose-500">*</span>
          </label>
          <input
            type="number"
            min="0"
            value={form.stock}
            onChange={(e) => setForm({ ...form, stock: e.target.value })}
            className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#E5EBE6] focus:outline-none focus:border-[#159B62]"
          />
          {errors.stock && <p className="text-xs text-rose-600 mt-1">{errors.stock}</p>}
        </div>

        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold text-[#1B2B22] mb-1">
            Minimum Stock Alert Threshold
          </label>
          <input
            type="number"
            min="0"
            value={form.minStock}
            onChange={(e) => setForm({ ...form, minStock: e.target.value })}
            className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#E5EBE6] focus:outline-none focus:border-[#159B62]"
          />
        </div>
      </form>
    </Modal>
  );
}
