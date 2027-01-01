import React, { useState, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Plus, Trash2, Search, ReceiptIndianRupee } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PAYMENT_METHODS } from '../../data/seedData';
import { formatINR } from '../../utils/formatters';

export default function CreateInvoicePage() {
  const { farmers, products, createInvoice, notify } = useApp();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const initialFarmerId = searchParams.get('farmerId') || farmers[0]?.id || '';
  const [farmerId, setFarmerId] = useState(initialFarmerId);
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [paymentStatus, setPaymentStatus] = useState('Paid');
  const [paidAmount, setPaidAmount] = useState('');
  const [discount, setDiscount] = useState(0);
  const [notes, setNotes] = useState('');
  const [prodSearch, setProdSearch] = useState('');
  const [items, setItems] = useState([]);

  const availableProducts = useMemo(() => {
    const q = prodSearch.trim().toLowerCase();
    return products.filter(
      (p) =>
        p.stock > 0 &&
        (!q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q))
    );
  }, [products, prodSearch]);

  const addProductLine = (prod) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.productId === prod.id);
      if (existing) {
        return prev.map((i) =>
          i.productId === prod.id
            ? { ...i, qty: Math.min(prod.stock, i.qty + 1) }
            : i
        );
      }
      return [
        ...prev,
        {
          productId: prod.id,
          name: prod.name,
          sku: prod.sku,
          qty: 1,
          maxStock: prod.stock,
          unitPrice: prod.sellingPrice,
          gstPercent: prod.gstPercent,
        },
      ];
    });
  };

  const updateLine = (productId, field, value) => {
    setItems((prev) =>
      prev.map((i) => (i.productId === productId ? { ...i, [field]: Number(value) || 0 } : i))
    );
  };

  const removeLine = (productId) => {
    setItems((prev) => prev.filter((i) => i.productId !== productId));
  };

  const totals = useMemo(() => {
    const subtotal = items.reduce((s, i) => s + i.qty * i.unitPrice, 0);
    const gstTotal = items.reduce(
      (s, i) => s + (i.qty * i.unitPrice * i.gstPercent) / 100,
      0
    );
    const grandTotal = Math.max(0, subtotal + gstTotal - Number(discount || 0));
    return { subtotal, gstTotal, grandTotal };
  }, [items, discount]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!farmerId) {
      notify('Please select a farmer.', 'error');
      return;
    }
    if (items.length === 0) {
      notify('Add at least one irrigation product to the invoice.', 'error');
      return;
    }

    const farmer = farmers.find((f) => f.id === farmerId);
    const finalPaid =
      paymentStatus === 'Paid'
        ? totals.grandTotal
        : paymentStatus === 'Unpaid'
          ? 0
          : Math.min(totals.grandTotal, Number(paidAmount) || 0);

    createInvoice({
      farmerId,
      farmerName: farmer?.fullName || 'Unknown Farmer',
      date,
      paymentMethod,
      paymentStatus,
      paidAmount: finalPaid,
      discount: Number(discount) || 0,
      items: items.map(({ maxStock, ...rest }) => rest),
      subtotal: totals.subtotal,
      gstTotal: totals.gstTotal,
      grandTotal: totals.grandTotal,
      notes,
    });
    navigate('/billing');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate('/billing')}
          className="p-2 rounded-xl border border-[#E5EBE6] bg-white hover:bg-[#F5F7F5]"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div>
          <h1 className="text-xl font-bold text-[#1B2B22]">Create New GST Invoice</h1>
          <p className="text-xs text-[#718078]">
            Select farmer, add drip irrigation items, and automatically deduct inventory on save
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Left: Product Picker + Invoice Lines */}
        <div className="xl:col-span-8 space-y-5">
          {/* Customer & Date */}
          <div className="card-surface p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#1B2B22] mb-1">
                Select Farmer
              </label>
              <select
                value={farmerId}
                onChange={(e) => setFarmerId(e.target.value)}
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#E5EBE6] bg-white focus:outline-none focus:border-[#159B62]"
              >
                {farmers.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.fullName} — {f.village} ({f.mobile})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#1B2B22] mb-1">
                Invoice Date
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#E5EBE6] focus:outline-none focus:border-[#159B62]"
              />
            </div>
          </div>

          {/* Search & Add Products */}
          <div className="card-surface p-5 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-[#1B2B22]">
                Add Products to Invoice
              </h3>
              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 text-[#718078] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={prodSearch}
                  onChange={(e) => setProdSearch(e.target.value)}
                  placeholder="Search SKU or product..."
                  className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl border border-[#E5EBE6] bg-[#FAFBF9] focus:bg-white focus:outline-none focus:border-[#159B62]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-52 overflow-y-auto pr-1">
              {availableProducts.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => addProductLine(p)}
                  className="flex items-center justify-between gap-2 p-2.5 rounded-xl border border-[#E5EBE6] bg-[#FAFBF9] hover:border-[#159B62] hover:bg-[#EBF7F1]/50 text-left transition-colors"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#1B2B22] truncate">{p.name}</p>
                    <p className="text-[11px] text-[#718078]">
                      {p.sku} • Stock: {p.stock} {p.unit} • GST {p.gstPercent}%
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs font-bold text-[#123B2A] tabular-nums">
                      {formatINR(p.sellingPrice)}
                    </p>
                    <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-[#159B62]">
                      <Plus className="w-3 h-3" /> Add
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Line Items Table */}
          <div className="card-surface overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#E5EBE6]">
              <h3 className="text-sm font-semibold text-[#1B2B22]">
                Invoice Line Items ({items.length})
              </h3>
            </div>
            {items.length === 0 ? (
              <div className="p-8 text-center text-xs text-[#718078]">
                Click any product above to add it to this GST invoice.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-[#FAFBF9] border-b border-[#E5EBE6] text-[#718078] uppercase">
                      <th className="px-4 py-2.5">Product</th>
                      <th className="px-3 py-2.5 w-24">Qty</th>
                      <th className="px-3 py-2.5 w-28">Unit Price</th>
                      <th className="px-3 py-2.5 text-center">GST</th>
                      <th className="px-4 py-2.5 text-right">Line Total</th>
                      <th className="px-3 py-2.5 text-center">Remove</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5EBE6]">
                    {items.map((item) => {
                      const base = item.qty * item.unitPrice;
                      const lineTotal = base + (base * item.gstPercent) / 100;
                      return (
                        <tr key={item.productId}>
                          <td className="px-4 py-3 font-medium text-[#1B2B22]">
                            {item.name}
                            <div className="text-[11px] font-mono text-[#718078]">{item.sku}</div>
                          </td>
                          <td className="px-3 py-3">
                            <input
                              type="number"
                              min="1"
                              max={item.maxStock}
                              value={item.qty}
                              onChange={(e) =>
                                updateLine(item.productId, 'qty', e.target.value)
                              }
                              className="w-20 px-2 py-1 rounded-lg border border-[#E5EBE6] text-xs"
                            />
                          </td>
                          <td className="px-3 py-3">
                            <input
                              type="number"
                              min="1"
                              value={item.unitPrice}
                              onChange={(e) =>
                                updateLine(item.productId, 'unitPrice', e.target.value)
                              }
                              className="w-24 px-2 py-1 rounded-lg border border-[#E5EBE6] text-xs"
                            />
                          </td>
                          <td className="px-3 py-3 text-center">{item.gstPercent}%</td>
                          <td className="px-4 py-3 text-right font-bold tabular-nums">
                            {formatINR(lineTotal)}
                          </td>
                          <td className="px-3 py-3 text-center">
                            <button
                              type="button"
                              onClick={() => removeLine(item.productId)}
                              className="p-1 text-rose-500 hover:bg-rose-50 rounded-lg"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Right: Summary & Payment */}
        <div className="xl:col-span-4 space-y-5">
          <div className="card-surface p-5 space-y-4 sticky top-20">
            <div className="flex items-center gap-2">
              <ReceiptIndianRupee className="w-4 h-4 text-[#159B62]" />
              <h3 className="text-base font-semibold text-[#1B2B22]">
                Billing Summary
              </h3>
            </div>

            <div className="space-y-2.5 text-sm border-b border-[#E5EBE6] pb-4">
              <div className="flex justify-between text-[#718078]">
                <span>Subtotal (Taxable)</span>
                <span className="font-medium text-[#1B2B22] tabular-nums">
                  {formatINR(totals.subtotal)}
                </span>
              </div>
              <div className="flex justify-between text-[#718078]">
                <span>GST (CGST + SGST)</span>
                <span className="font-medium text-[#1B2B22] tabular-nums">
                  {formatINR(totals.gstTotal)}
                </span>
              </div>
              <div className="flex items-center justify-between text-[#718078]">
                <span>Discount (₹)</span>
                <input
                  type="number"
                  min="0"
                  value={discount}
                  onChange={(e) => setDiscount(e.target.value)}
                  className="w-28 px-2.5 py-1 text-right rounded-lg border border-[#E5EBE6] text-xs font-semibold text-[#1B2B22]"
                />
              </div>
            </div>

            <div className="flex justify-between items-center text-lg font-bold text-[#123B2A]">
              <span>Grand Total</span>
              <span className="tabular-nums">{formatINR(totals.grandTotal)}</span>
            </div>

            <div className="space-y-3 pt-2 border-t border-[#E5EBE6]">
              <div>
                <label className="block text-xs font-semibold text-[#1B2B22] mb-1">
                  Payment Method
                </label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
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
                  value={paymentStatus}
                  onChange={(e) => setPaymentStatus(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#E5EBE6] bg-white"
                >
                  <option value="Paid">Paid (Full)</option>
                  <option value="Partial">Partial Payment</option>
                  <option value="Unpaid">Unpaid / Credit</option>
                </select>
              </div>

              {paymentStatus === 'Partial' && (
                <div>
                  <label className="block text-xs font-semibold text-[#1B2B22] mb-1">
                    Amount Paid Now (₹)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max={totals.grandTotal}
                    value={paidAmount}
                    onChange={(e) => setPaidAmount(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#E5EBE6]"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-[#1B2B22] mb-1">
                  Invoice Notes
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Delivery site, subsidy reference..."
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#E5EBE6]"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-[#159B62] hover:bg-[#118252] text-white font-semibold text-sm shadow-md shadow-[#159B62]/20 transition-colors"
            >
              Generate GST Invoice &amp; Update Stock
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
