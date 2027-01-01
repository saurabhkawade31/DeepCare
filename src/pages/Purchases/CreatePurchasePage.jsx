import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Plus, Trash2, Search, ShoppingCart } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatINR } from '../../utils/formatters';

export default function CreatePurchasePage() {
  const { suppliers, products, createPurchase, notify } = useApp();
  const navigate = useNavigate();

  const [supplierId, setSupplierId] = useState(suppliers[0]?.id || '');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [status, setStatus] = useState('Completed');
  const [paymentStatus, setPaymentStatus] = useState('Paid');
  const [paidAmount, setPaidAmount] = useState('');
  const [discount, setDiscount] = useState(0);
  const [notes, setNotes] = useState('');
  const [prodSearch, setProdSearch] = useState('');
  const [items, setItems] = useState([]);

  const filteredProducts = useMemo(() => {
    const q = prodSearch.trim().toLowerCase();
    return products.filter(
      (p) => !q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q)
    );
  }, [products, prodSearch]);

  const addLine = (prod) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.productId === prod.id);
      if (existing) {
        return prev.map((i) =>
          i.productId === prod.id ? { ...i, qty: i.qty + 5 } : i
        );
      }
      return [
        ...prev,
        {
          productId: prod.id,
          name: prod.name,
          qty: 10,
          rate: prod.purchasePrice,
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
    const subtotal = items.reduce((s, i) => s + i.qty * i.rate, 0);
    const gstTotal = items.reduce(
      (s, i) => s + (i.qty * i.rate * i.gstPercent) / 100,
      0
    );
    const grandTotal = Math.max(0, subtotal + gstTotal - Number(discount || 0));
    return { subtotal, gstTotal, grandTotal };
  }, [items, discount]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!supplierId) {
      notify('Select a supplier.', 'error');
      return;
    }
    if (items.length === 0) {
      notify('Add at least one product to the purchase.', 'error');
      return;
    }
    const supplier = suppliers.find((s) => s.id === supplierId);
    const finalPaid =
      paymentStatus === 'Paid'
        ? totals.grandTotal
        : paymentStatus === 'Unpaid'
          ? 0
          : Math.min(totals.grandTotal, Number(paidAmount) || 0);

    createPurchase({
      supplierId,
      supplierName: supplier?.companyName || 'Supplier',
      date,
      status,
      paymentStatus,
      paidAmount: finalPaid,
      discount: Number(discount) || 0,
      items,
      subtotal: totals.subtotal,
      gstTotal: totals.gstTotal,
      grandTotal: totals.grandTotal,
      notes,
    });
    navigate('/purchases');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate('/purchases')}
          className="p-2 rounded-xl border border-[#E5EBE6] bg-white hover:bg-[#F5F7F5]"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div>
          <h1 className="text-xl font-bold text-[#1B2B22]">Create Purchase Entry</h1>
          <p className="text-xs text-[#718078]">
            Completing a purchase automatically increments stock quantities in inventory
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-8 space-y-5">
          <div className="card-surface p-5 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#1B2B22] mb-1">
                Select Supplier
              </label>
              <select
                value={supplierId}
                onChange={(e) => setSupplierId(e.target.value)}
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#E5EBE6] bg-white"
              >
                {suppliers.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.companyName} ({s.name})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#1B2B22] mb-1">
                Purchase Date
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#E5EBE6]"
              />
            </div>
          </div>

          {/* Product Picker */}
          <div className="card-surface p-5 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-[#1B2B22]">
                Select Products to Procure
              </h3>
              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 text-[#718078] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={prodSearch}
                  onChange={(e) => setProdSearch(e.target.value)}
                  placeholder="Search SKU or item..."
                  className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl border border-[#E5EBE6] bg-[#FAFBF9]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-52 overflow-y-auto pr-1">
              {filteredProducts.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => addLine(p)}
                  className="flex items-center justify-between gap-2 p-2.5 rounded-xl border border-[#E5EBE6] bg-[#FAFBF9] hover:border-[#159B62] hover:bg-[#EBF7F1]/50 text-left"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#1B2B22] truncate">{p.name}</p>
                    <p className="text-[11px] text-[#718078]">
                      Cur Stock: {p.stock} {p.unit} • GST {p.gstPercent}%
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs font-bold text-[#123B2A] tabular-nums">
                      {formatINR(p.purchasePrice)}
                    </p>
                    <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-[#159B62]">
                      <Plus className="w-3 h-3" /> Add
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Lines */}
          <div className="card-surface overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#E5EBE6]">
              <h3 className="text-sm font-semibold text-[#1B2B22]">
                Purchase Items ({items.length})
              </h3>
            </div>
            {items.length === 0 ? (
              <div className="p-8 text-center text-xs text-[#718078]">
                Click products above to build this purchase entry.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-[#FAFBF9] border-b border-[#E5EBE6] text-[#718078] uppercase">
                      <th className="px-4 py-2.5">Product</th>
                      <th className="px-3 py-2.5 w-24">Qty</th>
                      <th className="px-3 py-2.5 w-28">Purchase Rate</th>
                      <th className="px-3 py-2.5 text-center">GST %</th>
                      <th className="px-4 py-2.5 text-right">Line Total</th>
                      <th className="px-3 py-2.5 text-center">Remove</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5EBE6]">
                    {items.map((item) => {
                      const base = item.qty * item.rate;
                      const total = base + (base * item.gstPercent) / 100;
                      return (
                        <tr key={item.productId}>
                          <td className="px-4 py-3 font-medium text-[#1B2B22]">{item.name}</td>
                          <td className="px-3 py-3">
                            <input
                              type="number"
                              min="1"
                              value={item.qty}
                              onChange={(e) => updateLine(item.productId, 'qty', e.target.value)}
                              className="w-20 px-2 py-1 rounded-lg border border-[#E5EBE6] text-xs"
                            />
                          </td>
                          <td className="px-3 py-3">
                            <input
                              type="number"
                              min="1"
                              value={item.rate}
                              onChange={(e) => updateLine(item.productId, 'rate', e.target.value)}
                              className="w-24 px-2 py-1 rounded-lg border border-[#E5EBE6] text-xs"
                            />
                          </td>
                          <td className="px-3 py-3 text-center">{item.gstPercent}%</td>
                          <td className="px-4 py-3 text-right font-bold tabular-nums">
                            {formatINR(total)}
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

        <div className="xl:col-span-4 space-y-5">
          <div className="card-surface p-5 space-y-4 sticky top-20">
            <div className="flex items-center gap-2">
              <ShoppingCart className="w-4 h-4 text-[#159B62]" />
              <h3 className="text-base font-semibold text-[#1B2B22]">Purchase Summary</h3>
            </div>

            <div className="space-y-2.5 text-sm border-b border-[#E5EBE6] pb-4">
              <div className="flex justify-between text-[#718078]">
                <span>Subtotal</span>
                <span className="font-medium text-[#1B2B22] tabular-nums">
                  {formatINR(totals.subtotal)}
                </span>
              </div>
              <div className="flex justify-between text-[#718078]">
                <span>Input GST</span>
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
                  Order Status
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#E5EBE6] bg-white"
                >
                  <option value="Completed">Completed (Add Stock Immediately)</option>
                  <option value="Ordered">Ordered (Pending Delivery)</option>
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
                  <option value="Paid">Paid</option>
                  <option value="Partial">Partial</option>
                  <option value="Unpaid">Unpaid / Credit</option>
                </select>
              </div>

              {paymentStatus === 'Partial' && (
                <div>
                  <label className="block text-xs font-semibold text-[#1B2B22] mb-1">
                    Paid Amount (₹)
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
                  Notes
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#E5EBE6]"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-[#159B62] hover:bg-[#118252] text-white font-semibold text-sm shadow-md shadow-[#159B62]/20"
            >
              Save Purchase Entry
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
